import uuid
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)
def _email(): return f"{uuid.uuid4().hex[:8]}@example.com"

def test_register_sets_httponly_cookie_and_me_works():
    r = client.post("/api/v1/auth/register", json={"email": _email(), "password": "longpassword1"})
    assert r.status_code == 201 and "httponly" in r.headers["set-cookie"].lower()
    assert client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {r.json()['token']}"}).status_code == 200

def test_refresh_rotates_and_reuse_revokes_everything():
    c = TestClient(app); em = _email()
    c.post("/api/v1/auth/register", json={"email": em, "password": "longpassword1"})
    old = c.cookies.get("refresh_token")
    assert c.post("/api/v1/auth/refresh").status_code == 200           # rotates
    assert TestClient(app).post("/api/v1/auth/refresh", cookies={"refresh_token": old}).status_code == 401   # reuse detected
    assert c.post("/api/v1/auth/refresh").status_code == 401           # newest token revoked too

def test_forgot_password_does_not_reveal_accounts():
    assert client.post("/api/v1/auth/forgot-password", json={"email": _email()}).json() == {"ok": True}

def test_wrong_password_and_admin_routes_protected():
    em = _email(); client.post("/api/v1/auth/register", json={"email": em, "password": "longpassword1"})
    assert client.post("/api/v1/auth/login", json={"email": em, "password": "wrongpassword"}).status_code == 401
    assert client.post("/api/v1/signals", json={}).status_code == 401
