from datetime import date, datetime, timedelta
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.security import current_user, hash_password, make_token, require_role, verify_password
from app.db import get_db
from app.models import *
from app.services.analytics import compute_stats
from app.services.telegram import configured, format_close, format_signal, notify, set_flag, telegram_enabled
from app.services.pips import calc_pips, risk_reward, validate_levels

router = APIRouter()
admin = require_role(Role.admin)

class SignalIn(BaseModel):
    symbol: str; side: Side; entry: float; sl: float; tp1: float
    tp2: float | None = None; tp3: float | None = None; account_type: AccountType = AccountType.live
class CloseIn(BaseModel):
    status: SignalStatus; closed_price: float | None = None

def log(db, actor, action, entity, detail=None):
    db.add(AuditLog(actor_id=actor.id, action=action, entity=entity, detail=detail))

@router.get("/auth/me")
def me(u: User = Depends(current_user)):
    return {"id": u.id, "email": u.email, "role": u.role.value}

def signal_out(s: Signal):
    return {"id": s.id, "symbol": s.instrument.symbol, "side": s.side.value, "entry": s.entry, "sl": s.sl,
            "tp1": s.tp1, "tp2": s.tp2, "tp3": s.tp3, "rr_tp1": risk_reward(s.side.value, s.entry, s.sl, s.tp1),
            "status": s.status.value, "account_type": s.account_type.value, "closed_price": s.closed_price,
            "result_pips": s.result_pips, "published_at": s.published_at, "closed_at": s.closed_at}

@router.get("/signals")
def list_signals(status: SignalStatus | None = None, db: Session = Depends(get_db)):
    q = select(Signal).order_by(Signal.published_at.desc()).limit(200)
    if status: q = q.where(Signal.status == status)
    return [signal_out(s) for s in db.scalars(q)]

@router.post("/signals", status_code=201)
def create_signal(body: SignalIn, bg: BackgroundTasks, db: Session = Depends(get_db), user: User = Depends(admin)):
    inst = db.scalar(select(Instrument).where(Instrument.symbol == body.symbol.upper()))
    if not inst: raise HTTPException(404, "Unknown instrument")
    try: validate_levels(body.side.value, body.entry, body.sl, body.tp1)
    except ValueError as e: raise HTTPException(422, str(e))
    s = Signal(instrument_id=inst.id, created_by=user.id, **body.model_dump(exclude={"symbol"}))
    db.add(s); log(db, user, "signal.create", "signal", body.model_dump(mode="json")); db.commit(); db.refresh(s)
    out = signal_out(s)
    if telegram_enabled(db): bg.add_task(notify, format_signal(out))
    return out

@router.post("/signals/{sid}/close")
def close_signal(sid: int, body: CloseIn, bg: BackgroundTasks, db: Session = Depends(get_db), user: User = Depends(admin)):
    s = db.get(Signal, sid)
    if not s: raise HTTPException(404, "Signal not found")
    if s.status != SignalStatus.active: raise HTTPException(409, "Signal is already closed")
    if body.status == SignalStatus.active: raise HTTPException(422, "Invalid target status")
    if body.status != SignalStatus.cancelled:
        if body.closed_price is None: raise HTTPException(422, "closed_price is required")
        s.closed_price = body.closed_price
        s.result_pips = calc_pips(s.side.value, s.entry, body.closed_price, s.instrument.pip_size)
    s.status, s.closed_at = body.status, datetime.utcnow()
    log(db, user, "signal.close", f"signal:{sid}", body.model_dump(mode="json")); db.commit()
    out = signal_out(s)
    if telegram_enabled(db): bg.add_task(notify, format_close(out))
    return out

def _range(period: str | None, start: date | None, end: date | None):
    today = date.today()
    if period == "today": return today, today
    if period == "week": return today - timedelta(days=today.weekday()), today
    if period == "month": return today.replace(day=1), today
    return start, end

@router.get("/performance")
def performance(period: str | None = Query(None, pattern="^(today|week|month)$"), start: date | None = None,
                end: date | None = None, account_type: AccountType = AccountType.live, db: Session = Depends(get_db)):
    lo, hi = _range(period, start, end)
    q = select(Signal).where(Signal.status.in_([SignalStatus.tp_hit, SignalStatus.sl_hit, SignalStatus.closed_manually]),
                             Signal.account_type == account_type, Signal.result_pips.is_not(None)).order_by(Signal.closed_at)
    sigs = [s for s in db.scalars(q) if (not lo or s.closed_at.date() >= lo) and (not hi or s.closed_at.date() <= hi)]
    return {"account_type": account_type.value, "source": "recorded_signals", "range": [lo, hi],
            "stats": compute_stats([s.result_pips for s in sigs])}

@router.get("/reports")
def reports(db: Session = Depends(get_db)):
    out = []
    for r in db.scalars(select(PerformanceReport).order_by(PerformanceReport.period_end.desc())):
        out.append({"id": r.id, "brand": r.brand, "period": [r.period_start, r.period_end], "account_type": r.account_type.value,
                    "verification": r.verification_status.value, "include_in_stats": r.include_in_stats,
                    "label": "summary_report", "stats": compute_stats([t.result_pips for t in r.trades], ordered=False)})
    return out

@router.get("/instruments")
def instruments(db: Session = Depends(get_db)):
    return [{"symbol": i.symbol, "pip_size": i.pip_size} for i in db.scalars(select(Instrument).order_by(Instrument.symbol))]

import time
from typing import Literal
from fastapi import Request

class ApplicationIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    telegram_username: str = Field(min_length=2, max_length=64)
    country: str = Field(min_length=2, max_length=64)
    plan: Literal["free", "monthly", "quarterly"]
    contact: str = Field(min_length=3, max_length=160)

_hits: dict[str, list[float]] = {}   # simple per-process limiter; use Redis in production

@router.post("/applications", status_code=201)
def apply(body: ApplicationIn, request: Request, db: Session = Depends(get_db)):
    ip, t = (request.client.host if request.client else "?"), time.time()
    recent = [x for x in _hits.get(ip, []) if t - x < 3600]
    if len(recent) >= 5: raise HTTPException(429, "Too many requests, try again later")
    _hits[ip] = recent + [t]
    db.add(MembershipApplication(**body.model_dump())); db.commit()
    return {"ok": True}

@router.get("/applications")
def list_applications(db: Session = Depends(get_db), user: User = Depends(admin)):
    return [{"id": a.id, "full_name": a.full_name, "telegram_username": a.telegram_username, "country": a.country,
             "plan": a.plan, "contact": a.contact, "status": a.status, "created_at": a.created_at}
            for a in db.scalars(select(MembershipApplication).order_by(MembershipApplication.created_at.desc()))]


class FlagIn(BaseModel):
    enabled: bool

@router.get("/admin/settings")
def get_settings(db: Session = Depends(get_db), user: User = Depends(admin)):
    return {"telegram_enabled": telegram_enabled(db), "telegram_configured": configured()}

@router.post("/admin/settings/telegram")
def set_telegram(body: FlagIn, db: Session = Depends(get_db), user: User = Depends(admin)):
    set_flag(db, "telegram_enabled", body.enabled); log(db, user, "settings.telegram", "settings", {"enabled": body.enabled}); db.commit()
    return {"telegram_enabled": body.enabled, "telegram_configured": configured()}
