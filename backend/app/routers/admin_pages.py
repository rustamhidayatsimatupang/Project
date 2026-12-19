"""Halaman admin (index.html) dan berkas pendampingnya (js/, css/)."""

import re

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, Response

from ..core.config import ADMIN_DIR
from ..services.branding import brand_images, mime
from ..services.content import site_values

router = APIRouter()


@router.get("/admin")
@router.get("/admin/")
def admin_page():
    """Halaman admin. Ikon tab dan judul tab mengikuti logo dan nama perusahaan yang diisi di admin."""
    import html as _html
    page = (ADMIN_DIR / "index.html").read_text(encoding="utf-8")
    try:
        v = site_values()
        _logo, fav, _app = brand_images(v)
        if fav:
            page = re.sub(r'(<link rel="icon" href=")[^"]*(" type=")[^"]*(")',
                          lambda m: m.group(1) + "/" + _html.escape(fav) + m.group(2) + mime(fav) + m.group(3), page, count=1)
        name = str(v.get("brand", "") or v.get("short", "") or "").strip()
        if name:
            page = page.replace("<title>Admin Website</title>", "<title>Admin " + _html.escape(name[:60]) + "</title>", 1)
    except Exception:
        pass  # database belum siap: tetap tampilkan halaman dengan ikon bawaan
    return Response(page, media_type="text/html; charset=utf-8", headers={"Cache-Control": "no-store"})


@router.get("/admin/{name:path}")
def admin_asset(name: str):
    f = (ADMIN_DIR / name).resolve()
    if ADMIN_DIR.resolve() not in f.parents or not f.is_file():
        raise HTTPException(status_code=404)
    return FileResponse(f, headers={"Cache-Control": "no-store"})
