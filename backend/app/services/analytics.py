MIN_TRADES_FOR_DRAWDOWN = 10

def compute_stats(results: list[float], ordered: bool = True) -> dict:
    """results: pips per closed trade. Max drawdown only when order is known and data is sufficient."""
    wins = [r for r in results if r > 0]
    losses = [r for r in results if r < 0]
    total_win, total_loss = round(sum(wins), 1), round(sum(losses), 1)
    n = len(results)
    pf = round(total_win / abs(total_loss), 2) if losses else None
    dd = None
    if ordered and n >= MIN_TRADES_FOR_DRAWDOWN:
        peak = cum = dd = 0.0
        for r in results:
            cum += r; peak = max(peak, cum); dd = max(dd, peak - cum)
        dd = round(dd, 1)
    return {
        "closed_trades": n, "winning_trades": len(wins), "losing_trades": len(losses),
        "win_rate": round(len(wins) / n * 100, 1) if n else None,
        "total_positive_pips": total_win, "total_negative_pips": total_loss,
        "net_pips": round(total_win + total_loss, 1), "profit_factor": pf,
        "max_drawdown_pips": dd,   # None = insufficient data
    }
