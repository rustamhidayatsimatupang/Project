"""Pintu masuk server: merakit aplikasi dari modul di folder app/.

Jalankan:  uvicorn main:app --host 0.0.0.0 --port 8000
Peta kode: lihat backend/README.md, bagian "Peta kode".
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import ORIGINS
from app.core.security import is_https
from app.routers import (admin_auth, admin_content, admin_email, admin_email_settings, admin_limits, admin_messages, admin_pages,
                         admin_password_reset, admin_setup, admin_upload, admin_users, contact, site)

app = FastAPI(title="Website API", docs_url=None, redoc_url=None)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGINS,
    allow_methods=["POST", "GET", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)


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


# Urutan penting: rute khusus lebih dulu. `site` TERAKHIR karena memuat rute penangkap-semua "/{path}".
for _modul in (contact, admin_auth, admin_content, admin_users, admin_limits, admin_messages, admin_upload,
               admin_setup, admin_password_reset, admin_email, admin_email_settings, admin_pages, site):
    app.include_router(_modul.router)
