"""python -m app.seed  (instruments + STAR TRADER summary report, unverified until an admin attests it)"""
from datetime import date
from sqlalchemy import select
from app.db import Base, SessionLocal, engine
from app.models import *

WINS = [530,360,300,300,300,270,260,230,230,200,150,135,120,90,80,60]
LOSSES = [-160,-150,-120,-50]
INSTRUMENTS = [("XAUUSD",0.1,100),("EURUSD",0.0001,100000),("GBPUSD",0.0001,100000),("USDJPY",0.01,100000),("GBPJPY",0.01,100000)]

def run():
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        for sym, pip, size in INSTRUMENTS:
            if not db.scalar(select(Instrument).where(Instrument.symbol == sym)):
                db.add(Instrument(symbol=sym, pip_size=pip, contract_size=size))
        if not db.scalar(select(PerformanceReport).where(PerformanceReport.brand == "STAR TRADER")):
            r = PerformanceReport(brand="STAR TRADER", period_start=date(2026,11,2), period_end=date(2026,11,5),
                                  account_type=AccountType.live, source_type="imported_report",
                                  verification_status=Verification.unverified, include_in_stats=False)
            r.trades = [ReportTrade(symbol="XAUUSD", result_pips=p) for p in WINS + LOSSES]
            db.add(r)
        db.commit()

if __name__ == "__main__": run()
