"""Isi website: nilai bawaan (dari js/variabel.js), perubahan dari admin (tabel site_settings), dan validasi nilai."""
import json
import re

import psycopg2
from pydantic import BaseModel

from ..core.config import FRONTEND_DIR
from ..core.database import db


def load_overrides() -> dict:
    try:
        with db() as conn, conn.cursor() as cur:
            cur.execute("SELECT key, value FROM site_settings")
            return {k: v for k, v in cur.fetchall()}
    except psycopg2.Error:
        return {}



def default_keys() -> dict:
    """Nilai bawaan dibaca dari variabel.js (hanya pasangan kunci: nilai sederhana)."""
    text = (FRONTEND_DIR / "js" / "variabel.js").read_text(encoding="utf-8")
    out: dict = {}
    for m in re.finditer(r'^  ([A-Za-z0-9]+):\s*("(?:[^"\\]|\\.)*"|true|false|-?\d+(?:\.\d+)?)\s*,?\s*(?://.*)?$', text, re.M):
        key, raw = m.group(1), m.group(2)
        try:
            out[key] = json.loads(raw)
        except Exception:
            continue
    return out


# Isian yang dipakai website sebagai alamat (href/src). esc() di website hanya meloloskan tanda kutip, bukan skema,
# jadi "javascript:..." atau "data:..." harus ditolak di sini, sebelum tersimpan.
URL_KEYS_WEB = {"website", "linkedin", "instagram", "facebook", "youtube", "x", "tiktok", "formEndpoint"}
URL_KEYS_FILE = {"logoFile", "faviconFile", "appIconFile", "ogImage", "heroImage", "brochureUrl"}
URL_KEYS_MAP = {"mapEmbedUrl"}
FILE_PATH = re.compile(r"^(?:/)?[A-Za-z0-9_./%-]+$")
GOOGLE_HOSTS = ("www.google.com", "maps.google.com", "google.com")


def value_problem(key: str, value) -> str | None:
    """Pesan kesalahan bila nilai tidak aman untuk kunci ini, atau None."""
    if not isinstance(value, str) or value == "":
        return None
    v = value.strip()
    if key in URL_KEYS_WEB:
        if key == "formEndpoint" and v.startswith("/") and not v.startswith("//") and FILE_PATH.match(v):
            return None
        if not re.match(r"^https?://[^\s<>\"']+$", v, re.I):
            return "Alamat harus diawali http:// atau https:// (atau / untuk tujuan formulir di server ini)."
    elif key in URL_KEYS_FILE:
        if re.match(r"^https?://[^\s<>\"']+$", v, re.I):
            return None
        if not FILE_PATH.match(v) or ".." in v or v.startswith("//"):
            return "Alamat berkas tidak valid. Pakai hasil unggahan (assets/img/...) atau alamat https://."
    elif key in URL_KEYS_MAP:
        m = re.match(r"^https://([^/\s]+)/[^\s<>\"']*$", v, re.I)
        if not m or m.group(1).lower() not in GOOGLE_HOSTS:
            return "Alamat sematan peta harus berupa alamat https:// dari Google Maps."
    return None



def site_values() -> dict:
    """Nilai bawaan ditimpa perubahan dari admin."""
    return {**default_keys(), **load_overrides()}


class Setting(BaseModel):
    values: dict
