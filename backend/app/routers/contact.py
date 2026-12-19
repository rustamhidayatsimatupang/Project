"""Formulir kontak dari website dan pemeriksaan kesehatan server."""

import psycopg2
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr, Field

from ..core.config import RATE
from ..core.database import db
from ..core.security import ip_of, limited

router = APIRouter()


class Contact(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=40)
    service: str = Field(default="", max_length=80)
    message: str = Field(min_length=1, max_length=5000)
    subject: str = Field(default="", max_length=300)


@router.get("/api/health")
def health():
    with db() as conn, conn.cursor() as cur:
        cur.execute("SELECT 1")
    return {"success": True}


@router.post("/api/contact")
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
