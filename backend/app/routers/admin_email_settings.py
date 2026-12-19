"""Pengaturan email di admin: server SMTP (termasuk sandi), alamat website di tautan, dan templat kata-kata email.

Sandi SMTP hanya bisa DITULIS lewat sini. Tidak ada jawaban API yang memuat sandi, hanya statusnya (tersimpan / dari .env / kosong).
Kolom yang dikosongkan menghapus nilai tersimpan, sehingga server kembali memakai nilai dari berkas .env.
"""
import re
from email.utils import parseaddr

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from ..core.security import audit, current_admin
from ..services import email_settings as es
from ..services import email_templates as et
from ..services.mailer import clean_email

router = APIRouter()
HOST_RE = re.compile(r"^[A-Za-z0-9]([A-Za-z0-9.\-]{0,251}[A-Za-z0-9])?$")
URL_RE = re.compile(r"^https?://[^\s/?#]+(:\d{1,5})?(/[^\s?#]*)?$")


def _bad(message: str, status: int = 400):
    return JSONResponse({"success": False, "message": message}, status_code=status)


def _view(rows: dict) -> dict:
    c = es.email_config(rows)
    smtp = {k: c[k] for k in ("host", "port", "security", "user", "sender", "public_url", "password_state", "source", "enabled")}
    return {"smtp": smtp, "templates": et.templates_view(rows), "placeholders": et.PLACEHOLDERS,
            "limits": {"subject": et.SUBJECT_MAX, "body": et.BODY_MAX}}


@router.get("/api/admin/email-settings")
def email_settings_get(request: Request):
    current_admin(request)
    return _view(es.load_rows())


class SmtpBody(BaseModel):
    host: str = Field("", max_length=253)
    port: int = Field(587, ge=1, le=65535)
    security: str = Field("starttls", max_length=10)
    user: str = Field("", max_length=200)
    password: str | None = Field(None, max_length=300)   # kosong atau tidak dikirim = biarkan sandi yang ada
    clear_password: bool = False
    sender: str = Field("", max_length=300)
    public_url: str = Field("", max_length=300)


def _smtp_problem(b: SmtpBody) -> str | None:
    if any(c in (b.host + b.user + b.sender + b.public_url + (b.password or "")) for c in "\r\n\x00"):
        return "Isian tidak boleh berisi baris baru."
    if b.host and not HOST_RE.match(b.host.strip()):
        return "Server SMTP tidak sah. Tulis nama server saja, misalnya smtp.gmail.com (tanpa http:// dan tanpa port)."
    if b.security not in es.SECURITY_CHOICES:
        return "Pengamanan harus salah satu dari: starttls, ssl, none."
    if b.sender:
        addr = parseaddr(b.sender)[1]
        if not clean_email(addr):
            return "Pengirim tidak sah. Contoh: Nama Perusahaan <no-reply@perusahaan.com> atau cukup alamat email."
    if b.public_url and not URL_RE.match(b.public_url.strip().rstrip("/")):
        return "Alamat website di tautan harus diawali http:// atau https://, misalnya https://perusahaan.com"
    return None


@router.post("/api/admin/email-settings")
def email_settings_save(body: SmtpBody, request: Request):
    me = current_admin(request)
    problem = _smtp_problem(body)
    if problem:
        return _bad(problem)
    values = {
        "smtp_host": body.host.strip(), "smtp_port": str(body.port), "smtp_security": body.security,
        "smtp_user": body.user.strip(), "smtp_from": body.sender.strip(), "public_url": body.public_url.strip().rstrip("/"),
    }
    if body.clear_password:
        values["smtp_password"] = ""
    elif body.password:
        values["smtp_password"] = es.encrypt(body.password)
    es.save_rows(values)
    audit(me, "ubah-pengaturan-email", "sandi diganti" if body.password else "")   # sandi tidak pernah dicatat
    return {"success": True, "message": "Pengaturan email disimpan.", **_view(es.load_rows())}


class TemplateBody(BaseModel):
    kind: str = Field(max_length=20)
    subject: str = Field(max_length=500)
    body: str = Field(max_length=20000)


@router.post("/api/admin/email-templates")
def email_template_save(body: TemplateBody, request: Request):
    me = current_admin(request)
    if body.kind not in et.DEFAULTS:
        return _bad("Jenis email tidak dikenal.")
    subject, text = body.subject.strip(), body.body.replace("\r\n", "\n").replace("\r", "\n").strip() + "\n"
    problem = et.template_problem(subject, text)
    if problem:
        return _bad(problem)
    es.save_rows({et._key(body.kind, "subject"): subject, et._key(body.kind, "body"): text})
    audit(me, "ubah-templat-email", body.kind)
    return {"success": True, "message": "Templat email disimpan.", **_view(es.load_rows())}


class KindBody(BaseModel):
    kind: str = Field(max_length=20)


@router.post("/api/admin/email-templates/reset")
def email_template_reset(body: KindBody, request: Request):
    me = current_admin(request)
    if body.kind not in et.DEFAULTS:
        return _bad("Jenis email tidak dikenal.")
    es.save_rows({et._key(body.kind, "subject"): "", et._key(body.kind, "body"): ""})
    audit(me, "reset-templat-email", body.kind)
    return {"success": True, "message": "Templat dikembalikan ke bawaan.", **_view(es.load_rows())}
