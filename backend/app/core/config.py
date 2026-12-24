from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    database_url: str = "sqlite:///./dev.db"
    jwt_secret: str = "dev-only-secret-change-me"
    access_token_minutes: int = 30
    cors_origins: str = "http://localhost:5173"
    telegram_bot_token: str = ""
    telegram_chat_id: str = ""
    market_data_api_key: str = ""
    upload_dir: str = "uploads"
    refresh_token_days: int = 14
    cookie_secure: bool = False   # set true behind HTTPS in production
    frontend_url: str = "http://localhost:5173"
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    admin_email: str = ""
    admin_password: str = ""

settings = Settings()
