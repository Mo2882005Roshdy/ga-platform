import base64, uuid
from fastapi.testclient import TestClient
from sqlalchemy import select
from app.db import SessionLocal
from app.main import app
from app.models import Role, User

PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==")
c = TestClient(app)

def _headers(role: Role):
    em = f"{uuid.uuid4().hex[:8]}@example.com"
    c.post("/api/v1/auth/register", json={"email": em, "password": "longpassword1"})
    with SessionLocal() as db:
        u = db.scalar(select(User).where(User.email == em)); u.role = role; db.commit()
    return {"Authorization": f"Bearer {c.post('/api/v1/auth/login', json={'email': em, 'password': 'longpassword1'}).json()['token']}"}

def _up(h, content, name="a.png"):
    return c.post("/api/v1/media", headers=h, data={"title": "Test shot", "category": "screenshot"}, files={"file": (name, content, "image/png")})

def test_non_admin_cannot_upload():
    assert _up(_headers(Role.user), PNG).status_code == 403

def test_admin_uploads_real_png_and_it_is_listed():
    r = _up(_headers(Role.admin), PNG); assert r.status_code == 201 and r.json()["src"].startswith("/uploads/")
    assert any(i["id"] == r.json()["id"] for i in c.get("/api/v1/media").json())

def test_fake_image_is_rejected_even_with_png_name():
    assert _up(_headers(Role.admin), b"<script>alert(1)</script>", "evil.png").status_code == 415
