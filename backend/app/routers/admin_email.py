"""Email: status SMTP, email uji, verifikasi alamat email, dan kirim ulang tautan verifikasi."""

import hashlib

from fastapi import APIRouter, BackgroundTasks, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from ..core.config import SMTP_HOST
from ..core.database import db
from ..core.security import audit, current_admin, ip_of, limited
from ..services.mailer import email_reset_enabled, send_mail, smtp_info
from ..services.verification import new_verification, queue_verification

router = APIRouter()


@router.get("/api/admin/email-status")
def admin_email_status(request: Request):
    current_admin(request)
    return smtp_info()


@router.post("/api/admin/email-test")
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
    problem = send_mail(row[0], "Uji email dari halaman admin", "Ini email uji dari halaman admin website Anda. Bila Anda membacanya, pengiriman email berfungsi.\n")
    if problem:
        return JSONResponse({"success": False, "message": problem}, status_code=502)
    audit(me, "uji-email", "")
    local = SMTP_HOST in ("127.0.0.1", "localhost", "::1")
    return {"success": True, "to": row[0], "local_sink": local,
            "message": ("Email uji dikirim ke kotak surat uji di server (Mailpit); TIDAK sampai ke kotak masuk asli. Ganti SMTP_* ke server email sungguhan." if local
                        else "Email uji dikirim ke " + row[0] + ". Periksa kotak masuk dan folder spam.")}


class VerifyBody(BaseModel):
    token: str = Field(min_length=20, max_length=200)


@router.post("/api/admin/verify-email")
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


@router.post("/api/admin/users/{name}/verify")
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
        token = new_verification(cur, name, row[0])
    audit(me, "kirim-ulang-verifikasi", name)
    queue_verification(background, name, row[0], token)
    return {"success": True, "already": False}
