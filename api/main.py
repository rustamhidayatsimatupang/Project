"""Server website: menyajikan website, API formulir kontak, dan halaman admin.

Semua isi website yang diubah lewat /admin disimpan di PostgreSQL (tabel site_settings).
Berkas js/variabel.js tidak pernah diubah: server menempelkan perubahan di atasnya saat disajikan.
"""
import hashlib
import hmac
import json
import os
import re
import secrets
import time
from collections import defaultdict, deque
from pathlib import Path

import psycopg2
import psycopg2.extras
from dotenv import load_dotenv
from fastapi import BackgroundTasks, FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, Response
from pydantic import BaseModel, EmailStr, Field

load_dotenv()
DATABASE_URL = os.environ["DATABASE_URL"]
ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]
RATE = int(os.getenv("RATE_LIMIT_PER_MIN", "5"))
SESSION_SECRET = os.getenv("SESSION_SECRET") or secrets.token_hex(32)
SESSION_HOURS = int(os.getenv("SESSION_HOURS", "8"))

BASE = Path(os.getenv("SITE_DIR", Path(__file__).resolve().parent.parent))  # folder website
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", BASE / "assets" / "img"))
ADMIN_DIR = Path(__file__).resolve().parent / "admin"
MAX_UPLOAD = 3 * 1024 * 1024
ALLOWED_EXT = {".jpg", ".jpeg", ".png", ".webp", ".svg", ".gif"}


def _looks_like_image(ext: str, data: bytes) -> bool:
    """Isi berkas harus cocok dengan jenisnya (tanda pengenal di awal berkas), bukan hanya namanya."""
    head = data[:16]
    if ext == ".png":
        return head.startswith(b"\x89PNG\r\n\x1a\n")
    if ext in (".jpg", ".jpeg"):
        return head.startswith(b"\xff\xd8\xff")
    if ext == ".gif":
        return head[:6] in (b"GIF87a", b"GIF89a")
    if ext == ".webp":
        return head[:4] == b"RIFF" and head[8:12] == b"WEBP"
    if ext == ".svg":
        return b"<svg" in data[:2048].lower()
    return False

app = FastAPI(title="Website API", docs_url=None, redoc_url=None)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGINS,
    allow_methods=["POST", "GET", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


def db():
    return psycopg2.connect(DATABASE_URL)


# ------------------------------------------------------------------ kata sandi & sesi
def hash_password(password: str, salt: bytes | None = None) -> str:
    salt = salt or secrets.token_bytes(16)
    dk = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1, dklen=32)
    return "scrypt$" + salt.hex() + "$" + dk.hex()


def verify_password(password: str, stored: str) -> bool:
    try:
        _, salt, dk = stored.split("$")
        again = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=2**14, r=8, p=1, dklen=32)
        return hmac.compare_digest(again.hex(), dk)
    except Exception:
        return False


def _stamp(password_hash: str) -> str:
    """Cuplikan hash sandi. Dimasukkan ke token sesi: begitu sandi berubah, semua sesi lama otomatis tidak sah."""
    return hashlib.sha256(password_hash.encode()).hexdigest()[:16]


def make_token(username: str, password_hash: str = "") -> str:
    exp = int(time.time()) + SESSION_HOURS * 3600
    body = f"{username}|{exp}|{_stamp(password_hash)}"
    sig = hmac.new(SESSION_SECRET.encode(), body.encode(), hashlib.sha256).hexdigest()
    return f"{body}|{sig}"


def read_token(token: str | None) -> tuple[str, str] | None:
    """Mengembalikan (nama pengguna, cap sandi) bila tanda tangan sah dan belum kedaluwarsa."""
    if not token:
        return None
    try:
        body, sig = token.rsplit("|", 1)
        username, exp, stamp = body.rsplit("|", 2)
        good = hmac.new(SESSION_SECRET.encode(), body.encode(), hashlib.sha256).hexdigest()
        if hmac.compare_digest(sig, good) and int(exp) > time.time():
            return username, stamp
    except Exception:
        pass
    return None


def current_admin(request: Request) -> str:
    got = read_token(request.cookies.get("admin_session"))
    if not got:
        raise HTTPException(status_code=401, detail="Belum masuk")
    user, stamp = got
    # akun yang sudah dihapus, atau yang sandinya sudah diganti, tidak boleh memakai sesi lamanya
    try:
        with db() as conn, conn.cursor() as cur:
            cur.execute("SELECT password_hash FROM admin_users WHERE username=%s", (user,))
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=401, detail="Akun tidak ada lagi")
            if not hmac.compare_digest(stamp, _stamp(row[0])):
                raise HTTPException(status_code=401, detail="Kata sandi sudah diganti, silakan masuk lagi")
    except psycopg2.Error:
        raise HTTPException(status_code=503, detail="Database tidak tersedia")
    return user


def is_https(request: Request) -> bool:
    """HTTPS langsung, atau lewat pengaman di depan server (Caddy, Nginx, Cloudflare)."""
    return request.url.scheme == "https" or request.headers.get("x-forwarded-proto", "").lower() == "https"


def set_session(resp, request: Request, username: str, password_hash: str = ""):
    resp.set_cookie("admin_session", make_token(username, password_hash), max_age=SESSION_HOURS * 3600, httponly=True,
                    samesite="strict", path="/", secure=is_https(request))


_hits: dict[str, deque] = defaultdict(deque)


def limited(bucket: str, ip: str, limit: int, window: int = 60) -> bool:
    key = f"{bucket}:{ip}"
    now = time.time()
    q = _hits[key]
    while q and now - q[0] > window:
        q.popleft()
    if len(q) >= limit:
        return True
    q.append(now)
    return False


TRUST_PROXY = os.getenv("TRUST_PROXY", "").lower() in ("1", "true", "yes")
SETUP_KEY = os.getenv("SETUP_KEY", "")

# Reset kata sandi lewat email. Aktif hanya bila SMTP_HOST, SMTP_FROM, dan PUBLIC_URL terisi.
SMTP_HOST = os.getenv("SMTP_HOST", "").strip()
def _port(v: str) -> int:
    try:
        n = int(v)
        return n if 1 <= n <= 65535 else 587
    except (TypeError, ValueError):
        return 587


