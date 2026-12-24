"""python -m app.create_admin you@example.com 'a-strong-password'  -> creates or promotes a super admin"""
import sys
from sqlalchemy import select
from app.core.security import hash_password
from app.db import Base, SessionLocal, engine
from app.models import Role, User

def run(email: str, password: str):
    if len(password) < 8: sys.exit("Password must be at least 8 characters")
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        u = db.scalar(select(User).where(User.email == email.lower()))
        if u: u.role, u.password_hash = Role.super_admin, hash_password(password)
        else: db.add(User(email=email.lower(), password_hash=hash_password(password), role=Role.super_admin, email_verified=True))
        db.commit()
    print("Admin ready:", email)

if __name__ == "__main__":
    if len(sys.argv) != 3: sys.exit("Usage: python -m app.create_admin EMAIL PASSWORD")
    run(sys.argv[1], sys.argv[2])
