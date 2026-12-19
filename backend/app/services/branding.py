"""Merek: logo, favicon, ikon aplikasi dari satu logo perusahaan, serta pengisian penanda {name}, {city}, dst."""
import os
import re

def fill(text: str, v: dict) -> str:
    """Isi penanda {name}, {short}, {city}, {year} seperti yang dilakukan website."""
    for k in ("name", "brand", "short", "city", "year"):
        text = text.replace("{" + k + "}", str(v.get(k, "")))
    return text


SAFE_IMG = re.compile(r"^[A-Za-z0-9_./-]+\.(svg|png|jpe?g|webp|gif|ico)$")
RASTER = (".png", ".jpg", ".jpeg", ".webp")
DEFAULT_LOGO, DEFAULT_FAVICON = "assets/logo.svg", "assets/favicon.svg"


def safe_img(path: str) -> str:
    """Alamat gambar yang aman (relatif, tanpa naik folder, berekstensi gambar), atau kosong."""
    p = str(path or "").strip().lstrip("/")
    return p if p and SAFE_IMG.match(p) and ".." not in p else ""


MIME = {".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
         ".webp": "image/webp", ".gif": "image/gif", ".ico": "image/x-icon"}


def mime(path: str) -> str:
    return MIME.get(os.path.splitext(path.lower())[1], "image/png")


def brand_images(v: dict) -> tuple[str, str, str]:
    """(logo, favicon, ikon aplikasi) dari satu logo perusahaan.
    Logo yang diunggah dipakai di header, footer, dan 404. Favicon dan ikon aplikasi memakai kolom masing-masing bila diisi;
    bila kosong dan logo bawaan sudah diganti, keduanya IKUT logo itu. Logo bawaan template tidak diteruskan ke ikon
    (ikon bawaan memang dirancang khusus). Hasil kosong = pakai berkas bawaan di halaman."""
    logo = safe_img(v.get("logoFile", ""))
    logo_custom = bool(logo) and logo != DEFAULT_LOGO
    fav = safe_img(v.get("faviconFile", ""))
    if (not fav or fav == DEFAULT_FAVICON) and logo_custom:
        fav = logo
    app_icon = safe_img(v.get("appIconFile", ""))
    if app_icon and not app_icon.lower().endswith(RASTER):
        app_icon = ""  # ikon aplikasi harus gambar raster
    if not app_icon and logo_custom and logo.lower().endswith(RASTER):
        app_icon = logo
    return logo, fav, app_icon

def site_url(v: dict) -> str:
    site = str(v.get("website", "")) or "/"
    return site if site.endswith("/") else site + "/"
