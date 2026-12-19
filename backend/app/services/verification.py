"""Token verifikasi email: dibuat sekali pakai, hanya hash SHA-256 yang disimpan."""
import hashlib
import secrets

from fastapi import BackgroundTasks

from ..core.config import VERIFY_HOURS
from .email_settings import public_url
from .email_templates import compose
from .mailer import email_reset_enabled, send_mail


def new_verification(cur, username: str, email: str) -> str:
    """Buat token verifikasi email baru (yang lama gugur). Hanya hash SHA-256 yang disimpan."""
    token = secrets.token_urlsafe(32)
    cur.execute("UPDATE email_verifications SET used_at=now() WHERE username=%s AND used_at IS NULL", (username,))
    cur.execute("INSERT INTO email_verifications (username, email, token_hash, expires_at) VALUES (%s,%s,%s,now() + %s * interval '1 hour')",
                (username, email, hashlib.sha256(token.encode()).hexdigest(), VERIFY_HOURS))
    return token


def queue_verification(background: BackgroundTasks, username: str, email: str, token: str | None) -> bool:
    """Antrekan email verifikasi. False bila SMTP belum aktif (email tetap tersimpan, tetapi belum terverifikasi)."""
    if not token or not email_reset_enabled():
        return False
    link = f"{public_url()}/admin#verify={token}"
    subject, text = compose("verify", username, link, f"{VERIFY_HOURS} jam")   # kata-kata dari templat di admin (atau bawaan)
    background.add_task(send_mail, email, subject, text)
    return True

