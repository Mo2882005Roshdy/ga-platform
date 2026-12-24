from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router
from app.api.auth import router as auth_router
from pathlib import Path
from fastapi.staticfiles import StaticFiles
from app.api.media import router as media_router
from app.api.market import router as market_router
from app.core.config import settings
from app.db import Base, SessionLocal, engine
from app.models import Role, User
from app.seed import run as seed_run
from app.create_admin import run as create_admin_run
from sqlalchemy import select

Base.metadata.create_all(engine)  # replace with Alembic migrations in production
seed_run()  # idempotent: ensures instruments and initial summary report exist on fresh DB
if settings.admin_email and len(settings.admin_password) >= 8:
    with SessionLocal() as _db:
        _u = _db.scalar(select(User).where(User.email == settings.admin_email.lower()))
        if not _u or _u.role != Role.super_admin:
            create_admin_run(settings.admin_email, settings.admin_password)
app = FastAPI(title="GA Trading API", version="0.1.0")
_origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=_origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.include_router(auth_router, prefix="/api/v1")
app.include_router(router, prefix="/api/v1")
app.include_router(market_router, prefix="/api/v1")
app.include_router(media_router, prefix="/api/v1")
Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

@app.get("/health")
def health(): return {"ok": True}
