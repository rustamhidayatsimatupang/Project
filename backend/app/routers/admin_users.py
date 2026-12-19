"""Kelola akun admin: daftar, tambah, ubah email, atur ulang sandi, hapus."""

from fastapi import APIRouter, BackgroundTasks, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from ..core.database import db
from ..core.security import audit, current_admin, hash_password, set_session
from ..services.mailer import clean_email, email_reset_enabled
from ..services.verification import new_verification, queue_verification

router = APIRouter()


class NewAdmin(BaseModel):
    username: str = Field(min_length=3, max_length=60, pattern=r"^[a-zA-Z0-9_.-]+$")
    password: str = Field(min_length=8, max_length=200)
    email: str = Field(default="", max_length=200)


class ResetPassword(BaseModel):
    password: str = Field(min_length=8, max_length=200)


@router.get("/api/admin/users")
def admin_users(request: Request):
    me = current_admin(request)
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT username, created_at, email, email_verified_at FROM admin_users ORDER BY id")
        rows = cur.fetchall()
    return {"me": me, "email_reset": email_reset_enabled(),
            "users": [{"username": u, "created_at": c.isoformat(sep=" ", timespec="minutes") if c else "", "email": e or "", "verified": bool(e and v)} for u, c, e, v in rows]}


@router.post("/api/admin/users")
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
        verify_token = new_verification(cur, body.username, email)
    audit(me, "tambah-admin", body.username)
    sent = queue_verification(background, body.username, email, verify_token)
    return {"success": True, "verification_sent": sent}


class MyEmail(BaseModel):
    email: str = Field(default="", max_length=200)


@router.post("/api/admin/users/{name}/email")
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
            verify_token = new_verification(cur, name, email)
    audit(me, "ubah-email-admin", name)
    sent = queue_verification(background, name, email, verify_token) if verify_token else False
    return {"success": True, "verification_sent": sent, "changed": changed}


@router.post("/api/admin/users/{name}/password")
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


@router.delete("/api/admin/users/{name}")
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
