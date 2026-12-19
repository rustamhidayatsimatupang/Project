"""Warna: hitung kontras dan turunan warna tema dari dua warna yang dipilih di admin."""
import colorsys
import re

def rgb(h: str):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def _hex(rgb) -> str:
    return "#" + "".join(f"{max(0, min(255, round(c * 255))):02x}" for c in rgb)


def _lum(h: str) -> float:
    def f(c):
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (f(c) for c in rgb(h))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a: str, b: str) -> float:
    la, lb = sorted((_lum(a), _lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def shift(h: str, dl: float = 0.0, ds: float = 0.0) -> str:
    hh, ll, ss = colorsys.rgb_to_hls(*rgb(h))
    return _hex(colorsys.hls_to_rgb(hh, max(0, min(1, ll + dl)), max(0, min(1, ss + ds))))


def csv(h: str) -> str:
    return ", ".join(str(round(c * 255)) for c in rgb(h))


HEX = re.compile(r"^#[0-9a-fA-F]{6}$")


def color_problem(primary: str, accent: str) -> str | None:
    """Pesan kesalahan bila pasangan warna membuat teks sulit dibaca, atau None bila aman."""
    if not (HEX.match(primary) and HEX.match(accent)):
        return "Warna harus berformat #rrggbb."
    if contrast("#ffffff", primary) < 4.5:
        return "Warna utama terlalu terang: teks putih di atasnya sulit dibaca. Pilih warna yang lebih gelap."
    if contrast(primary, accent) < 4.5:
        return "Warna utama dan aksen terlalu mirip: tulisan di tombol sulit dibaca. Buat aksen lebih terang atau warna utama lebih gelap."
    return None


def theme_css(primary: str, accent: str) -> str:
    ink = accent
    for _ in range(40):  # teks aksen di latar putih harus terbaca
        if contrast(ink, "#ffffff") >= 4.5 and contrast(ink, "#f3f6fb") >= 4.5:
            break
        ink = shift(ink, dl=-0.03)
    rows = {
        "--navy-900": shift(primary, -0.06), "--navy-850": shift(primary, -0.02), "--navy-800": primary,
        "--navy-750": shift(primary, 0.03), "--navy-700": shift(primary, 0.08), "--navy-650": shift(primary, 0.17, 0.05),
        "--navy-600": shift(primary, 0.13), "--amber-500": accent, "--amber-600": shift(accent, -0.06),
        "--amber-300": shift(accent, 0.18), "--amber-200": shift(accent, 0.36, -0.2), "--amber-100": shift(accent, 0.42, -0.1),
        "--accent-ink": ink, "--amber-900": shift(ink, -0.2), "--art-sky": shift(primary, 0.03), "--art-far": shift(primary, 0.2),
        "--art-window": shift(accent, 0.18), "--navy-800-rgb": csv(primary), "--amber-500-rgb": csv(accent), "--navy-600-rgb": csv(shift(primary, 0.13)),
    }
    return "\n/* --- warna dari halaman admin --- */\n:root {\n" + "".join(f"  {k}: {v};\n" for k, v in rows.items()) + "}\n"