SMTP_PORT = _port(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM = os.getenv("SMTP_FROM", "").strip()
SMTP_SECURITY = os.getenv("SMTP_SECURITY", "starttls").strip().lower()  # starttls | ssl | none
# Alamat website yang dipakai dalam tautan di email. TIDAK diambil dari header permintaan (bisa dipalsukan).
PUBLIC_URL = os.getenv("PUBLIC_URL", "").strip().rstrip("/")
RESET_MINUTES = 30


_EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$")


def clean_email(value: str) -> str | None:
    """Alamat email yang rapi, atau '' bila kosong, atau None bila tidak sah. Menolak baris baru (penyisipan header email)."""
    v = (value or "").strip()
    if not v:
        return ""
    if len(v) > 200 or any(c in v for c in "\r\n\t ,;<>\"'") or not _EMAIL_RE.match(v):
        return None
    return v


def mask_email(addr: str) -> str:
    """rustam@gmail.com -> r*****@gmail.com. Halaman reset terbuka untuk umum, jadi alamat tidak ditampilkan utuh."""
    name, _, dom = (addr or "").partition("@")
    return (name[:1] + "*" * max(3, min(len(name) - 1, 8)) + "@" + dom) if name and dom else "email terdaftar"


def email_reset_enabled() -> bool:
    return bool(SMTP_HOST and SMTP_FROM and re.match(r"^https?://[^\s/]+", PUBLIC_URL))


VERIFY_HOURS = 24
RESET_LIMIT_DEFAULT, RESET_LIMIT_MAX = 5, 20


def reset_limit() -> int:
    """Maksimal permintaan reset per 15 menit (1 sampai 20). Bisa diatur di admin; bawaan 5. Disimpan terpisah dari isi website."""
    try:
        with db() as conn, conn.cursor() as cur:
            cur.execute("SELECT value FROM admin_security WHERE key='reset_per_15min'")
            row = cur.fetchone()
        if row:
            return max(1, min(RESET_LIMIT_MAX, int(row[0])))
    except Exception:
        pass
    return RESET_LIMIT_DEFAULT
# Kode pemulihan: dipakai di halaman login ("Lupa kata sandi?"). Kosong = fitur reset mati. Minimal 12 karakter agar sulit ditebak.
RECOVERY_KEY = os.getenv("RECOVERY_KEY", "")
if RECOVERY_KEY and len(RECOVERY_KEY) < 12:
    RECOVERY_KEY = ""  # terlalu pendek: fitur dimatikan, daripada memakai kode yang mudah ditebak


def ip_of(request: Request) -> str:
    """Alamat pengunjung. Di belakang Caddy/Nginx (TRUST_PROXY=1) dipakai entri terakhir X-Forwarded-For,
    yaitu yang ditambahkan oleh proxy kita sendiri. Tanpa TRUST_PROXY header itu diabaikan (bisa dipalsukan)."""
    if TRUST_PROXY:
        fwd = request.headers.get("x-forwarded-for", "")
        if fwd:
            return fwd.split(",")[-1].strip()[:64] or "?"
    return request.client.host if request.client else "?"


def audit(username: str, action: str, detail: str = ""):
    try:
        with db() as conn, conn.cursor() as cur:
            cur.execute("INSERT INTO admin_audit (username, action, detail) VALUES (%s,%s,%s)", (username, action, detail[:500]))
    except psycopg2.Error:
        pass


# ------------------------------------------------------------------ formulir kontak
class Contact(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=40)
    service: str = Field(default="", max_length=80)
    message: str = Field(min_length=1, max_length=5000)
    subject: str = Field(default="", max_length=300)


@app.get("/api/health")
def health():
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT 1")
    return {"success": True}


@app.post("/api/contact")
def contact(data: Contact, request: Request):
    if limited("contact", ip_of(request), RATE):
        return JSONResponse({"success": False, "message": "Terlalu banyak permintaan"}, status_code=429)
    lang = (request.headers.get("accept-language", "id")[:2] or "id").lower()
    try:
        with db() as conn, conn.cursor() as cur:
            cur.execute(
                "INSERT INTO contact_messages (name, email, phone, service, message, lang) VALUES (%s,%s,%s,%s,%s,%s)",
                (data.name, data.email, data.phone or None, data.service or None, data.message, lang),
            )
    except psycopg2.Error:
        return JSONResponse({"success": False, "message": "Gagal menyimpan"}, status_code=500)
    return {"success": True}


# ------------------------------------------------------------------ variabel.js + perubahan dari admin
def load_overrides() -> dict:
    try:
        with db() as conn, conn.cursor() as cur:
            cur.execute("SELECT key, value FROM site_settings")
            return {k: v for k, v in cur.fetchall()}
    except psycopg2.Error:
        return {}


@app.get("/js/variabel.js")
def variabel_js():
    """variabel.js asli + perubahan dari admin. Berkas aslinya tidak diubah."""
    source = (BASE / "js" / "variabel.js").read_text(encoding="utf-8")
    ov = load_overrides()
    if ov:
        source += "\n\n/* --- perubahan dari halaman admin --- */\nObject.assign(window.VARIABEL, " + json.dumps(ov, ensure_ascii=False) + ");\n"
    return Response(source, media_type="text/javascript; charset=utf-8", headers={"Cache-Control": "no-cache"})


# ------------------------------------------------------------------ warna turunan
import colorsys


def _rgb(h: str):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def _hex(rgb) -> str:
    return "#" + "".join(f"{max(0, min(255, round(c * 255))):02x}" for c in rgb)


def _lum(h: str) -> float:
    def f(c):
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (f(c) for c in _rgb(h))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a: str, b: str) -> float:
    la, lb = sorted((_lum(a), _lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def _shift(h: str, dl: float = 0.0, ds: float = 0.0) -> str:
    hh, ll, ss = colorsys.rgb_to_hls(*_rgb(h))
    return _hex(colorsys.hls_to_rgb(hh, max(0, min(1, ll + dl)), max(0, min(1, ss + ds))))


def _csv(h: str) -> str:
    return ", ".join(str(round(c * 255)) for c in _rgb(h))


HEX = re.compile(r"^#[0-9a-fA-F]{6}$")


def color_problem(primary: str, accent: str) -> str | None:
    """Pesan kesalahan bila pasangan warna membuat teks sulit dibaca, atau None bila aman."""
    if not (HEX.match(primary) and HEX.match(accent)):
        return "Warna harus berformat #rrggbb."
    if contrast("#ffffff", primary) < 4.5:
        return "Warna utama terlalu terang: teks putih di atasnya sulit dibaca. Pilih warna yang lebih gelap."
    if contrast(primary, accent) < 4.5:
        return "Warna utama dan aksen terlalu mirip: tulisan di tombol sulit dibaca. Buat aksen lebih terang atau warna utama lebih gelap."
    return None


def theme_css(primary: str, accent: str) -> str:
    ink = accent
    for _ in range(40):  # teks aksen di latar putih harus terbaca
        if contrast(ink, "#ffffff") >= 4.5 and contrast(ink, "#f3f6fb") >= 4.5:
            break
        ink = _shift(ink, dl=-0.03)
    rows = {
        "--navy-900": _shift(primary, -0.06), "--navy-850": _shift(primary, -0.02), "--navy-800": primary,
        "--navy-750": _shift(primary, 0.03), "--navy-700": _shift(primary, 0.08), "--navy-650": _shift(primary, 0.17, 0.05),
        "--navy-600": _shift(primary, 0.13), "--amber-500": accent, "--amber-600": _shift(accent, -0.06),
        "--amber-300": _shift(accent, 0.18), "--amber-200": _shift(accent, 0.36, -0.2), "--amber-100": _shift(accent, 0.42, -0.1),
        "--accent-ink": ink, "--amber-900": _shift(ink, -0.2), "--art-sky": _shift(primary, 0.03), "--art-far": _shift(primary, 0.2),
        "--art-window": _shift(accent, 0.18), "--navy-800-rgb": _csv(primary), "--amber-500-rgb": _csv(accent), "--navy-600-rgb": _csv(_shift(primary, 0.13)),
    }
    return "\n/* --- warna dari halaman admin --- */\n:root {\n" + "".join(f"  {k}: {v};\n" for k, v in rows.items()) + "}\n"


@app.get("/css/style.css")
def style_css():
    css = (BASE / "css" / "style.css").read_text(encoding="utf-8")
    ov = load_overrides()
    p, a = ov.get("colorPrimary"), ov.get("colorAccent")
    if p or a:
        defaults = default_keys()
        p, a = p or defaults.get("colorPrimary"), a or defaults.get("colorAccent")
        if not color_problem(p, a):
            css += theme_css(p, a)
    return Response(css, media_type="text/css; charset=utf-8", headers={"Cache-Control": "no-cache"})

# ------------------------------------------------------------------ daftar kunci yang boleh diubah
def default_keys() -> dict:
    """Nilai bawaan dibaca dari variabel.js (hanya pasangan kunci: nilai sederhana)."""
    text = (BASE / "js" / "variabel.js").read_text(encoding="utf-8")
    out: dict = {}
    for m in re.finditer(r'^  ([A-Za-z0-9]+):\s*("(?:[^"\\]|\\.)*"|true|false|-?\d+(?:\.\d+)?)\s*,?\s*(?://.*)?$', text, re.M):
        key, raw = m.group(1), m.group(2)
        try:
            out[key] = json.loads(raw)
        except Exception:
            continue
    return out


@app.get("/api/admin/defaults")
def admin_defaults(request: Request):
    current_admin(request)
    return {"defaults": default_keys(), "overrides": load_overrides()}


class Setting(BaseModel):
    values: dict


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


@app.post("/api/admin/settings")
def admin_save(body: Setting, request: Request):
    user = current_admin(request)
    known = default_keys()
    merged = {**{k: v for k, v in load_overrides().items()}, **body.values}
    if "colorPrimary" in body.values or "colorAccent" in body.values:
        problem = color_problem(merged.get("colorPrimary", known.get("colorPrimary")), merged.get("colorAccent", known.get("colorAccent")))
        if problem:
            return JSONResponse({"success": False, "message": problem}, status_code=400)
    for key, value in body.values.items():
        problem = value_problem(key, value)
        if problem:
            return JSONResponse({"success": False, "message": f"{key}: {problem}"}, status_code=400)
    saved, ignored = 0, []
    with db() as conn, conn.cursor() as cur:
        for key, value in body.values.items():
            if key not in known:
                ignored.append(key)
                continue
            if type(value) not in (str, int, float, bool) or (isinstance(value, str) and len(value) > 8000):
                ignored.append(key)
                continue
            # nilai sama dengan bawaan = hapus perubahan (supaya tetap ikut pembaruan template)
            if value == known[key] and type(value) is type(known[key]):
                cur.execute("DELETE FROM site_settings WHERE key=%s", (key,))
            else:
                cur.execute(
                    "INSERT INTO site_settings (key, value, updated_at) VALUES (%s,%s,now()) "
                    "ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()",
                    (key, psycopg2.extras.Json(value)),
                )
            saved += 1
    audit(user, "simpan", f"{saved} isian")
    return {"success": True, "saved": saved, "ignored": ignored}


@app.post("/api/admin/reset")
def admin_reset(request: Request):
    user = current_admin(request)
    with db() as conn, conn.cursor() as cur:
        cur.execute("DELETE FROM site_settings")
    audit(user, "reset", "semua isian dikembalikan ke bawaan")
    return {"success": True}


# ------------------------------------------------------------------ login admin
class Login(BaseModel):
    username: str = Field(min_length=1, max_length=60)
    password: str = Field(min_length=1, max_length=200)


@app.post("/api/admin/login")
def admin_login(body: Login, request: Request):
    if limited("login", ip_of(request), 8, window=300):
        return JSONResponse({"success": False, "message": "Terlalu banyak percobaan. Coba lagi beberapa menit lagi."}, status_code=429)
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT password_hash FROM admin_users WHERE username=%s", (body.username,))
        row = cur.fetchone()
    ok = bool(row) and verify_password(body.password, row[0])
    if not row:
        verify_password(body.password, "scrypt$" + "00" * 16 + "$" + "00" * 32)  # waktu tanggap seragam
    if not ok:
        audit(body.username, "gagal-login", ip_of(request))
        return JSONResponse({"success": False, "message": "Nama pengguna atau kata sandi salah."}, status_code=401)
    audit(body.username, "login", ip_of(request))
    resp = JSONResponse({"success": True})
    set_session(resp, request, body.username, row[0])
    return resp


@app.post("/api/admin/logout")
def admin_logout():
    resp = JSONResponse({"success": True})
    resp.delete_cookie("admin_session", path="/")
    return resp


@app.get("/api/admin/me")
def admin_me(request: Request):
    return {"username": current_admin(request)}


class ChangePassword(BaseModel):
    current: str = Field(min_length=1, max_length=200)
    new: str = Field(min_length=8, max_length=200)


@app.post("/api/admin/password")
def admin_password(body: ChangePassword, request: Request):
    user = current_admin(request)
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT password_hash FROM admin_users WHERE username=%s", (user,))
        row = cur.fetchone()
        if not row or not verify_password(body.current, row[0]):
            return JSONResponse({"success": False, "message": "Kata sandi lama salah."}, status_code=400)
        new_hash = hash_password(body.new)
        cur.execute("UPDATE admin_users SET password_hash=%s WHERE username=%s", (new_hash, user))
    audit(user, "ganti-sandi")
    # sesi lain (juga milik orang lain yang mungkin memegang sandi lama) gugur; sesi ini diperbarui agar tetap masuk
    resp = JSONResponse({"success": True})
    set_session(resp, request, user, new_hash)
    return resp


# ------------------------------------------------------------------ kelola akun admin
class NewAdmin(BaseModel):
    username: str = Field(min_length=3, max_length=60, pattern=r"^[a-zA-Z0-9_.-]+$")
    password: str = Field(min_length=8, max_length=200)
    email: str = Field(default="", max_length=200)


class ResetPassword(BaseModel):
    password: str = Field(min_length=8, max_length=200)


@app.get("/api/admin/users")
def admin_users(request: Request):
    me = current_admin(request)
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT username, created_at, email, email_verified_at FROM admin_users ORDER BY id")
        rows = cur.fetchall()
    return {"me": me, "email_reset": email_reset_enabled(),
            "users": [{"username": u, "created_at": c.isoformat(sep=" ", timespec="minutes") if c else "", "email": e or "", "verified": bool(e and v)} for u, c, e, v in rows]}


@app.post("/api/admin/users")
def admin_user_add(body: NewAdmin, request: Request, background: BackgroundTasks):
    me = current_admin(request)
    email = clean_email(body.email)
    if not email:
        return JSONResponse({"success": False, "message": "Alamat email wajib diisi dan harus valid."}, status_code=422)
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT 1 FROM admin_users WHERE username=%s", (body.username,))
        if cur.fetchone():
            return JSONResponse({"success": False, "message": "Nama pengguna itu sudah dipakai."}, status_code=409)
        cur.execute("SELECT 1 FROM admin_users WHERE lower(email)=lower(%s)", (email,))
        if cur.fetchone():
            return JSONResponse({"success": False, "message": "Alamat email itu sudah dipakai akun lain."}, status_code=409)
        cur.execute("INSERT INTO admin_users (username, password_hash, email) VALUES (%s,%s,%s)", (body.username, hash_password(body.password), email))
        verify_token = _new_verification(cur, body.username, email)
    audit(me, "tambah-admin", body.username)
    sent = _queue_verification(background, body.username, email, verify_token)
    return {"success": True, "verification_sent": sent}


class MyEmail(BaseModel):
    email: str = Field(default="", max_length=200)


class SecurityLimits(BaseModel):
    reset_per_15min: int = Field(ge=1, le=20)


@app.get("/api/admin/security")
def admin_security_get(request: Request):
    current_admin(request)
    return {"reset_per_15min": reset_limit(), "max": RESET_LIMIT_MAX, "default": RESET_LIMIT_DEFAULT}


@app.post("/api/admin/security")
def admin_security_set(body: SecurityLimits, request: Request):
    me = current_admin(request)
    with db() as conn, conn.cursor() as cur:
        cur.execute("INSERT INTO admin_security (key, value, updated_at) VALUES ('reset_per_15min', %s, now()) "
                    "ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()", (body.reset_per_15min,))
    audit(me, "atur-batas-reset", str(body.reset_per_15min))
    return {"success": True, "reset_per_15min": body.reset_per_15min}


@app.post("/api/admin/users/{name}/email")
def admin_user_email(name: str, body: MyEmail, request: Request, background: BackgroundTasks):
    """Ubah alamat email akun admin. Wajib terisi. Alamat yang berbeda harus diverifikasi ulang sebelum bisa dipakai untuk reset sandi."""
    me = current_admin(request)
    email = clean_email(body.email)
    if not email:
        return JSONResponse({"success": False, "message": "Alamat email wajib diisi dan harus valid. Email tidak boleh dikosongkan."}, status_code=422)
    verify_token = None
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT 1 FROM admin_users WHERE lower(email)=lower(%s) AND username<>%s", (email, name))
        if cur.fetchone():
            return JSONResponse({"success": False, "message": "Alamat email itu sudah dipakai akun lain."}, status_code=409)
        cur.execute("SELECT lower(coalesce(email,'')) FROM admin_users WHERE username=%s", (name,))
        prev = cur.fetchone()
        if not prev:
            return JSONResponse({"success": False, "message": "Akun tidak ditemukan."}, status_code=404)
        changed = prev[0] != email.lower()
        if changed:
            cur.execute("UPDATE admin_users SET email=%s, email_verified_at=NULL WHERE username=%s", (email, name))
            cur.execute("UPDATE password_resets SET used_at=now() WHERE username=%s AND used_at IS NULL", (name,))
            verify_token = _new_verification(cur, name, email)
    audit(me, "ubah-email-admin", name)
    sent = _queue_verification(background, name, email, verify_token) if verify_token else False
    return {"success": True, "verification_sent": sent, "changed": changed}


@app.post("/api/admin/users/{name}/password")
def admin_user_reset(name: str, body: ResetPassword, request: Request):
    me = current_admin(request)
    new_hash = hash_password(body.password)
    with db() as conn, conn.cursor() as cur:
        cur.execute("UPDATE admin_users SET password_hash=%s WHERE username=%s", (new_hash, name))
        if cur.rowcount == 0:
            return JSONResponse({"success": False, "message": "Akun tidak ditemukan."}, status_code=404)
    audit(me, "atur-ulang-sandi", name)
    resp = JSONResponse({"success": True})
    if name == me:  # mengubah sandi sendiri: tetap masuk. Sesi admin lain yang di-reset otomatis gugur.
        set_session(resp, request, me, new_hash)
    return resp


@app.delete("/api/admin/users/{name}")
def admin_user_delete(name: str, request: Request):
    me = current_admin(request)
    if name == me:
        return JSONResponse({"success": False, "message": "Anda tidak bisa menghapus akun yang sedang dipakai."}, status_code=400)
    with db() as conn, conn.cursor() as cur:
        cur.execute("DELETE FROM admin_users WHERE username=%s", (name,))
        if cur.rowcount == 0:
            return JSONResponse({"success": False, "message": "Akun tidak ditemukan."}, status_code=404)
        cur.execute("UPDATE password_resets SET used_at=now() WHERE username=%s AND used_at IS NULL", (name,))
        cur.execute("UPDATE email_verifications SET used_at=now() WHERE username=%s AND used_at IS NULL", (name,))
    audit(me, "hapus-admin", name)
    return {"success": True}


# ------------------------------------------------------------------ pesan masuk
@app.get("/api/admin/messages")
def admin_messages(request: Request):
    current_admin(request)
    with db() as conn, conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        cur.execute("SELECT id, name, email, phone, service, message, lang, is_read, created_at FROM contact_messages ORDER BY id DESC LIMIT 300")
        rows = cur.fetchall()
    for r in rows:
        r["created_at"] = r["created_at"].isoformat(sep=" ", timespec="minutes") if r["created_at"] else ""
    return {"messages": rows}


@app.post("/api/admin/messages/{mid}/read")
def admin_message_read(mid: int, request: Request):
    current_admin(request)
    with db() as conn, conn.cursor() as cur:
        cur.execute("UPDATE contact_messages SET is_read=TRUE WHERE id=%s", (mid,))
    return {"success": True}


@app.delete("/api/admin/messages/{mid}")
def admin_message_delete(mid: int, request: Request):
    user = current_admin(request)
    with db() as conn, conn.cursor() as cur:
        cur.execute("DELETE FROM contact_messages WHERE id=%s", (mid,))
    audit(user, "hapus-pesan", str(mid))
    return {"success": True}


# ------------------------------------------------------------------ unggah gambar
@app.post("/api/admin/upload")
async def admin_upload(request: Request, file: UploadFile = File(...)):
    user = current_admin(request)
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_EXT:
        raise HTTPException(status_code=400, detail="Jenis berkas tidak diizinkan. Pakai JPG, PNG, WEBP, GIF, atau SVG.")
    data = await file.read(MAX_UPLOAD + 1)
    if len(data) > MAX_UPLOAD:
        raise HTTPException(status_code=400, detail="Ukuran maksimal 3 MB.")
    if ext == ".svg" and re.search(rb"<script|onload=|javascript:", data, re.I):
        raise HTTPException(status_code=400, detail="SVG berisi skrip tidak diizinkan.")
    if not _looks_like_image(ext, data):
        raise HTTPException(status_code=400, detail="Isi berkas bukan gambar yang sesuai dengan jenisnya. Pilih berkas gambar yang benar.")
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    name = f"{secrets.token_hex(6)}{ext}"
    (UPLOAD_DIR / name).write_bytes(data)
    audit(user, "unggah", name)
    return {"success": True, "path": f"assets/img/{name}"}


# ------------------------------------------------------------------ halaman admin & website statis
@app.get("/admin")
@app.get("/admin/")
def admin_page():
    """Halaman admin. Ikon tab dan judul tab mengikuti logo dan nama perusahaan yang diisi di admin."""
    import html as _html
    page = (ADMIN_DIR / "index.html").read_text(encoding="utf-8")
    try:
        v = _site_values()
        _logo, fav, _app = brand_images(v)
        if fav:
            page = re.sub(r'(<link rel="icon" href=")[^"]*(" type=")[^"]*(")',
                          lambda m: m.group(1) + "/" + _html.escape(fav) + m.group(2) + _mime(fav) + m.group(3), page, count=1)
        name = str(v.get("brand", "") or v.get("short", "") or "").strip()
        if name:
            page = page.replace("<title>Admin Website</title>", "<title>Admin " + _html.escape(name[:60]) + "</title>", 1)
    except Exception:
        pass  # database belum siap: tetap tampilkan halaman dengan ikon bawaan
    return Response(page, media_type="text/html; charset=utf-8", headers={"Cache-Control": "no-store"})


@app.get("/admin/{name}")
def admin_asset(name: str):
    f = (ADMIN_DIR / name).resolve()
    if ADMIN_DIR.resolve() not in f.parents or not f.is_file():
        raise HTTPException(status_code=404)
    return FileResponse(f, headers={"Cache-Control": "no-store"})


BLOCKED = {"api", "tools", "db", "docs", "keamanan", "dist", ".git"}


def _fill(text: str, v: dict) -> str:
    """Isi penanda {name}, {short}, {city}, {year} seperti yang dilakukan website."""
    for k in ("name", "brand", "short", "city", "year"):
        text = text.replace("{" + k + "}", str(v.get(k, "")))
    return text


def render_index() -> str:
    """index.html dengan judul, deskripsi, pratinjau tautan, logo, dan favicon sesuai isian admin.

    Bagian ini dibaca tanpa JavaScript oleh Google dan WhatsApp, jadi harus ditulis server-side.
    """
    import html as _html
    v = {**default_keys(), **load_overrides()}
    page = (BASE / "index.html").read_text(encoding="utf-8")
    esc = lambda s: _html.escape(str(s), quote=True)  # noqa: E731
    name = _fill(str(v.get("name", "")), v)
    title = f"{name} — {_fill(str(v.get('sloganId', '')), v)} {_fill(str(v.get('sloganAccentId', '')), v)}".strip()
    desc = _fill(str(v.get("descId", "")), v)
    site = str(v.get("website", "")) or "/"
    if not site.endswith("/"):
        site += "/"
    og_image = str(v.get("ogImage", "assets/og-image.png"))
    og_url = og_image if og_image.startswith("http") else site + og_image.lstrip("/")
    subs = [
        (r"<title>.*?</title>", f"<title>{esc(title)}</title>"),
        (r'(<meta name="description" content=")[^"]*(")', lambda m: m.group(1) + esc(desc) + m.group(2)),
        (r'(<meta property="og:title" content=")[^"]*(")', lambda m: m.group(1) + esc(title) + m.group(2)),
        (r'(<meta property="og:description" content=")[^"]*(")', lambda m: m.group(1) + esc(desc) + m.group(2)),
        (r'(<meta property="og:site_name" content=")[^"]*(")', lambda m: m.group(1) + esc(name) + m.group(2)),
        (r'(<meta property="og:url" content=")[^"]*(")', lambda m: m.group(1) + esc(site) + m.group(2)),
        (r'(<meta property="og:image" content=")[^"]*(")', lambda m: m.group(1) + esc(og_url) + m.group(2)),
        (r'(<link rel="canonical" href=")[^"]*(")', lambda m: m.group(1) + esc(site) + m.group(2)),
        (r'(<link rel="alternate" hreflang="id" href=")[^"]*(")', lambda m: m.group(1) + esc(site + "?lang=id") + m.group(2)),
        (r'(<link rel="alternate" hreflang="en" href=")[^"]*(")', lambda m: m.group(1) + esc(site + "?lang=en") + m.group(2)),
        (r'(<link rel="alternate" hreflang="x-default" href=")[^"]*(")', lambda m: m.group(1) + esc(site) + m.group(2)),
        (r'(<meta name="robots" content=")[^"]*(")', lambda m: m.group(1) + ("index, follow" if v.get("allowIndexing", True) else "noindex, nofollow") + m.group(2)),
    ]
    primary = str(v.get("colorPrimary", ""))
    if HEX.match(primary):
        subs.append((r'(<meta name="theme-color" content=")[^"]*(")', lambda m: m.group(1) + primary + m.group(2)))
    for pattern, repl in subs:
        page = re.sub(pattern, repl, page, count=1, flags=re.S)
    logo, fav, app_icon = brand_images(v)
    if logo:
        page = page.replace('src="assets/logo.svg"', f'src="{esc(logo)}"')
    if fav:
        page = re.sub(r'(<link rel="icon" href=")[^"]*(")', lambda m: m.group(1) + esc(fav) + m.group(2), page, count=1)
        page = re.sub(r'(<link rel="icon" href="[^"]*" type=")[^"]*(")', lambda m: m.group(1) + _mime(fav) + m.group(2), page, count=1)
    if app_icon:
        page = re.sub(r'(<link rel="apple-touch-icon" href=")[^"]*(")', lambda m: m.group(1) + esc(app_icon) + m.group(2), page, count=1)
    return page


SAFE_IMG = re.compile(r"^[A-Za-z0-9_./-]+\.(svg|png|jpe?g|webp|gif|ico)$")
RASTER = (".png", ".jpg", ".jpeg", ".webp")
DEFAULT_LOGO, DEFAULT_FAVICON = "assets/logo.svg", "assets/favicon.svg"


def _safe_img(path: str) -> str:
    """Alamat gambar yang aman (relatif, tanpa naik folder, berekstensi gambar), atau kosong."""
    p = str(path or "").strip().lstrip("/")
    return p if p and SAFE_IMG.match(p) and ".." not in p else ""


_MIME = {".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
         ".webp": "image/webp", ".gif": "image/gif", ".ico": "image/x-icon"}


def _mime(path: str) -> str:
    return _MIME.get(os.path.splitext(path.lower())[1], "image/png")


def brand_images(v: dict) -> tuple[str, str, str]:
    """(logo, favicon, ikon aplikasi) dari satu logo perusahaan.
    Logo yang diunggah dipakai di header, footer, dan 404. Favicon dan ikon aplikasi memakai kolom masing-masing bila diisi;
    bila kosong dan logo bawaan sudah diganti, keduanya IKUT logo itu. Logo bawaan template tidak diteruskan ke ikon
    (ikon bawaan memang dirancang khusus). Hasil kosong = pakai berkas bawaan di halaman."""
    logo = _safe_img(v.get("logoFile", ""))
    logo_custom = bool(logo) and logo != DEFAULT_LOGO
    fav = _safe_img(v.get("faviconFile", ""))
    if (not fav or fav == DEFAULT_FAVICON) and logo_custom:
        fav = logo
    app_icon = _safe_img(v.get("appIconFile", ""))
    if app_icon and not app_icon.lower().endswith(RASTER):
        app_icon = ""  # ikon aplikasi harus gambar raster
    if not app_icon and logo_custom and logo.lower().endswith(RASTER):
        app_icon = logo
    return logo, fav, app_icon


def _site_values() -> dict:
    return {**default_keys(), **load_overrides()}


def _site_url(v: dict) -> str:
    site = str(v.get("website", "")) or "/"
    return site if site.endswith("/") else site + "/"


@app.get("/robots.txt")
def robots_txt():
    v = _site_values()
    lines = ["User-agent: *", "Allow: /" if v.get("allowIndexing", True) else "Disallow: /", "Disallow: /admin", "",
             f"Sitemap: {_site_url(v)}sitemap.xml", ""]
    return Response("\n".join(lines), media_type="text/plain; charset=utf-8", headers={"Cache-Control": "no-cache"})


@app.get("/sitemap.xml")
def sitemap_xml():
    import html as _html
    v = _site_values()
    u = _html.escape(_site_url(v))
    freq = str(v.get("sitemapChangefreq", "monthly"))
    freq = freq if freq in ("always", "hourly", "daily", "weekly", "monthly", "yearly", "never") else "monthly"
    try:
        prio = f"{min(1.0, max(0.0, float(v.get('sitemapPriority', '1.0')))):.1f}"
    except (TypeError, ValueError):
        prio = "1.0"
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        f"  <url>\n    <loc>{u}</loc>\n"
        f'    <xhtml:link rel="alternate" hreflang="id" href="{u}?lang=id"/>\n'
        f'    <xhtml:link rel="alternate" hreflang="en" href="{u}?lang=en"/>\n'
        f'    <xhtml:link rel="alternate" hreflang="x-default" href="{u}"/>\n'
        f"    <changefreq>{freq}</changefreq>\n    <priority>{prio}</priority>\n  </url>\n</urlset>\n"
    )
    return Response(xml, media_type="application/xml; charset=utf-8", headers={"Cache-Control": "no-cache"})


@app.get("/site.webmanifest")
def webmanifest():
    v = _site_values()
    primary = str(v.get("colorPrimary", ""))
    primary = primary if HEX.match(primary) else "#0b1f3a"
    _logo, fav, app_icon = brand_images(v)
    fav = fav or DEFAULT_FAVICON
    icons = (
        [{"src": app_icon, "sizes": "any", "type": _mime(app_icon), "purpose": "any"}]
        if app_icon else
        [{"src": "assets/icon-192.png", "sizes": "192x192", "type": "image/png"},
         {"src": "assets/icon-512.png", "sizes": "512x512", "type": "image/png"}]
    )
    data = {
        "name": _fill(str(v.get("name", "")), v),
        "short_name": _fill(str(v.get("short", "")) or str(v.get("brand", "")), v),
        "description": _fill(str(v.get("descId", "")), v),
        "lang": str(v.get("defaultLang", "id")),
        "start_url": "/", "scope": "/", "display": "browser",
        "background_color": primary, "theme_color": primary,
        "icons": icons + [{"src": fav, "sizes": "any", "type": _mime(fav), "purpose": "any"}],
    }
    return Response(json.dumps(data, ensure_ascii=False, indent=2), media_type="application/manifest+json; charset=utf-8",
                    headers={"Cache-Control": "no-cache"})


def render_404() -> str:
    """404.html dengan nama perusahaan, warna, logo, dan favicon sesuai isian admin."""
    import html as _html
    v = _site_values()
    page = (BASE / "404.html").read_text(encoding="utf-8")
    name = _fill(str(v.get("name", "")), v)
    old = "PT Rustam Hidayat Simatupang"
    # judul (HTML) dan teks di dalam skrip (JavaScript) perlu cara pengamanan yang berbeda
    page = re.sub(r"<title>.*?</title>", lambda m: m.group(0).replace(old, _html.escape(name)), page, count=1, flags=re.S)
    js_name = name.replace("\\", "\\\\").replace("'", "\\'").replace("<", "\\u003c").replace("\n", " ")
    page = page.replace(old, js_name)
    primary, accent = str(v.get("colorPrimary", "")), str(v.get("colorAccent", ""))
    if HEX.match(primary):
        page = re.sub(r'(<meta name="theme-color" content=")[^"]*(")', lambda m: m.group(1) + primary + m.group(2), page, count=1)
    if HEX.match(primary) and HEX.match(accent) and not color_problem(primary, accent):
        extra = "      --navy-800: %s; --navy-750: %s; --amber-500: %s; --amber-600: %s; --amber-300: %s; --amber-500-rgb: %s;\n      " % (
            primary, _shift(primary, 0.03), accent, _shift(accent, -0.06), _shift(accent, 0.18), _csv(accent))
        page = page.replace("/*MEREK-SELESAI*/", extra + "/*MEREK-SELESAI*/", 1)
    logo, fav, _app = brand_images(v)
    if logo:
        page = page.replace('src="/assets/logo.svg"', 'src="/' + _html.escape(logo) + '"')
    if fav:
        page = re.sub(r'(<link rel="icon" href=")[^"]*(")', lambda m: m.group(1) + "/" + _html.escape(fav) + m.group(2), page, count=1)
        page = re.sub(r'(<link rel="icon" href="[^"]*" type=")[^"]*(")', lambda m: m.group(1) + _mime(fav) + m.group(2), page, count=1)
    return page


# ------------------------------------------------------------------ akun admin pertama (lewat browser)
class FirstAdmin(BaseModel):
    username: str = Field(min_length=3, max_length=60, pattern=r"^[a-zA-Z0-9_.-]+$")
    password: str = Field(min_length=8, max_length=200)
    key: str = Field(default="", max_length=200)
    email: str = Field(default="", max_length=200)
    email_confirm: str = Field(default="", max_length=200)


def _admin_count() -> int:
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT COUNT(*) FROM admin_users")
        return cur.fetchone()[0]


@app.get("/api/admin/setup")
def admin_setup_state():
    return {"needed": _admin_count() == 0, "needs_key": bool(SETUP_KEY)}


@app.post("/api/admin/setup")
def admin_setup(body: FirstAdmin, request: Request, background: BackgroundTasks):
    """Ajukan akun admin pertama. Hanya berfungsi selama BELUM ada admin sama sekali.
    Akun TIDAK dibuat di sini: data ditampung, lalu tautan dikirim ke email. Akun baru ada setelah tautan diklik."""
    if limited("setup", ip_of(request), 5, window=300):
        return JSONResponse({"success": False, "message": "Terlalu banyak percobaan."}, status_code=429)
    if SETUP_KEY and not hmac.compare_digest(body.key.encode(), SETUP_KEY.encode()):
        return JSONResponse({"success": False, "message": "Kode pemasangan salah."}, status_code=403)
    email = clean_email(body.email)
    if not email:
        return JSONResponse({"success": False, "message": "Alamat email wajib diisi dan harus valid."}, status_code=422)
    if email.lower() != (body.email_confirm or "").strip().lower():
        return JSONResponse({"success": False, "message": "Pengulangan alamat email tidak sama."}, status_code=422)
    if not email_reset_enabled():
        return JSONResponse({"success": False, "message": "Server belum bisa mengirim email (SMTP belum diisi), sehingga email tidak bisa diverifikasi dan akun belum bisa dibuat dari halaman ini. Isi pengaturan SMTP di .env, atau buat akun lewat terminal (lihat Manual Instalasi)."}, status_code=409)
    pw_hash = hash_password(body.password)
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT COUNT(*) FROM admin_users")
        if cur.fetchone()[0] > 0:
            return JSONResponse({"success": False, "message": "Akun admin sudah ada."}, status_code=409)
        token = secrets.token_urlsafe(32)
        cur.execute("UPDATE pending_signups SET used_at=now() WHERE used_at IS NULL")  # pengajuan lama gugur
        cur.execute("INSERT INTO pending_signups (username, password_hash, email, token_hash, expires_at) VALUES (%s,%s,%s,%s,now() + %s * interval '1 hour')",
                    (body.username, pw_hash, email, hashlib.sha256(token.encode()).hexdigest(), VERIFY_HOURS))
    audit(body.username, "ajukan-akun-pertama", "")
    link = f"{PUBLIC_URL}/admin#confirm={token}"
    text = (f"Halo {body.username},\n\nAda pendaftaran akun admin pertama untuk website Anda memakai alamat email ini.\n\n"
            f"Buka tautan berikut untuk mengonfirmasi dan membuat akun (berlaku {VERIFY_HOURS} jam, hanya bisa dipakai sekali):\n{link}\n\n"
            "Akun belum dibuat sebelum tautan ini dibuka. Jika Anda tidak mendaftar, abaikan email ini.\n")
    # Sinkron (bukan latar belakang): pendaftar harus tahu bila email gagal terkirim, karena belum ada akun yang bisa dipakai masuk.
    problem = _send_mail(email, "Konfirmasi pendaftaran akun admin", text)
    if problem:
        with db() as conn, conn.cursor() as cur:
            cur.execute("DELETE FROM pending_signups WHERE token_hash=%s", (hashlib.sha256(token.encode()).hexdigest(),))  # jangan menggantung
        return JSONResponse({"success": False, "message": "Email konfirmasi gagal dikirim. " + problem}, status_code=502)
    return {"success": True, "pending": True, "message": "Kami mengirim tautan konfirmasi ke " + email + ". Buka tautan itu untuk membuat akun. Periksa juga folder spam."}


class ConfirmSignup(BaseModel):
    token: str = Field(min_length=20, max_length=200)


@app.post("/api/admin/setup/confirm")
def admin_setup_confirm(body: ConfirmSignup, request: Request):
    """Tukar token dari email dengan akun admin pertama. Sekali pakai, berbatas waktu, dan hanya selama belum ada admin."""
    ip = ip_of(request)
    if limited("setup-confirm", ip, 10, window=900):
        return JSONResponse({"success": False, "message": "Terlalu banyak percobaan. Coba lagi dalam 15 menit."}, status_code=429)
    th = hashlib.sha256(body.token.encode()).hexdigest()
    bad = JSONResponse({"success": False, "message": "Tautan tidak berlaku, sudah dipakai, atau kedaluwarsa. Daftar ulang dari halaman admin."}, status_code=400)
    with db() as conn, conn.cursor() as cur:
        cur.execute("LOCK TABLE admin_users IN EXCLUSIVE MODE")
        cur.execute("SELECT COUNT(*) FROM admin_users")
        if cur.fetchone()[0] > 0:
            return JSONResponse({"success": False, "message": "Akun admin sudah ada."}, status_code=409)
        cur.execute("UPDATE pending_signups SET used_at=now() WHERE token_hash=%s AND used_at IS NULL AND expires_at>now() RETURNING username, password_hash, email", (th,))
        row = cur.fetchone()
        if not row:
            audit("-", "gagal-konfirmasi-akun", ip)
            return bad
        cur.execute("INSERT INTO admin_users (username, password_hash, email, email_verified_at) VALUES (%s,%s,%s,now())", row)
        cur.execute("DELETE FROM pending_signups")  # hash sandi dan email pengaju tidak perlu disimpan lagi
    audit(row[0], "buat-akun-pertama", "email terverifikasi")
    resp = JSONResponse({"success": True})
    set_session(resp, request, row[0], row[1])
    return resp


# ------------------------------------------------------------------ lupa kata sandi (kode pemulihan di .env)
class ForgotPassword(BaseModel):
    username: str = Field(min_length=1, max_length=60)
    key: str = Field(min_length=1, max_length=200)
    new: str = Field(min_length=8, max_length=200)


@app.get("/api/admin/recovery")
def admin_recovery_state():
    """Memberi tahu halaman login cara reset mana yang aktif: lewat email, dan/atau lewat kode pemulihan."""
    return {"enabled": bool(RECOVERY_KEY) or email_reset_enabled(), "email": email_reset_enabled(), "key": bool(RECOVERY_KEY)}


# ------------------------------------------------------------------ lupa kata sandi lewat email
def _smtp_problem(e: Exception) -> str:
    """Terjemahkan galat SMTP menjadi penjelasan yang bisa ditindaklanjuti. Tidak memuat sandi, alamat, atau isi surat."""
    import smtplib
    import socket
    import ssl
    if isinstance(e, smtplib.SMTPAuthenticationError):
        return "Login SMTP ditolak: akun atau sandi SMTP salah. Untuk Gmail pakai 'sandi aplikasi' (App Password), bukan sandi biasa."
    if isinstance(e, smtplib.SMTPNotSupportedError):
        return "Server SMTP tidak mendukung pengamanan atau login yang dipilih. Periksa SMTP_SECURITY dan SMTP_PORT (587 = starttls, 465 = ssl)."
    detail = (str(getattr(e, "smtp_error", b"") or b"") + str(e)).lower()
    if getattr(e, "smtp_code", None) in (530, 535, 538) or "authentication required" in detail or ("auth" in detail and "required" in detail):
        return "Server SMTP mewajibkan login, tetapi SMTP_USER dan SMTP_PASSWORD belum diisi atau tidak diterima."
    if isinstance(e, smtplib.SMTPSenderRefused):
        return "Alamat pengirim (SMTP_FROM) ditolak server. Pakai alamat milik akun SMTP atau domain yang diizinkan."
    if isinstance(e, smtplib.SMTPRecipientsRefused):
        return "Alamat tujuan ditolak oleh server SMTP."
    if isinstance(e, smtplib.SMTPServerDisconnected):
        return "Server SMTP memutus sambungan. Periksa SMTP_SECURITY dan SMTP_PORT (587 = starttls, 465 = ssl)."
    if isinstance(e, smtplib.SMTPException):
        return f"Server SMTP menolak pengiriman (kode {getattr(e, 'smtp_code', '?')})."
    if isinstance(e, ssl.SSLError):
        return "Sambungan aman ke server SMTP gagal (sertifikat atau jenis pengamanan tidak cocok). Periksa SMTP_SECURITY dan SMTP_PORT."
    if isinstance(e, (socket.timeout, TimeoutError)):
        return "Server SMTP tidak menjawab (waktu habis). Periksa SMTP_HOST, SMTP_PORT, dan firewall."
    if isinstance(e, socket.gaierror):
        return "Nama server SMTP (SMTP_HOST) tidak ditemukan. Periksa penulisannya dan koneksi internet server."
    if isinstance(e, OSError):
        return "Tidak bisa tersambung ke server SMTP. Periksa SMTP_HOST, SMTP_PORT, dan firewall."
    return f"Galat tak dikenal saat mengirim email ({type(e).__name__})."


def _send_mail(to: str, subject: str, text: str) -> str | None:
    """Kirim email lewat SMTP. Mengembalikan None bila berhasil, atau penjelasan singkat bila gagal.
    Dipakai juga sebagai tugas latar belakang; kegagalan dicatat di log dan audit tanpa memuat alamat, sandi, atau isi surat."""
    import smtplib
    import ssl
    from email.message import EmailMessage
    from email.utils import formatdate, make_msgid, parseaddr
    try:
        msg = EmailMessage()
        msg["From"], msg["To"], msg["Subject"] = SMTP_FROM, to, subject
        msg["Date"] = formatdate(localtime=True)
        domain = parseaddr(SMTP_FROM)[1].rpartition("@")[2] or None
        msg["Message-ID"] = make_msgid(domain=domain)
        msg.set_content(text)
        ctx = ssl.create_default_context()
        if SMTP_SECURITY == "ssl":
            s = smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT, timeout=15, context=ctx)
        else:
            s = smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15)
            if SMTP_SECURITY == "starttls":
                s.starttls(context=ctx)
        with s:
            if SMTP_USER:
                s.login(SMTP_USER, SMTP_PASSWORD)
            s.send_message(msg)
        return None
    except Exception as e:  # jangan pernah membocorkan galat ke pengunjung; catat alasannya untuk pengelola
        problem = _smtp_problem(e)
        print(f"[email] gagal mengirim: {problem}", flush=True)
        try:
            audit("-", "gagal-kirim-email", problem[:180])
        except Exception:
            pass
        return problem


