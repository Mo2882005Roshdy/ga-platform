from app.services.telegram import format_close, format_signal

def test_signal_message_has_levels_and_disclaimer():
    t = format_signal({"symbol": "XAUUSD", "side": "SELL", "entry": 2650, "sl": 2660, "tp1": 2630, "tp2": None, "tp3": None, "rr_tp1": 2.0})
    assert "XAUUSD SELL" in t and "2650" in t and "2630" in t and "TP2" not in t and "تعليمي" in t

def test_close_message_shows_signed_pips():
    t = format_close({"symbol": "XAUUSD", "side": "SELL", "status": "tp_hit", "closed_price": 2635, "result_pips": 150.0})
    assert "+150" in t and "تحقق الهدف" in t
