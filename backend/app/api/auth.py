import hashlib, secrets, time
from datetime import datetime, timedelta
from fastapi import APIRouter, BackgroundTasks, Cookie, Depends, HTTPException, Request, Response
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select, update
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.security import hash_password, make_token, verify_password
from app.db import get_db
from app.models import EmailToken, RefreshToken, User
from app.services.email import send_email

router = APIRouter(prefix="/auth")
COOKIE, COOKIE_PATH = "refresh_token", "/api/v1/auth"
_hits: dict[str, list[float]] = {}   # per-process limiter; use Redis when running several workers

def _h(t: str) -> str: return hashlib.sha256(t.encode()).hexdigest()

def _limit(key: str, n: int, window: int):
    t = time.time(); recent = [x for x in _hits.get(key, []) if t - x < window]
    if len(recent) >= n: raise HTTPException(429, "Too many attempts, try again later")
    _hits[key] = recent + [t]

def _ip(r: Request) -> str: return r.client.host if r.client else "?"

def _issue(db: Session, user: User, resp: Response) -> dict:
    raw = secrets.token_urlsafe(48)
    db.add(RefreshToken(user_id=user.id, token_hash=_h(raw), expires_at=datetime.utcnow() + timedelta(days=settings.refresh_token_days))); db.commit()
    _samesite = "none" if settings.cookie_secure else "lax"
    resp.set_cookie(COOKIE, raw, httponly=True, secure=settings.cookie_secure, samesite=_samesite, path=COOKIE_PATH, max_age=settings.refresh_token_days * 86400)
    return {"token": make_token(user)}

def _email_token(db: Session, user: User, kind: str, hours: int) -> str:
    raw = secrets.token_urlsafe(32)
    db.add(EmailToken(user_id=user.id, kind=kind, token_hash=_h(raw), expires_at=datetime.utcnow() + timedelta(hours=hours))); db.commit()
    return raw

class Creds(BaseModel):
    email: EmailStr; password: str = Field(min_length=8, max_length=128)
class LoginIn(BaseModel):
    email: EmailStr; password: str
class TokenIn(BaseModel):
    token: str
class ForgotIn(BaseModel):
    email: EmailStr
class ResetIn(BaseModel):
    token: str; password: str = Field(min_length=8, max_length=128)

@router.post("/register", status_code=201)
def register(body: Creds, bg: BackgroundTasks, request: Request, response: Response, db: Session = Depends(get_db)):
    _limit(f"reg:{_ip(request)}", 10, 3600)
    if db.scalar(select(User).where(User.email == body.email.lower())): raise HTTPException(409, "Email already registered")
    u = User(email=body.email.lower(), password_hash=hash_password(body.password)); db.add(u); db.commit()
    link = f"{settings.frontend_url}/verify-email?token={_email_token(db, u, 'verify', 48)}"
    bg.add_task(send_email, u.email, "Verify your email - GA Trading", f"Open this link to verify your email:\n{link}\n\nIf you did not sign up, ignore this message.")
    return _issue(db, u, response)

@router.post("/login")
def login(body: LoginIn, request: Request, response: Response, db: Session = Depends(get_db)):
    _limit(f"login:{_ip(request)}:{body.email.lower()}", 10, 900)
    u = db.scalar(select(User).where(User.email == body.email.lower()))
    if not u or not verify_password(body.password, u.password_hash): raise HTTPException(401, "Invalid email or password")
    return _issue(db, u, response)

@router.post("/refresh")
def refresh(response: Response, db: Session = Depends(get_db), refresh_token: str | None = Cookie(None, alias=COOKIE)):
    if not refresh_token: raise HTTPException(401, "No session")
    row = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == _h(refresh_token)))
    if not row: raise HTTPException(401, "Invalid session")
    if row.revoked:   # a rotated token was presented again: assume theft and end every session of this user
        db.execute(update(RefreshToken).where(RefreshToken.user_id == row.user_id).values(revoked=True)); db.commit()
        raise HTTPException(401, "Session revoked")
    if row.expires_at < datetime.utcnow(): raise HTTPException(401, "Session expired")
    row.revoked = True
    return _issue(db, db.get(User, row.user_id), response)

@router.post("/logout")
def logout(response: Response, db: Session = Depends(get_db), refresh_token: str | None = Cookie(None, alias=COOKIE)):
    if refresh_token:
        row = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == _h(refresh_token)))
        if row: row.revoked = True; db.commit()
    _samesite = "none" if settings.cookie_secure else "lax"
    response.delete_cookie(COOKIE, path=COOKIE_PATH, secure=settings.cookie_secure, samesite=_samesite, httponly=True)
    return {"ok": True}

def _use_token(db: Session, raw: str, kind: str) -> User:
    t = db.scalar(select(EmailToken).where(EmailToken.token_hash == _h(raw), EmailToken.kind == kind))
    if not t or t.used or t.expires_at < datetime.utcnow(): raise HTTPException(400, "Link is invalid or expired")
    t.used = True
    return db.get(User, t.user_id)

@router.post("/verify-email")
def verify_email(body: TokenIn, db: Session = Depends(get_db)):
    u = _use_token(db, body.token, "verify"); u.email_verified = True; db.commit()
    return {"ok": True}

@router.post("/forgot-password")
def forgot(body: ForgotIn, bg: BackgroundTasks, request: Request, db: Session = Depends(get_db)):
    _limit(f"forgot:{_ip(request)}", 5, 3600)
    u = db.scalar(select(User).where(User.email == body.email.lower()))
    if u:
        link = f"{settings.frontend_url}/reset-password?token={_email_token(db, u, 'reset', 1)}"
        bg.add_task(send_email, u.email, "Reset your password - GA Trading", f"Open this link within one hour to set a new password:\n{link}\n\nIf you did not ask for this, ignore this message.")
    return {"ok": True}   # same answer whether or not the email exists

@router.post("/reset-password")
def reset(body: ResetIn, db: Session = Depends(get_db)):
    u = _use_token(db, body.token, "reset"); u.password_hash = hash_password(body.password)
    db.execute(update(RefreshToken).where(RefreshToken.user_id == u.id).values(revoked=True)); db.commit()
    return {"ok": True}