def smtp_info() -> dict:
    """Pengaturan email yang berlaku (tanpa sandi), untuk kartu 'Email server' di admin."""
    return {"enabled": email_reset_enabled(), "host": SMTP_HOST, "port": SMTP_PORT, "security": SMTP_SECURITY, "user": SMTP_USER,
            "password_set": bool(SMTP_PASSWORD), "from": SMTP_FROM, "public_url": PUBLIC_URL,
            "local_sink": SMTP_HOST in ("127.0.0.1", "localhost", "::1")}


@app.get("/api/admin/email-status")
def admin_email_status(request: Request):
    current_admin(request)
    return smtp_info()


@app.post("/api/admin/email-test")
def admin_email_test(request: Request):
    """Kirim email uji ke alamat akun yang sedang masuk dan laporkan hasilnya apa adanya, supaya salah isi SMTP langsung ketahuan."""
    me = current_admin(request)
    if not email_reset_enabled():
        return JSONResponse({"success": False, "message": "Email belum diatur di server ini. Isi SMTP_HOST, SMTP_FROM, dan PUBLIC_URL di .env."}, status_code=409)
    if limited("email-test", me, 5, window=900):
        return JSONResponse({"success": False, "message": "Terlalu banyak uji. Coba lagi dalam 15 menit."}, status_code=429)
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT email FROM admin_users WHERE username=%s", (me,))
        row = cur.fetchone()
    if not row or not row[0]:
        return JSONResponse({"success": False, "message": "Akun Anda belum punya alamat email."}, status_code=409)
    problem = _send_mail(row[0], "Uji email dari halaman admin", "Ini email uji dari halaman admin website Anda. Bila Anda membacanya, pengiriman email berfungsi.\n")
    if problem:
        return JSONResponse({"success": False, "message": problem}, status_code=502)
    audit(me, "uji-email", "")
    local = SMTP_HOST in ("127.0.0.1", "localhost", "::1")
    return {"success": True, "to": row[0], "local_sink": local,
            "message": ("Email uji dikirim ke kotak surat uji di server (Mailpit); TIDAK sampai ke kotak masuk asli. Ganti SMTP_* ke server email sungguhan." if local
                        else "Email uji dikirim ke " + row[0] + ". Periksa kotak masuk dan folder spam.")}


