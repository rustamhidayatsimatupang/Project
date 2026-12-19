"""Isi website di admin: simpan, kembalikan ke bawaan, cadangkan (ekspor), dan pulihkan (impor)."""

import json

import psycopg2.extras
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse, Response

from ..core.database import db
from ..core.security import audit, current_admin
from ..services.colors import color_problem
from ..services.content import default_keys, load_overrides, Setting, value_problem

router = APIRouter()


@router.get("/api/admin/defaults")
def admin_defaults(request: Request):
    current_admin(request)
    return {"defaults": default_keys(), "overrides": load_overrides()}



@router.post("/api/admin/settings")
def admin_save(body: Setting, request: Request):
    user = current_admin(request)
    known = default_keys()
    merged = {**{k: v for k, v in load_overrides().items()}, **body.values}
    if "colorPrimary" in body.values or "colorAccent" in body.values:
        problem = color_problem(merged.get("colorPrimary", known.get("colorPrimary")), merged.get("colorAccent", known.get("colorAccent")))
        if problem:
            return JSONResponse({"success": False, "message": problem}, status_code=400)
    for key, value in body.values.items():
        problem = value_problem(key, value)
        if problem:
            return JSONResponse({"success": False, "message": f"{key}: {problem}"}, status_code=400)
    saved, ignored = 0, []
    with db() as conn, conn.cursor() as cur:
        for key, value in body.values.items():
            if key not in known:
                ignored.append(key)
                continue
            if type(value) not in (str, int, float, bool) or (isinstance(value, str) and len(value) > 8000):
                ignored.append(key)
                continue
            # nilai sama dengan bawaan = hapus perubahan (supaya tetap ikut pembaruan template)
            if value == known[key] and type(value) is type(known[key]):
                cur.execute("DELETE FROM site_settings WHERE key=%s", (key,))
            else:
                cur.execute(
                    "INSERT INTO site_settings (key, value, updated_at) VALUES (%s,%s,now()) "
                    "ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()",
                    (key, psycopg2.extras.Json(value)),
                )
            saved += 1
    audit(user, "simpan", f"{saved} isian")
    return {"success": True, "saved": saved, "ignored": ignored}


@router.post("/api/admin/reset")
def admin_reset(request: Request):
    user = current_admin(request)
    with db() as conn, conn.cursor() as cur:
        cur.execute("DELETE FROM site_settings")
    audit(user, "reset", "semua isian dikembalikan ke bawaan")
    return {"success": True}


@router.get("/api/admin/export")
def admin_export(request: Request):
    user = current_admin(request)
    audit(user, "ekspor", "")
    payload = json.dumps({"format": "website-settings-v1", "values": load_overrides()}, ensure_ascii=False, indent=2)
    return Response(payload, media_type="application/json",
                    headers={"Content-Disposition": 'attachment; filename="pengaturan-website.json"'})


@router.post("/api/admin/import")
async def admin_import(request: Request):
    user = current_admin(request)
    try:
        data = await request.json()
        values = data["values"] if data.get("format") == "website-settings-v1" else None
    except Exception:
        values = None
    if not isinstance(values, dict):
        return JSONResponse({"success": False, "message": "Berkas bukan hasil cadangan pengaturan yang valid."}, status_code=400)
    known = default_keys()
    clean = {k: v for k, v in values.items()
             if k in known and type(v) in (str, int, float, bool) and not (isinstance(v, str) and len(v) > 8000)}
    for key, value in clean.items():
        problem = value_problem(key, value)
        if problem:
            return JSONResponse({"success": False, "message": f"{key}: {problem}"}, status_code=400)
    if "colorPrimary" in clean or "colorAccent" in clean:
        problem = color_problem(clean.get("colorPrimary", known.get("colorPrimary")), clean.get("colorAccent", known.get("colorAccent")))
        if problem:
            return JSONResponse({"success": False, "message": problem}, status_code=400)
    with db() as conn, conn.cursor() as cur:
        cur.execute("DELETE FROM site_settings")
        for k, v in clean.items():
            cur.execute("INSERT INTO site_settings (key, value) VALUES (%s,%s)", (k, psycopg2.extras.Json(v)))
    audit(user, "impor", f"{len(clean)} isian")
    return {"success": True, "imported": len(clean), "skipped": len(values) - len(clean)}
