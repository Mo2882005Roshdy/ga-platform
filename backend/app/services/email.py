import smtplib
from email.message import EmailMessage
from app.core.config import settings

def send_email(to: str, subject: str, body: str) -> bool:
    """Sends through SMTP when configured. Otherwise prints to the server console (development only)."""
    if not settings.smtp_host:
        print(f"\n[DEV EMAIL - SMTP not configured]\nTo: {to}\nSubject: {subject}\n{body}\n")
        return False
    try:
        m = EmailMessage(); m["To"], m["From"], m["Subject"] = to, settings.smtp_from or settings.smtp_user, subject; m.set_content(body)
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as s:
            s.starttls()
            if settings.smtp_user: s.login(settings.smtp_user, settings.smtp_password)
            s.send_message(m)
        return True
    except Exception:
        return False