def _new_verification(cur, username: str, email: str) -> str:
    """Buat token verifikasi email baru (yang lama gugur). Hanya hash SHA-256 yang disimpan."""
    token = secrets.token_urlsafe(32)
    cur.execute("UPDATE email_verifications SET used_at=now() WHERE username=%s AND used_at IS NULL", (username,))
    cur.execute("INSERT INTO email_verifications (username, email, token_hash, expires_at) VALUES (%s,%s,%s,now() + %s * interval '1 hour')",
                (username, email, hashlib.sha256(token.encode()).hexdigest(), VERIFY_HOURS))
    return token


def _queue_verification(background: BackgroundTasks, username: str, email: str, token: str | None) -> bool:
    """Antrekan email verifikasi. False bila SMTP belum aktif (email tetap tersimpan, tetapi belum terverifikasi)."""
    if not token or not email_reset_enabled():
        return False
    link = f"{PUBLIC_URL}/admin#verify={token}"
    text = (f"Halo {username},\n\nAlamat email ini didaftarkan untuk akun admin website. Buka tautan berikut untuk membuktikan bahwa email ini milik Anda "
            f"(berlaku {VERIFY_HOURS} jam, hanya bisa dipakai sekali):\n{link}\n\n"
            "Tanpa verifikasi, email ini tidak bisa dipakai untuk mengatur ulang kata sandi.\nJika Anda tidak merasa mendaftar, abaikan email ini.\n")
    background.add_task(_send_mail, email, "Verifikasi email admin website", text)
    return True


