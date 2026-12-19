"""Keamanan: kata sandi, sesi login, pembatas permintaan, alamat IP pengunjung, dan catatan audit."""
import hashlib
import hmac
import secrets
import time
from collections import defaultdict, deque

import psycopg2
from fastapi import HTTPException, Request

from .config import RESET_LIMIT_DEFAULT, RESET_LIMIT_MAX, SESSION_HOURS, SESSION_SECRET, TRUST_PROXY
from .database import db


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


# ------------------------------------------------------------------ pembatas permintaan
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
