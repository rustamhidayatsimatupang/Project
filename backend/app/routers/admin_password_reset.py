"""Lupa kata sandi: tautan reset lewat email, tukar token dengan sandi baru, dan kode pemulihan dari .env."""

import hashlib
import hmac
import secrets

from fastapi import APIRouter, BackgroundTasks, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from ..core.config import PUBLIC_URL, RECOVERY_KEY, RESET_MINUTES
from ..core.database import db
from ..core.security import audit, hash_password, ip_of, limited, reset_limit, set_session
from ..services.mailer import email_reset_enabled, mask_email, send_mail

router = APIRouter()


class ForgotPassword(BaseModel):
    username: str = Field(min_length=1, max_length=60)
    key: str = Field(min_length=1, max_length=200)
    new: str = Field(min_length=8, max_length=200)


@router.get("/api/admin/recovery")
def admin_recovery_state():
    """Memberi tahu halaman login cara reset mana yang aktif: lewat email, dan/atau lewat kode pemulihan."""
    return {"enabled": bool(RECOVERY_KEY) or email_reset_enabled(), "email": email_reset_enabled(), "key": bool(RECOVERY_KEY)}


class ForgotByEmail(BaseModel):
    identity: str = Field(min_length=1, max_length=200)  # nama pengguna atau alamat email


@router.post("/api/admin/forgot")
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
    problem = send_mail(row[1], "Atur ulang kata sandi admin", text)  # sinkron: pengguna harus tahu bila email gagal terkirim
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


@router.post("/api/admin/reset-password")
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


@router.post("/api/admin/recover")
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
