from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router
from app.api.auth import router as auth_router
from pathlib import Path
from fastapi.staticfiles import StaticFiles
from app.api.media import router as media_router
from app.api.market import router as market_router
from app.core.config import settings
from app.db import Base, engine

Base.metadata.create_all(engine)  # replace with Alembic migrations in production
app = FastAPI(title="GA Trading API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins.split(","), allow_methods=["*"], allow_headers=["*"])
app.include_router(auth_router, prefix="/api/v1")
app.include_router(router, prefix="/api/v1")
app.include_router(market_router, prefix="/api/v1")
app.include_router(media_router, prefix="/api/v1")
Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

@app.get("/health")
def health(): return {"ok": True}
