"""Halaman yang dirender server: index.html dan 404.html sesuai isian admin (dibaca tanpa JavaScript oleh Google dan WhatsApp)."""
import html as _html
import re

from .branding import brand_images, fill, mime
from .colors import HEX, color_problem, csv, shift
from ..core.config import FRONTEND_DIR
from .content import default_keys, load_overrides, site_values


def render_index() -> str:
    """index.html dengan judul, deskripsi, pratinjau tautan, logo, dan favicon sesuai isian admin.

    Bagian ini dibaca tanpa JavaScript oleh Google dan WhatsApp, jadi harus ditulis server-side.
    """
    v = {**default_keys(), **load_overrides()}
    page = (FRONTEND_DIR / "index.html").read_text(encoding="utf-8")
    esc = lambda s: _html.escape(str(s), quote=True)  # noqa: E731
    name = fill(str(v.get("name", "")), v)
    title = f"{name} — {fill(str(v.get('sloganId', '')), v)} {fill(str(v.get('sloganAccentId', '')), v)}".strip()
    desc = fill(str(v.get("descId", "")), v)
    site = str(v.get("website", "")) or "/"
    if not site.endswith("/"):
        site += "/"
    og_image = str(v.get("ogImage", "assets/og-image.png"))
    og_url = og_image if og_image.startswith("http") else site + og_image.lstrip("/")
    subs = [
        (r"<title>.*?</title>", f"<title>{esc(title)}</title>"),
        (r'(<meta name="description" content=")[^"]*(")', lambda m: m.group(1) + esc(desc) + m.group(2)),
        (r'(<meta property="og:title" content=")[^"]*(")', lambda m: m.group(1) + esc(title) + m.group(2)),
        (r'(<meta property="og:description" content=")[^"]*(")', lambda m: m.group(1) + esc(desc) + m.group(2)),
        (r'(<meta property="og:site_name" content=")[^"]*(")', lambda m: m.group(1) + esc(name) + m.group(2)),
        (r'(<meta property="og:url" content=")[^"]*(")', lambda m: m.group(1) + esc(site) + m.group(2)),
        (r'(<meta property="og:image" content=")[^"]*(")', lambda m: m.group(1) + esc(og_url) + m.group(2)),
        (r'(<link rel="canonical" href=")[^"]*(")', lambda m: m.group(1) + esc(site) + m.group(2)),
        (r'(<link rel="alternate" hreflang="id" href=")[^"]*(")', lambda m: m.group(1) + esc(site + "?lang=id") + m.group(2)),
        (r'(<link rel="alternate" hreflang="en" href=")[^"]*(")', lambda m: m.group(1) + esc(site + "?lang=en") + m.group(2)),
        (r'(<link rel="alternate" hreflang="x-default" href=")[^"]*(")', lambda m: m.group(1) + esc(site) + m.group(2)),
        (r'(<meta name="robots" content=")[^"]*(")', lambda m: m.group(1) + ("index, follow" if v.get("allowIndexing", True) else "noindex, nofollow") + m.group(2)),
    ]
    primary = str(v.get("colorPrimary", ""))
    if HEX.match(primary):
        subs.append((r'(<meta name="theme-color" content=")[^"]*(")', lambda m: m.group(1) + primary + m.group(2)))
    for pattern, repl in subs:
        page = re.sub(pattern, repl, page, count=1, flags=re.S)
    logo, fav, app_icon = brand_images(v)
    if logo:
        page = page.replace('src="assets/logo.svg"', f'src="{esc(logo)}"')
    if fav:
        page = re.sub(r'(<link rel="icon" href=")[^"]*(")', lambda m: m.group(1) + esc(fav) + m.group(2), page, count=1)
        page = re.sub(r'(<link rel="icon" href="[^"]*" type=")[^"]*(")', lambda m: m.group(1) + mime(fav) + m.group(2), page, count=1)
    if app_icon:
        page = re.sub(r'(<link rel="apple-touch-icon" href=")[^"]*(")', lambda m: m.group(1) + esc(app_icon) + m.group(2), page, count=1)
    return page




def render_404() -> str:
    """404.html dengan nama perusahaan, warna, logo, dan favicon sesuai isian admin."""
    v = site_values()
    page = (FRONTEND_DIR / "404.html").read_text(encoding="utf-8")
    name = fill(str(v.get("name", "")), v)
    old = "PT Rustam Hidayat Simatupang"
    # judul (HTML) dan teks di dalam skrip (JavaScript) perlu cara pengamanan yang berbeda
    page = re.sub(r"<title>.*?</title>", lambda m: m.group(0).replace(old, _html.escape(name)), page, count=1, flags=re.S)
    js_name = name.replace("\\", "\\\\").replace("'", "\\'").replace("<", "\\u003c").replace("\n", " ")
    page = page.replace(old, js_name)
    primary, accent = str(v.get("colorPrimary", "")), str(v.get("colorAccent", ""))
    if HEX.match(primary):
        page = re.sub(r'(<meta name="theme-color" content=")[^"]*(")', lambda m: m.group(1) + primary + m.group(2), page, count=1)
    if HEX.match(primary) and HEX.match(accent) and not color_problem(primary, accent):
        extra = "      --navy-800: %s; --navy-750: %s; --amber-500: %s; --amber-600: %s; --amber-300: %s; --amber-500-rgb: %s;\n      " % (
            primary, shift(primary, 0.03), accent, shift(accent, -0.06), shift(accent, 0.18), csv(accent))
        page = page.replace("/*MEREK-SELESAI*/", extra + "/*MEREK-SELESAI*/", 1)
    logo, fav, _app = brand_images(v)
    if logo:
        page = page.replace('src="/assets/logo.svg"', 'src="/' + _html.escape(logo) + '"')
    if fav:
        page = re.sub(r'(<link rel="icon" href=")[^"]*(")', lambda m: m.group(1) + "/" + _html.escape(fav) + m.group(2), page, count=1)
        page = re.sub(r'(<link rel="icon" href="[^"]*" type=")[^"]*(")', lambda m: m.group(1) + mime(fav) + m.group(2), page, count=1)
    return page

