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
from fastapi import FastAPI, File, HTTPException, Request, UploadFile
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


def make_token(username: str) -> str:
    exp = int(time.time()) + SESSION_HOURS * 3600
    body = f"{username}|{exp}"
    sig = hmac.new(SESSION_SECRET.encode(), body.encode(), hashlib.sha256).hexdigest()
    return f"{body}|{sig}"


def read_token(token: str | None) -> str | None:
    if not token:
        return None
    try:
        username, exp, sig = token.rsplit("|", 2)
        good = hmac.new(SESSION_SECRET.encode(), f"{username}|{exp}".encode(), hashlib.sha256).hexdigest()
        if hmac.compare_digest(sig, good) and int(exp) > time.time():
            return username
    except Exception:
        pass
    return None


def current_admin(request: Request) -> str:
    user = read_token(request.cookies.get("admin_session"))
    if not user:
        raise HTTPException(status_code=401, detail="Belum masuk")
    return user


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


def ip_of(request: Request) -> str:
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


@app.post("/api/admin/settings")
def admin_save(body: Setting, request: Request):
    user = current_admin(request)
    known = default_keys()
    merged = {**{k: v for k, v in load_overrides().items()}, **body.values}
    if "colorPrimary" in body.values or "colorAccent" in body.values:
        problem = color_problem(merged.get("colorPrimary", known.get("colorPrimary")), merged.get("colorAccent", known.get("colorAccent")))
        if problem:
            return JSONResponse({"success": False, "message": problem}, status_code=400)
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
    resp.set_cookie("admin_session", make_token(body.username), max_age=SESSION_HOURS * 3600, httponly=True, samesite="strict", path="/")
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
        cur.execute("UPDATE admin_users SET password_hash=%s WHERE username=%s", (hash_password(body.new), user))
    audit(user, "ganti-sandi")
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
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    name = f"{secrets.token_hex(6)}{ext}"
    (UPLOAD_DIR / name).write_bytes(data)
    audit(user, "unggah", name)
    return {"success": True, "path": f"assets/img/{name}"}


# ------------------------------------------------------------------ halaman admin & website statis
@app.get("/admin")
@app.get("/admin/")
def admin_page():
    return FileResponse(ADMIN_DIR / "index.html", headers={"Cache-Control": "no-store"})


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
    safe = re.compile(r"^[A-Za-z0-9_./-]+\.(svg|png|jpe?g|webp|gif|ico)$")
    logo, fav = str(v.get("logoFile", "")), str(v.get("faviconFile", ""))
    if safe.match(logo) and ".." not in logo:
        page = page.replace('src="assets/logo.svg"', f'src="{esc(logo)}"')
    if safe.match(fav) and ".." not in fav:
        page = re.sub(r'(<link rel="icon" href=")[^"]*(")', lambda m: m.group(1) + esc(fav) + m.group(2), page, count=1)
    return page


@app.get("/")
@app.get("/index.html")
def home():
    return Response(render_index(), media_type="text/html; charset=utf-8", headers={"Cache-Control": "no-cache"})


@app.get("/{path:path}")
def static_site(path: str):
    top = path.split("/")[0]
    f = (BASE / path).resolve()
    if top in BLOCKED or top.startswith(".") or BASE.resolve() not in f.parents or not f.is_file():
        page = BASE / "404.html"
        return FileResponse(page, status_code=404) if page.is_file() else Response("404", status_code=404)
    if f.suffix in {".md", ".ps1", ".bat", ".py", ".env", ".sql"}:
        raise HTTPException(status_code=404)
    return FileResponse(f, headers={"Cache-Control": "no-cache"})