class VerifyBody(BaseModel):
    token: str = Field(min_length=20, max_length=200)


@app.post("/api/admin/verify-email")
def admin_verify_email(body: VerifyBody, request: Request):
    """Tukar token dari email verifikasi. Sekali pakai, berbatas waktu, dan hanya sah bila email akun masih sama dengan yang diverifikasi."""
    ip = ip_of(request)
    if limited("verify-email", ip, 20, window=900):
        return JSONResponse({"success": False, "message": "Terlalu banyak percobaan. Coba lagi dalam 15 menit."}, status_code=429)
    th = hashlib.sha256(body.token.encode()).hexdigest()
    with db() as conn, conn.cursor() as cur:
        cur.execute("UPDATE email_verifications ev SET used_at=now() FROM admin_users au WHERE ev.token_hash=%s AND ev.used_at IS NULL AND ev.expires_at>now() "
                    "AND au.username=ev.username AND lower(au.email)=lower(ev.email) RETURNING ev.username", (th,))
        row = cur.fetchone()
        if not row:
            audit("-", "gagal-verifikasi-email", ip)
            return JSONResponse({"success": False, "message": "Tautan verifikasi tidak berlaku atau sudah kedaluwarsa. Minta tautan baru dari menu Akun."}, status_code=400)
        cur.execute("UPDATE admin_users SET email_verified_at=now() WHERE username=%s", (row[0],))
    audit(row[0], "verifikasi-email", ip)
    return {"success": True}


