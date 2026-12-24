import os
os.environ["DATABASE_URL"] = "sqlite:///./test.db"   # keep tests away from dev.db
os.environ["UPLOAD_DIR"] = "test_uploads"
