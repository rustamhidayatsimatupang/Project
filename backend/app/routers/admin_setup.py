"""Pendaftaran akun admin pertama: formulir, tautan konfirmasi di email, dan pembuatan akun."""

import hashlib
import hmac
import secrets

from fastapi import APIRouter, BackgroundTasks, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from ..core.config import PUBLIC_URL, SETUP_KEY, VERIFY_HOURS
from ..core.database import db
from ..core.security import audit, hash_password, ip_of, limited, set_session
from ..services.mailer import clean_email, email_reset_enabled, send_mail

router = APIRouter()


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


@router.get("/api/admin/setup")
def admin_setup_state():
    return {"needed": _admin_count() == 0, "needs_key": bool(SETUP_KEY)}


@router.post("/api/admin/setup")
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
    problem = send_mail(email, "Konfirmasi pendaftaran akun admin", text)
    if problem:
        with db() as conn, conn.cursor() as cur:
            cur.execute("DELETE FROM pending_signups WHERE token_hash=%s", (hashlib.sha256(token.encode()).hexdigest(),))  # jangan menggantung
        return JSONResponse({"success": False, "message": "Email konfirmasi gagal dikirim. " + problem}, status_code=502)
    return {"success": True, "pending": True, "message": "Kami mengirim tautan konfirmasi ke " + email + ". Buka tautan itu untuk membuat akun. Periksa juga folder spam."}


class ConfirmSignup(BaseModel):
    token: str = Field(min_length=20, max_length=200)


@router.post("/api/admin/setup/confirm")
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
