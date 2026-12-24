from app.services.pips import calc_pips, risk_reward, validate_levels
from app.services.analytics import compute_stats
import pytest

def test_pips_buy_sell():
    assert calc_pips("BUY", 1.1000, 1.1050, 0.0001) == 50
    assert calc_pips("SELL", 1.1000, 1.1050, 0.0001) == -50
    assert calc_pips("SELL", 150.00, 149.50, 0.01) == 50

def test_rr_and_levels():
    assert risk_reward("BUY", 100, 90, 130) == 3.0
    with pytest.raises(ValueError): validate_levels("BUY", 100, 110, 120)

def test_star_trader_report_numbers():
    r = [530,360,300,300,300,270,260,230,230,200,150,135,120,90,80,60,-160,-150,-120,-50]
    s = compute_stats(r, ordered=False)
    assert (s["total_positive_pips"], s["total_negative_pips"], s["net_pips"]) == (3615, -480, 3135)
    assert s["win_rate"] == 80.0 and s["profit_factor"] == 7.53
    assert s["max_drawdown_pips"] is None   # order unknown -> no estimate

def test_drawdown_needs_enough_data():
    assert compute_stats([10, -5, 3])["max_drawdown_pips"] is None
    assert compute_stats([10]*5 + [-20, 5, -10, 10, 10])["max_drawdown_pips"] == 25
