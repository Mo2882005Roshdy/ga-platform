def calc_pips(side: str, entry: float, close: float, pip_size: float) -> float:
    """BUY: close - entry. SELL: entry - close. Divided by the instrument's pip size."""
    if pip_size <= 0:
        raise ValueError("pip_size must be positive")
    diff = (close - entry) if side == "BUY" else (entry - close)
    return round(diff / pip_size, 1)

def risk_reward(side: str, entry: float, sl: float, tp: float) -> float | None:
    risk = (entry - sl) if side == "BUY" else (sl - entry)
    reward = (tp - entry) if side == "BUY" else (entry - tp)
    if risk <= 0 or reward <= 0:
        return None
    return round(reward / risk, 2)

def validate_levels(side: str, entry: float, sl: float, tp1: float) -> None:
    ok = (sl < entry < tp1) if side == "BUY" else (tp1 < entry < sl)
    if not ok:
        raise ValueError("Stop loss / take profit levels do not match the trade direction")