@app.post("/api/admin/users/{name}/verify")
def admin_resend_verification(name: str, request: Request, background: BackgroundTasks):
    """Kirim ulang tautan verifikasi ke email akun."""
    me = current_admin(request)
    if not email_reset_enabled():
        return JSONResponse({"success": False, "message": "Pengiriman email belum diaktifkan di server ini (SMTP belum diisi)."}, status_code=409)
    if limited("verify-resend", me, 5, window=900):
        return JSONResponse({"success": False, "message": "Terlalu banyak permintaan. Coba lagi dalam 15 menit."}, status_code=429)
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT email, email_verified_at FROM admin_users WHERE username=%s", (name,))
        row = cur.fetchone()
        if not row or not row[0]:
            return JSONResponse({"success": False, "message": "Akun atau email tidak ditemukan."}, status_code=404)
        if row[1]:
            return {"success": True, "already": True}
        token = _new_verification(cur, name, row[0])
    audit(me, "kirim-ulang-verifikasi", name)
    _queue_verification(background, name, row[0], token)
    return {"success": True, "already": False}


class ForgotByEmail(BaseModel):
    identity: str = Field(min_length=1, max_length=200)  # nama pengguna atau alamat email


@app.post("/api/admin/forgot")
def admin_forgot(body: ForgotByEmail, request: Request, background: BackgroundTasks):
    """Kirim tautan reset ke email admin. Sistem memeriksa akun dan emailnya, lalu menjawab apa adanya
    (tidak ditemukan / belum punya email / email belum diverifikasi / terkirim). Pembatasan permintaan tetap berlaku."""
    if not email_reset_enabled():
        return JSONResponse({"success": False, "message": "Reset lewat email belum diaktifkan di server ini."}, status_code=404)
    ip = ip_of(request)
    ident = body.identity.strip()
    cap = reset_limit()
    if limited("forgot-ip", ip, cap, window=900) or limited("forgot-id", ident.lower()[:80], cap, window=900):
        return JSONResponse({"success": False, "message": "Terlalu banyak permintaan. Coba lagi dalam 15 menit."}, status_code=429)
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT username, email, email_verified_at IS NOT NULL FROM admin_users WHERE username=%s OR lower(email)=lower(%s) ORDER BY (username=%s) DESC LIMIT 1", (ident, ident, ident))
        row = cur.fetchone()
        if not row:
            audit(ident[:60], "minta-reset-email-tak-dikenal", ip)
            return JSONResponse({"success": False, "message": "Nama pengguna atau alamat email itu tidak terdaftar."}, status_code=404)
        if not row[1]:
            return JSONResponse({"success": False, "message": "Akun \"%s\" belum punya alamat email, jadi tautan tidak bisa dikirim. Minta admin lain menambahkan email untuk akun ini." % row[0]}, status_code=422)
        if not row[2]:
            return JSONResponse({"success": False, "message": "Email akun \"%s\" (%s) belum diverifikasi, jadi tautan reset tidak dikirim. Buka dulu tautan verifikasi yang dikirim saat email itu didaftarkan, atau minta admin lain memilih \"Kirim ulang verifikasi\"." % (row[0], mask_email(row[1]))}, status_code=422)
        # Tautan yang baru saja dikirim masih sah. Meminta lagi tidak menggantinya (kalau diganti, tautan di surat pertama mati).
        cur.execute("SELECT EXTRACT(EPOCH FROM (created_at + interval '60 seconds' - now())) FROM password_resets WHERE username=%s AND used_at IS NULL AND expires_at>now() AND created_at > now() - interval '60 seconds' ORDER BY id DESC LIMIT 1", (row[0],))
        recent = cur.fetchone()
    if recent:
        wait = max(1, int(recent[0] or 1))
        return JSONResponse({"success": False, "message": "Tautan reset baru saja dikirim ke %s dan masih berlaku. Buka email itu (periksa juga folder spam). Bila belum masuk, coba minta lagi dalam %d detik." % (mask_email(row[1]), wait)}, status_code=429)
    token = secrets.token_urlsafe(32)
    th = hashlib.sha256(token.encode()).hexdigest()
    link = f"{PUBLIC_URL}/admin#reset={token}"
    text = (f"Halo {row[0]},\n\nKami menerima permintaan untuk mengatur ulang kata sandi admin website.\n\n"
            f"Buka tautan berikut (berlaku {RESET_MINUTES} menit, hanya bisa dipakai sekali):\n{link}\n\n"
            "Jika Anda tidak meminta ini, abaikan email ini. Kata sandi Anda tidak berubah.\n")
    problem = _send_mail(row[1], "Atur ulang kata sandi admin", text)  # sinkron: pengguna harus tahu bila email gagal terkirim
    if problem:
        audit(row[0], "minta-reset-email-gagal", ip)
        return JSONResponse({"success": False, "message": "Email reset gagal dikirim. " + problem}, status_code=502)
    with db() as conn, conn.cursor() as cur:  # tautan lama baru digugurkan setelah yang baru benar-benar terkirim
        cur.execute("UPDATE password_resets SET used_at=now() WHERE username=%s AND used_at IS NULL", (row[0],))
        cur.execute("INSERT INTO password_resets (username, token_hash, expires_at) VALUES (%s,%s,now() + %s * interval '1 minute')", (row[0], th, RESET_MINUTES))
    audit(row[0], "minta-reset-email", ip)
    return {"success": True, "sent": True, "message": "Tautan untuk mengatur ulang kata sandi sudah dikirim ke %s. Buka email itu (periksa juga folder spam). Tautan berlaku %d menit dan hanya bisa dipakai sekali." % (mask_email(row[1]), RESET_MINUTES)}


