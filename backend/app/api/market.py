"""Market data proxy (Twelve Data). Keeps the API key on the server. Never returns invented prices:
if the key is missing or the provider fails, the response says so."""
import time
from datetime import datetime, timezone
import httpx
from fastapi import APIRouter, Query
from app.core.config import settings

router = APIRouter(prefix="/market")
PROVIDER = "Twelve Data"
SYMBOLS = {"XAUUSD": "XAU/USD", "EURUSD": "EUR/USD", "GBPUSD": "GBP/USD", "USDJPY": "USD/JPY", "GBPJPY": "GBP/JPY"}
INTERVALS = {"5min", "15min", "1h", "4h", "1day"}
_cache: dict = {}

def _get(path: str, params: dict) -> dict:
    key = (path, tuple(sorted(params.items())))
    hit = _cache.get(key)
    if hit and time.time() - hit[0] < 60: return hit[1]          # 60s cache protects the provider rate limit
    r = httpx.get(f"https://api.twelvedata.com/{path}", params={**params, "apikey": settings.market_data_api_key}, timeout=10)
    data = r.json()
    if r.status_code != 200 or data.get("status") == "error":
        raise RuntimeError(data.get("message", "provider error"))
    _cache[key] = (time.time(), data)
    return data

@router.get("/quotes")
def quotes():
    if not settings.market_data_api_key:
        return {"configured": False, "provider": PROVIDER, "quotes": [], "updated_at": None}
    out = []
    for sym, td in SYMBOLS.items():
        try:
            q = _get("quote", {"symbol": td})
            out.append({"symbol": sym, "price": float(q["close"]), "change_pct": float(q["percent_change"]), "provider_time": q.get("datetime")})
        except Exception:
            out.append({"symbol": sym, "error": True})
    return {"configured": True, "provider": PROVIDER, "quotes": out, "updated_at": datetime.now(timezone.utc).isoformat()}

@router.get("/candles")
def candles(symbol: str = Query("XAUUSD"), interval: str = Query("1h")):
    if not settings.market_data_api_key: return {"configured": False, "provider": PROVIDER, "candles": []}
    if symbol not in SYMBOLS or interval not in INTERVALS: return {"configured": True, "provider": PROVIDER, "candles": [], "error": "invalid_params"}
    try:
        d = _get("time_series", {"symbol": SYMBOLS[symbol], "interval": interval, "outputsize": 100})
        rows = [{"t": v["datetime"], "o": float(v["open"]), "h": float(v["high"]), "l": float(v["low"]), "c": float(v["close"])} for v in reversed(d["values"])]
        return {"configured": True, "provider": PROVIDER, "candles": rows, "updated_at": datetime.now(timezone.utc).isoformat()}
    except Exception:
        return {"configured": True, "provider": PROVIDER, "candles": [], "error": "provider_unavailable"}
