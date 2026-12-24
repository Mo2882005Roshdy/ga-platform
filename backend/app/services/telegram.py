import html
import httpx
from app.core.config import settings
from app.models import AppSetting

STATUS = {"tp_hit": "تحقق الهدف ✅", "sl_hit": "ضرب وقف الخسارة ❌", "closed_manually": "أُغلقت يدويًا", "cancelled": "أُلغيت"}
DISCLAIMER = "⚠️ المحتوى تعليمي وليس نصيحة استثمارية. التداول ينطوي على مخاطر عالية."

def configured() -> bool:
    return bool(settings.telegram_bot_token and settings.telegram_chat_id)

def telegram_enabled(db) -> bool:
    row = db.get(AppSetting, "telegram_enabled")
    return bool(row and row.value == "1")

def set_flag(db, key: str, enabled: bool) -> None:
    row = db.get(AppSetting, key)
    if row: row.value = "1" if enabled else "0"
    else: db.add(AppSetting(key=key, value="1" if enabled else "0"))

def _num(v) -> str: return html.escape(str(v))

def format_signal(s: dict) -> str:
    lines = [f"<b>توصية جديدة: {_num(s['symbol'])} {_num(s['side'])}</b>", f"الدخول: {_num(s['entry'])}", f"وقف الخسارة: {_num(s['sl'])}", f"TP1: {_num(s['tp1'])}"]
    for k in ("tp2", "tp3"):
        if s.get(k) is not None: lines.append(f"{k.upper()}: {_num(s[k])}")
    if s.get("rr_tp1"): lines.append(f"العائد/المخاطرة: 1:{_num(s['rr_tp1'])}")
    return "\n".join(lines + ["", DISCLAIMER])

def format_close(s: dict) -> str:
    lines = [f"<b>تحديث: {_num(s['symbol'])} {_num(s['side'])}</b>", f"الحالة: {STATUS.get(s['status'], _num(s['status']))}"]
    if s.get("closed_price") is not None: lines.append(f"سعر الإغلاق: {_num(s['closed_price'])}")
    if s.get("result_pips") is not None: lines.append(f"النتيجة: {s['result_pips']:+g} نقطة")
    return "\n".join(lines + ["", DISCLAIMER])

def notify(text: str) -> bool:
    """Sends via Bot API. Returns False (never raises) if not configured or the call fails."""
    if not configured(): return False
    try:
        r = httpx.post(f"https://api.telegram.org/bot{settings.telegram_bot_token}/sendMessage",
                       json={"chat_id": settings.telegram_chat_id, "text": text, "parse_mode": "HTML"}, timeout=10)
        return r.is_success
    except httpx.HTTPError:
        return False
