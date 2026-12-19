"""Batas permintaan reset kata sandi yang bisa diatur di admin."""

from fastapi import APIRouter, Request
from pydantic import BaseModel, Field

from ..core.config import RESET_LIMIT_DEFAULT, RESET_LIMIT_MAX
from ..core.database import db
from ..core.security import audit, current_admin, reset_limit

router = APIRouter()


class SecurityLimits(BaseModel):
    reset_per_15min: int = Field(ge=1, le=20)


@router.get("/api/admin/security")
def admin_security_get(request: Request):
    current_admin(request)
    return {"reset_per_15min": reset_limit(), "max": RESET_LIMIT_MAX, "default": RESET_LIMIT_DEFAULT}


@router.post("/api/admin/security")
def admin_security_set(body: SecurityLimits, request: Request):
    me = current_admin(request)
    with db() as conn, conn.cursor() as cur:
        cur.execute("INSERT INTO admin_security (key, value, updated_at) VALUES ('reset_per_15min', %s, now()) "
                    "ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()", (body.reset_per_15min,))
    audit(me, "atur-batas-reset", str(body.reset_per_15min))
    return {"success": True, "reset_per_15min": body.reset_per_15min}
