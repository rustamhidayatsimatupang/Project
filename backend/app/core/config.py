"""Semua pengaturan dari lingkungan (berkas .env). Modul lain hanya MEMBACA nilai di sini."""
import os
import re
import secrets
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

# --- database dan server
DATABASE_URL = os.environ["DATABASE_URL"]
ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]
RATE = int(os.getenv("RATE_LIMIT_PER_MIN", "5"))
TRUST_PROXY = os.getenv("TRUST_PROXY", "").lower() in ("1", "true", "yes")

# --- sesi admin
SESSION_SECRET = os.getenv("SESSION_SECRET") or secrets.token_hex(32)
SESSION_HOURS = int(os.getenv("SESSION_HOURS", "8"))
SETUP_KEY = os.getenv("SETUP_KEY", "")

# --- folder. Struktur proyek: <akar>/frontend (website), <akar>/admin (panel admin), <akar>/backend/app/core/config.py (file ini)
ROOT = Path(__file__).resolve().parents[3]
FRONTEND_DIR = Path(os.getenv("SITE_DIR", ROOT / "frontend"))   # website publik
ADMIN_DIR = Path(os.getenv("ADMIN_DIR", ROOT / "admin"))        # panel admin
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", FRONTEND_DIR / "assets" / "img"))

# --- unggah gambar
MAX_UPLOAD = 3 * 1024 * 1024
ALLOWED_EXT = {".jpg", ".jpeg", ".png", ".webp", ".svg", ".gif"}


# --- email. Aktif hanya bila SMTP_HOST, SMTP_FROM, dan PUBLIC_URL terisi.
def _port(v: str) -> int:
    try:
        n = int(v)
        return n if 1 <= n <= 65535 else 587
    except (TypeError, ValueError):
        return 587


SMTP_HOST = os.getenv("SMTP_HOST", "").strip()
SMTP_PORT = _port(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM = os.getenv("SMTP_FROM", "").strip()
SMTP_SECURITY = os.getenv("SMTP_SECURITY", "starttls").strip().lower()  # starttls | ssl | none
# Alamat website yang dipakai dalam tautan di email. TIDAK diambil dari header permintaan (bisa dipalsukan).
PUBLIC_URL = os.getenv("PUBLIC_URL", "").strip().rstrip("/")

# --- masa berlaku tautan dan batas permintaan
RESET_MINUTES = 30
VERIFY_HOURS = 24
RESET_LIMIT_DEFAULT, RESET_LIMIT_MAX = 5, 20

# Kode pemulihan di halaman login. Kosong = jalur ini mati. Minimal 12 karakter agar sulit ditebak.
RECOVERY_KEY = os.getenv("RECOVERY_KEY", "")
if RECOVERY_KEY and len(RECOVERY_KEY) < 12:
    RECOVERY_KEY = ""  # terlalu pendek: dimatikan, daripada memakai kode yang mudah ditebak

EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$")
