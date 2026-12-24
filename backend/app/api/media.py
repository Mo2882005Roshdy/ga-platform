import uuid
from pathlib import Path
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.security import require_role
from app.db import get_db
from app.models import AuditLog, MediaItem, Role, Signal, User

router = APIRouter(prefix="/media")
admin = require_role(Role.admin)
CATEGORIES = ("screenshot", "weekly_report", "monthly_report", "education", "platform", "video")
MAX_BYTES = 5 * 1024 * 1024

def sniff(b: bytes) -> str | None:
    """Detect the real image type from magic bytes. The client's filename and content-type are never trusted."""
    if b.startswith(b"\x89PNG\r\n\x1a\n"): return ".png"
    if b.startswith(b"\xff\xd8\xff"): return ".jpg"
    if b[:4] == b"RIFF" and b[8:12] == b"WEBP": return ".webp"
    return None

def out(m: MediaItem) -> dict:
    return {"id": m.id, "title": m.title, "description": m.description, "category": m.category, "kind": m.kind,
            "src": f"/uploads/{m.file_name}" if m.file_name else m.url, "related_signal_id": m.related_signal_id, "created_at": m.created_at}

@router.get("")
def list_media(category: str | None = None, db: Session = Depends(get_db)):
    q = select(MediaItem).order_by(MediaItem.created_at.desc()).limit(200)
    if category: q = q.where(MediaItem.category == category)
    return [out(m) for m in db.scalars(q)]

@router.post("", status_code=201)
async def upload(title: str = Form(..., min_length=2, max_length=160), description: str = Form("", max_length=1000), category: str = Form(...),
                 related_signal_id: int | None = Form(None), video_url: str | None = Form(None), file: UploadFile | None = File(None),
                 db: Session = Depends(get_db), user: User = Depends(admin)):
    if category not in CATEGORIES: raise HTTPException(422, "Unknown category")
    if related_signal_id is not None and not db.get(Signal, related_signal_id): raise HTTPException(422, "Related trade not found")
    item = MediaItem(title=title.strip(), description=description.strip(), category=category, related_signal_id=related_signal_id, uploaded_by=user.id, kind="image")
    if category == "video":
        if not video_url or not video_url.startswith("https://") or len(video_url) > 500: raise HTTPException(422, "A valid https video link is required")
        item.kind, item.url = "video", video_url
    else:
        if not file: raise HTTPException(422, "An image file is required")
        data = await file.read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES: raise HTTPException(413, "File is larger than 5 MB")
        ext = sniff(data)
        if not ext: raise HTTPException(415, "Only real PNG, JPEG or WebP images are accepted")
        Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
        item.file_name = uuid.uuid4().hex + ext
        (Path(settings.upload_dir) / item.file_name).write_bytes(data)
    db.add(item); db.add(AuditLog(actor_id=user.id, action="media.upload", entity="media", detail={"title": item.title, "category": category}))
    db.commit(); db.refresh(item)
    return out(item)

@router.delete("/{mid}")
def delete_media(mid: int, db: Session = Depends(get_db), user: User = Depends(admin)):
    m = db.get(MediaItem, mid)
    if not m: raise HTTPException(404, "Not found")
    if m.file_name: (Path(settings.upload_dir) / m.file_name).unlink(missing_ok=True)
    db.add(AuditLog(actor_id=user.id, action="media.delete", entity=f"media:{mid}", detail={"title": m.title}))
    db.delete(m); db.commit()
    return {"ok": True}
