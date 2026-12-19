"""Unggah gambar dari admin (jenis, ukuran, dan isi berkas diperiksa)."""

import re
import secrets

from fastapi import APIRouter, File, HTTPException, Request, UploadFile
from pathlib import Path

from ..core.config import ALLOWED_EXT, MAX_UPLOAD, UPLOAD_DIR
from ..core.security import audit, current_admin

router = APIRouter()


def _looks_like_image(ext: str, data: bytes) -> bool:
    """Isi berkas harus cocok dengan jenisnya (tanda pengenal di awal berkas), bukan hanya namanya."""
    head = data[:16]
    if ext == ".png":
        return head.startswith(b"\x89PNG\r\n\x1a\n")
    if ext in (".jpg", ".jpeg"):
        return head.startswith(b"\xff\xd8\xff")
    if ext == ".gif":
        return head[:6] in (b"GIF87a", b"GIF89a")
    if ext == ".webp":
        return head[:4] == b"RIFF" and head[8:12] == b"WEBP"
    if ext == ".svg":
        return b"<svg" in data[:2048].lower()
    return False


@router.post("/api/admin/upload")
async def admin_upload(request: Request, file: UploadFile = File(...)):
    user = current_admin(request)
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED_EXT:
        raise HTTPException(status_code=400, detail="Jenis berkas tidak diizinkan. Pakai JPG, PNG, WEBP, GIF, atau SVG.")
    data = await file.read(MAX_UPLOAD + 1)
    if len(data) > MAX_UPLOAD:
        raise HTTPException(status_code=400, detail="Ukuran maksimal 3 MB.")
    if ext == ".svg" and re.search(rb"<script|onload=|javascript:", data, re.I):
        raise HTTPException(status_code=400, detail="SVG berisi skrip tidak diizinkan.")
    if not _looks_like_image(ext, data):
        raise HTTPException(status_code=400, detail="Isi berkas bukan gambar yang sesuai dengan jenisnya. Pilih berkas gambar yang benar.")
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    name = f"{secrets.token_hex(6)}{ext}"
    (UPLOAD_DIR / name).write_bytes(data)
    audit(user, "unggah", name)
    return {"success": True, "path": f"assets/img/{name}"}
