"""Pesan masuk dari formulir kontak."""

import psycopg2.extras
from fastapi import APIRouter, Request

from ..core.database import db
from ..core.security import audit, current_admin

router = APIRouter()


@router.get("/api/admin/messages")
def admin_messages(request: Request):
    current_admin(request)
    with db() as conn, conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        cur.execute("SELECT id, name, email, phone, service, message, lang, is_read, created_at FROM contact_messages ORDER BY id DESC LIMIT 300")
        rows = cur.fetchall()
    for r in rows:
        r["created_at"] = r["created_at"].isoformat(sep=" ", timespec="minutes") if r["created_at"] else ""
    return {"messages": rows}


@router.post("/api/admin/messages/{mid}/read")
def admin_message_read(mid: int, request: Request):
    current_admin(request)
    with db() as conn, conn.cursor() as cur:
        cur.execute("UPDATE contact_messages SET is_read=TRUE WHERE id=%s", (mid,))
    return {"success": True}


@router.delete("/api/admin/messages/{mid}")
def admin_message_delete(mid: int, request: Request):
    user = current_admin(request)
    with db() as conn, conn.cursor() as cur:
        cur.execute("DELETE FROM contact_messages WHERE id=%s", (mid,))
    audit(user, "hapus-pesan", str(mid))
    return {"success": True}