class ResetWithToken(BaseModel):
    token: str = Field(min_length=20, max_length=200)
    new: str = Field(min_length=8, max_length=200)


@app.post("/api/admin/reset-password")
def admin_reset_with_token(body: ResetWithToken, request: Request):
    """Tukar token dari email dengan kata sandi baru. Sekali pakai dan berbatas waktu."""
    ip = ip_of(request)
    if limited("reset-token", ip, 10, window=900):
        return JSONResponse({"success": False, "message": "Terlalu banyak percobaan. Coba lagi dalam 15 menit."}, status_code=429)
    th = hashlib.sha256(body.token.encode()).hexdigest()
    new_hash = hash_password(body.new)
    with db() as conn, conn.cursor() as cur:
        cur.execute("UPDATE password_resets pr SET used_at=now() FROM admin_users au WHERE pr.token_hash=%s AND pr.used_at IS NULL AND pr.expires_at>now() "
                    "AND au.username=pr.username AND au.email IS NOT NULL AND au.email<>'' AND au.email_verified_at IS NOT NULL RETURNING pr.username", (th,))
        row = cur.fetchone()  # penandaan "dipakai" terjadi atomik: dua permintaan bersamaan tidak bisa sama-sama berhasil
        if not row:
            audit("-", "gagal-reset-token", ip)
            return JSONResponse({"success": False, "message": "Tautan tidak berlaku atau sudah kedaluwarsa. Minta tautan baru."}, status_code=400)
        cur.execute("UPDATE admin_users SET password_hash=%s WHERE username=%s", (new_hash, row[0]))
    audit(row[0], "reset-sandi-email", ip)
    resp = JSONResponse({"success": True})
    set_session(resp, request, row[0], new_hash)
    return resp


