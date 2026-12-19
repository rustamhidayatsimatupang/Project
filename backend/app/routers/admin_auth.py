"""Masuk, keluar, dan ganti kata sandi sendiri."""

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from ..core.database import db
from ..core.security import audit, current_admin, hash_password, ip_of, limited, set_session, verify_password

router = APIRouter()


class Login(BaseModel):
    username: str = Field(min_length=1, max_length=60)
    password: str = Field(min_length=1, max_length=200)


@router.post("/api/admin/login")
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


@router.post("/api/admin/logout")
def admin_logout():
    resp = JSONResponse({"success": True})
    resp.delete_cookie("admin_session", path="/")
    return resp


@router.get("/api/admin/me")
def admin_me(request: Request):
    return {"username": current_admin(request)}


class ChangePassword(BaseModel):
    current: str = Field(min_length=1, max_length=200)
    new: str = Field(min_length=8, max_length=200)


@router.post("/api/admin/password")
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
