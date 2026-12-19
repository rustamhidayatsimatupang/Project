"""Pengaturan email yang bisa diubah dari halaman admin (server SMTP, alamat website di tautan, templat kata-kata).

Urutan nilai yang dipakai: yang disimpan di database (diisi lewat admin), kalau kosong baru nilai dari berkas .env.
Jadi server yang sudah berjalan dengan SMTP di .env tetap berfungsi tanpa mengisi apa pun di admin.

Sandi SMTP disimpan TERENKRIPSI (Fernet) memakai kunci turunan SESSION_SECRET. Ini melindungi isi cadangan database dan
tampilan DBeaver, bukan dari orang yang sudah menguasai seluruh server (kuncinya ada di .env server yang sama).
Bila SESSION_SECRET diganti, sandi tersimpan tidak terbaca lagi dan harus diisi ulang di admin. Sandi tidak pernah dikirim balik ke browser.
"""
import base64
import hashlib
import re

from cryptography.fernet import Fernet, InvalidToken

from ..core import config
from ..core.database import db

SECURITY_CHOICES = ("starttls", "ssl", "none")
FIELDS = ("smtp_host", "smtp_port", "smtp_security", "smtp_user", "smtp_password", "smtp_from", "public_url")
_TABLE = "CREATE TABLE IF NOT EXISTS email_settings (key VARCHAR(60) PRIMARY KEY, value TEXT NOT NULL, updated_at TIMESTAMP DEFAULT now())"
_ready = False


def _fernet() -> Fernet:
    key = hashlib.sha256(("email-settings|" + config.SESSION_SECRET).encode()).digest()
    return Fernet(base64.urlsafe_b64encode(key))


def _ensure(cur) -> None:
    """Buat tabel bila server lama belum menjalankan database/schema.sql terbaru (aman dijalankan berulang)."""
    global _ready
    if not _ready:
        cur.execute(_TABLE)
        _ready = True


def load_rows() -> dict:
    """Semua nilai tersimpan (kunci -> teks). Bila database bermasalah, kembalikan kosong supaya email tetap memakai .env."""
    try:
        with db() as conn, conn.cursor() as cur:
            _ensure(cur)
            cur.execute("SELECT key, value FROM email_settings")
            return {k: v for k, v in cur.fetchall()}
    except Exception as e:
        print(f"[email] pengaturan email di database tidak terbaca, memakai .env: {type(e).__name__}", flush=True)
        return {}


def save_rows(values: dict) -> None:
    """Simpan banyak nilai sekaligus. Nilai None atau '' menghapus nilai tersimpan (kembali ke .env atau bawaan)."""
    with db() as conn, conn.cursor() as cur:
        _ensure(cur)
        for key, value in values.items():
            if value is None or value == "":
                cur.execute("DELETE FROM email_settings WHERE key=%s", (key,))
            else:
                cur.execute("INSERT INTO email_settings (key, value, updated_at) VALUES (%s,%s,now()) "
                            "ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()", (key, value))


def encrypt(plain: str) -> str:
    return _fernet().encrypt(plain.encode()).decode()


def _decrypt(token: str):
    try:
        return _fernet().decrypt(token.encode()).decode()
    except (InvalidToken, ValueError):
        return None


def email_config(rows: dict | None = None) -> dict:
    """Pengaturan email yang berlaku sekarang. 'source' menyebut asal tiap nilai: 'db' (admin) atau 'env' (.env)."""
    rows = load_rows() if rows is None else rows
    src = {}

    def pick(key, env_value):
        if rows.get(key):
            src[key] = "db"
            return rows[key]
        src[key] = "env"
        return env_value

    host = pick("smtp_host", config.SMTP_HOST)
    try:
        port = int(pick("smtp_port", config.SMTP_PORT))
    except (TypeError, ValueError):
        port = config.SMTP_PORT
    security = pick("smtp_security", config.SMTP_SECURITY)
    if security not in SECURITY_CHOICES:
        security = "starttls"
    user = pick("smtp_user", config.SMTP_USER)
    sender = pick("smtp_from", config.SMTP_FROM)
    public = pick("public_url", config.PUBLIC_URL).rstrip("/")

    password_state = "none"
    if rows.get("smtp_password"):
        password = _decrypt(rows["smtp_password"])
        if password is None:
            password, password_state = "", "unreadable"   # kunci berubah: tidak diam-diam memakai sandi lain
        else:
            password_state = "db"
        src["smtp_password"] = "db"
    else:
        password = config.SMTP_PASSWORD
        password_state = "env" if password else "none"
        src["smtp_password"] = "env"
    enabled = bool(host and sender and re.match(r"^https?://[^\s/]+", public))
    return {"host": host, "port": port, "security": security, "user": user, "password": password, "sender": sender,
            "public_url": public, "password_state": password_state, "source": src, "enabled": enabled}


def public_url() -> str:
    return email_config()["public_url"]