@app.post("/api/admin/recover")
def admin_recover(body: ForgotPassword, request: Request):
    """Atur ulang kata sandi dengan kode pemulihan dari .env. Jawaban sama untuk 'nama tidak ada' dan 'kode salah'."""
    if not RECOVERY_KEY:
        return JSONResponse({"success": False, "message": "Reset kata sandi belum diaktifkan di server ini."}, status_code=404)
    ip = ip_of(request)
    if limited("recover", ip, 5, window=900):
        return JSONResponse({"success": False, "message": "Terlalu banyak percobaan. Coba lagi dalam 15 menit."}, status_code=429)
    key_ok = hmac.compare_digest(body.key.encode(), RECOVERY_KEY.encode())
    new_hash = hash_password(body.new)  # selalu dihitung agar waktu tanggap seragam
    updated = 0
    if key_ok:
        with db() as conn, conn.cursor() as cur:
            cur.execute("UPDATE admin_users SET password_hash=%s WHERE username=%s", (new_hash, body.username))
            updated = cur.rowcount
    if not key_ok or not updated:
        audit(body.username[:60], "gagal-reset-sandi", ip)
        return JSONResponse({"success": False, "message": "Nama pengguna atau kode pemulihan salah."}, status_code=403)
    audit(body.username, "reset-sandi", ip)
    resp = JSONResponse({"success": True})
    set_session(resp, request, body.username, new_hash)
    return resp


# ------------------------------------------------------------------ cadangkan / pulihkan isian
@app.get("/api/admin/export")
def admin_export(request: Request):
    user = current_admin(request)
    audit(user, "ekspor", "")
    payload = json.dumps({"format": "website-settings-v1", "values": load_overrides()}, ensure_ascii=False, indent=2)
    return Response(payload, media_type="application/json",
                    headers={"Content-Disposition": 'attachment; filename="pengaturan-website.json"'})


@app.post("/api/admin/import")
async def admin_import(request: Request):
    user = current_admin(request)
    try:
        data = await request.json()
        values = data["values"] if data.get("format") == "website-settings-v1" else None
    except Exception:
        values = None
    if not isinstance(values, dict):
        return JSONResponse({"success": False, "message": "Berkas bukan hasil cadangan pengaturan yang valid."}, status_code=400)
    known = default_keys()
    clean = {k: v for k, v in values.items()
             if k in known and type(v) in (str, int, float, bool) and not (isinstance(v, str) and len(v) > 8000)}
    for key, value in clean.items():
        problem = value_problem(key, value)
        if problem:
            return JSONResponse({"success": False, "message": f"{key}: {problem}"}, status_code=400)
    if "colorPrimary" in clean or "colorAccent" in clean:
        problem = color_problem(clean.get("colorPrimary", known.get("colorPrimary")), clean.get("colorAccent", known.get("colorAccent")))
        if problem:
            return JSONResponse({"success": False, "message": problem}, status_code=400)
    with db() as conn, conn.cursor() as cur:
        cur.execute("DELETE FROM site_settings")
        for k, v in clean.items():
            cur.execute("INSERT INTO site_settings (key, value) VALUES (%s,%s)", (k, psycopg2.extras.Json(v)))
    audit(user, "impor", f"{len(clean)} isian")
    return {"success": True, "imported": len(clean), "skipped": len(values) - len(clean)}


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    if is_https(request):
        response.headers.setdefault("Strict-Transport-Security", "max-age=31536000")
    if request.url.path.startswith(("/admin", "/api/admin")):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.get("/")
@app.get("/index.html")
def home():
    return Response(render_index(), media_type="text/html; charset=utf-8", headers={"Cache-Control": "no-cache"})


@app.get("/{path:path}")
def static_site(path: str):
    top = path.split("/")[0]
    f = (BASE / path).resolve()
    if top in BLOCKED or top.startswith(".") or BASE.resolve() not in f.parents or not f.is_file():
        if (BASE / "404.html").is_file():
            return Response(render_404(), status_code=404, media_type="text/html; charset=utf-8")
        return Response("404", status_code=404)
    if f.suffix in {".md", ".ps1", ".bat", ".py", ".env", ".sql"}:
        raise HTTPException(status_code=404)
    return FileResponse(f, headers={"Cache-Control": "no-cache"})
