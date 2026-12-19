"""Sisi publik: variabel.js, style.css, robots.txt, sitemap.xml, manifest, beranda, dan berkas statis."""

import json

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, Response

from ..core.config import FRONTEND_DIR
from ..services.branding import brand_images, DEFAULT_FAVICON, fill, mime, site_url
from ..services.colors import color_problem, HEX, theme_css
from ..services.content import default_keys, load_overrides, site_values
from ..services.pages import render_404, render_index

router = APIRouter()


@router.get("/js/variabel.js")
def variabel_js():
    """variabel.js asli + perubahan dari admin. Berkas aslinya tidak diubah."""
    source = (FRONTEND_DIR / "js" / "variabel.js").read_text(encoding="utf-8")
    ov = load_overrides()
    if ov:
        source += "\n\n/* --- perubahan dari halaman admin --- */\nObject.assign(window.VARIABEL, " + json.dumps(ov, ensure_ascii=False) + ");\n"
    return Response(source, media_type="text/javascript; charset=utf-8", headers={"Cache-Control": "no-cache"})

@router.get("/css/style.css")
def style_css():
    css = (FRONTEND_DIR / "css" / "style.css").read_text(encoding="utf-8")
    ov = load_overrides()
    p, a = ov.get("colorPrimary"), ov.get("colorAccent")
    if p or a:
        defaults = default_keys()
        p, a = p or defaults.get("colorPrimary"), a or defaults.get("colorAccent")
        if not color_problem(p, a):
            css += theme_css(p, a)
    return Response(css, media_type="text/css; charset=utf-8", headers={"Cache-Control": "no-cache"})

@router.get("/robots.txt")
def robots_txt():
    v = site_values()
    lines = ["User-agent: *", "Allow: /" if v.get("allowIndexing", True) else "Disallow: /", "Disallow: /admin", "",
             f"Sitemap: {site_url(v)}sitemap.xml", ""]
    return Response("\n".join(lines), media_type="text/plain; charset=utf-8", headers={"Cache-Control": "no-cache"})


@router.get("/sitemap.xml")
def sitemap_xml():
    import html as _html
    v = site_values()
    u = _html.escape(site_url(v))
    freq = str(v.get("sitemapChangefreq", "monthly"))
    freq = freq if freq in ("always", "hourly", "daily", "weekly", "monthly", "yearly", "never") else "monthly"
    try:
        prio = f"{min(1.0, max(0.0, float(v.get('sitemapPriority', '1.0')))):.1f}"
    except (TypeError, ValueError):
        prio = "1.0"
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        f"  <url>\n    <loc>{u}</loc>\n"
        f'    <xhtml:link rel="alternate" hreflang="id" href="{u}?lang=id"/>\n'
        f'    <xhtml:link rel="alternate" hreflang="en" href="{u}?lang=en"/>\n'
        f'    <xhtml:link rel="alternate" hreflang="x-default" href="{u}"/>\n'
        f"    <changefreq>{freq}</changefreq>\n    <priority>{prio}</priority>\n  </url>\n</urlset>\n"
    )
    return Response(xml, media_type="application/xml; charset=utf-8", headers={"Cache-Control": "no-cache"})


@router.get("/site.webmanifest")
def webmanifest():
    v = site_values()
    primary = str(v.get("colorPrimary", ""))
    primary = primary if HEX.match(primary) else "#0b1f3a"
    _logo, fav, app_icon = brand_images(v)
    fav = fav or DEFAULT_FAVICON
    icons = (
        [{"src": app_icon, "sizes": "any", "type": mime(app_icon), "purpose": "any"}]
        if app_icon else
        [{"src": "assets/icon-192.png", "sizes": "192x192", "type": "image/png"},
         {"src": "assets/icon-512.png", "sizes": "512x512", "type": "image/png"}]
    )
    data = {
        "name": fill(str(v.get("name", "")), v),
        "short_name": fill(str(v.get("short", "")) or str(v.get("brand", "")), v),
        "description": fill(str(v.get("descId", "")), v),
        "lang": str(v.get("defaultLang", "id")),
        "start_url": "/", "scope": "/", "display": "browser",
        "background_color": primary, "theme_color": primary,
        "icons": icons + [{"src": fav, "sizes": "any", "type": mime(fav), "purpose": "any"}],
    }
    return Response(json.dumps(data, ensure_ascii=False, indent=2), media_type="application/manifest+json; charset=utf-8",
                    headers={"Cache-Control": "no-cache"})


@router.get("/")
@router.get("/index.html")
def home():
    return Response(render_index(), media_type="text/html; charset=utf-8", headers={"Cache-Control": "no-cache"})


@router.get("/{path:path}")
def static_site(path: str):
    top = path.split("/")[0]
    f = (FRONTEND_DIR / path).resolve()
    if top.startswith(".") or FRONTEND_DIR.resolve() not in f.parents or not f.is_file():
        if (FRONTEND_DIR / "404.html").is_file():
            return Response(render_404(), status_code=404, media_type="text/html; charset=utf-8")
        return Response("404", status_code=404)
    if f.suffix in {".md", ".ps1", ".bat", ".py", ".env", ".sql"}:
        raise HTTPException(status_code=404)
    return FileResponse(f, headers={"Cache-Control": "no-cache"})
