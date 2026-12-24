import enum
from datetime import datetime, date
from sqlalchemy import String, Float, Integer, Boolean, DateTime, Date, ForeignKey, Text, JSON, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db import Base

def now(): return datetime.utcnow()

class Role(str, enum.Enum):
    user = "user"; vip = "vip"; moderator = "moderator"; admin = "admin"; super_admin = "super_admin"

class Side(str, enum.Enum):
    BUY = "BUY"; SELL = "SELL"

class SignalStatus(str, enum.Enum):
    active = "active"; tp_hit = "tp_hit"; sl_hit = "sl_hit"; closed_manually = "closed_manually"; cancelled = "cancelled"

class AccountType(str, enum.Enum):
    live = "live"; demo = "demo"; hypothetical = "hypothetical"

class Verification(str, enum.Enum):
    unverified = "unverified"; admin_attested = "admin_attested"; verified = "verified"

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[Role] = mapped_column(Enum(Role), default=Role.user)
    email_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    telegram_username: Mapped[str | None] = mapped_column(String(64), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)

class Instrument(Base):
    __tablename__ = "instruments"
    id: Mapped[int] = mapped_column(primary_key=True)
    symbol: Mapped[str] = mapped_column(String(16), unique=True)
    pip_size: Mapped[float] = mapped_column(Float)      # price distance of 1 pip (broker dependent for gold)
    contract_size: Mapped[float] = mapped_column(Float, default=100000)

class Signal(Base):
    __tablename__ = "signals"
    id: Mapped[int] = mapped_column(primary_key=True)
    instrument_id: Mapped[int] = mapped_column(ForeignKey("instruments.id"))
    instrument: Mapped[Instrument] = relationship()
    side: Mapped[Side] = mapped_column(Enum(Side))
    entry: Mapped[float] = mapped_column(Float)
    sl: Mapped[float] = mapped_column(Float)
    tp1: Mapped[float] = mapped_column(Float)
    tp2: Mapped[float | None] = mapped_column(Float, nullable=True)
    tp3: Mapped[float | None] = mapped_column(Float, nullable=True)
    status: Mapped[SignalStatus] = mapped_column(Enum(SignalStatus), default=SignalStatus.active)
    account_type: Mapped[AccountType] = mapped_column(Enum(AccountType), default=AccountType.live)
    closed_price: Mapped[float | None] = mapped_column(Float, nullable=True)
    result_pips: Mapped[float | None] = mapped_column(Float, nullable=True)   # always computed server side
    published_at: Mapped[datetime] = mapped_column(DateTime, default=now)
    closed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_by: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)

class PerformanceReport(Base):
    __tablename__ = "performance_reports"
    id: Mapped[int] = mapped_column(primary_key=True)
    brand: Mapped[str] = mapped_column(String(64))
    period_start: Mapped[date] = mapped_column(Date)
    period_end: Mapped[date] = mapped_column(Date)
    account_type: Mapped[AccountType] = mapped_column(Enum(AccountType))
    source_type: Mapped[str] = mapped_column(String(32), default="imported_report")
    verification_status: Mapped[Verification] = mapped_column(Enum(Verification), default=Verification.unverified)
    include_in_stats: Mapped[bool] = mapped_column(Boolean, default=False)
    image_path: Mapped[str | None] = mapped_column(String(255), nullable=True)
    trades: Mapped[list["ReportTrade"]] = relationship(back_populates="report", cascade="all, delete-orphan")

class ReportTrade(Base):
    __tablename__ = "report_trades"
    id: Mapped[int] = mapped_column(primary_key=True)
    report_id: Mapped[int] = mapped_column(ForeignKey("performance_reports.id"))
    report: Mapped[PerformanceReport] = relationship(back_populates="trades")
    symbol: Mapped[str] = mapped_column(String(16))
    result_pips: Mapped[float] = mapped_column(Float)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id: Mapped[int] = mapped_column(primary_key=True)
    actor_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    action: Mapped[str] = mapped_column(String(64))
    entity: Mapped[str] = mapped_column(String(64))
    detail: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)

class MembershipApplication(Base):
    __tablename__ = "membership_applications"
    id: Mapped[int] = mapped_column(primary_key=True)
    full_name: Mapped[str] = mapped_column(String(120))
    telegram_username: Mapped[str] = mapped_column(String(64))
    country: Mapped[str] = mapped_column(String(64))
    plan: Mapped[str] = mapped_column(String(16))
    contact: Mapped[str] = mapped_column(String(160))
    status: Mapped[str] = mapped_column(String(16), default="new")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)

class AppSetting(Base):
    __tablename__ = "app_settings"
    key: Mapped[str] = mapped_column(String(64), primary_key=True)
    value: Mapped[str] = mapped_column(String(255), default="")

class RefreshToken(Base):
    __tablename__ = "refresh_tokens"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime)
    revoked: Mapped[bool] = mapped_column(Boolean, default=False)

class EmailToken(Base):
    __tablename__ = "email_tokens"
    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    kind: Mapped[str] = mapped_column(String(16))          # verify | reset
    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime)
    used: Mapped[bool] = mapped_column(Boolean, default=False)

class MediaItem(Base):
    __tablename__ = "media_items"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(160))
    description: Mapped[str] = mapped_column(Text, default="")
    category: Mapped[str] = mapped_column(String(24), index=True)
    kind: Mapped[str] = mapped_column(String(8))                       # image | video
    file_name: Mapped[str | None] = mapped_column(String(64), nullable=True)
    url: Mapped[str | None] = mapped_column(String(500), nullable=True)  # external https link for videos
    related_signal_id: Mapped[int | None] = mapped_column(ForeignKey("signals.id"), nullable=True)
    uploaded_by: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=now)
