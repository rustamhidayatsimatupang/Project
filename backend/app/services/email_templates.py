"""Templat kata-kata email (konfirmasi pendaftaran, reset kata sandi, verifikasi email) yang bisa diubah di admin.

Penanda yang boleh dipakai di judul dan isi (ditulis dengan kurung kurawal):
  {nama}    nama pengguna penerima         {tautan}  tautan sekali pakai (WAJIB ada di isi)
  {berlaku} lama tautan berlaku            {website} alamat website
Penggantian memakai pencocokan sederhana (bukan format Python), jadi teks bebas tidak bisa menjalankan apa pun.
"""
import re

from . import email_settings

PLACEHOLDERS = {"nama": "nama pengguna penerima", "tautan": "tautan sekali pakai", "berlaku": "lama tautan berlaku (mis. 30 menit)", "website": "alamat website"}
SUBJECT_MAX, BODY_MAX = 150, 5000

DEFAULTS = {
    "signup": {
        "label": "Konfirmasi pendaftaran akun admin",
        "subject": "Konfirmasi pendaftaran akun admin",
        "body": ("Halo {nama},\n\nAda pendaftaran akun admin pertama untuk website Anda memakai alamat email ini.\n\n"
                 "Buka tautan berikut untuk mengonfirmasi dan membuat akun (berlaku {berlaku}, hanya bisa dipakai sekali):\n{tautan}\n\n"
                 "Akun belum dibuat sebelum tautan ini dibuka. Jika Anda tidak mendaftar, abaikan email ini.\n"),
    },
    "reset": {
        "label": "Atur ulang kata sandi",
        "subject": "Atur ulang kata sandi admin",
        "body": ("Halo {nama},\n\nKami menerima permintaan untuk mengatur ulang kata sandi admin website.\n\n"
                 "Buka tautan berikut (berlaku {berlaku}, hanya bisa dipakai sekali):\n{tautan}\n\n"
                 "Jika Anda tidak meminta ini, abaikan email ini. Kata sandi Anda tidak berubah.\n"),
    },
    "verify": {
        "label": "Verifikasi alamat email",
        "subject": "Verifikasi email admin website",
        "body": ("Halo {nama},\n\nAlamat email ini didaftarkan untuk akun admin website. Buka tautan berikut untuk membuktikan bahwa email ini milik Anda "
                 "(berlaku {berlaku}, hanya bisa dipakai sekali):\n{tautan}\n\n"
                 "Tanpa verifikasi, email ini tidak bisa dipakai untuk mengatur ulang kata sandi.\nJika Anda tidak merasa mendaftar, abaikan email ini.\n"),
    },
}


def _key(kind: str, part: str) -> str:
    return f"tpl_{kind}_{part}"


def fill(text: str, values: dict) -> str:
    """Ganti {nama}, {tautan}, dan seterusnya. Penanda yang tidak dikenal dibiarkan apa adanya."""
    return re.sub(r"\{(\w+)\}", lambda m: str(values.get(m.group(1), m.group(0))), text)


def compose(kind: str, nama: str, tautan: str, berlaku: str, rows: dict | None = None) -> tuple[str, str]:
    """(judul, isi) email jenis `kind`, memakai templat buatan admin bila ada, kalau tidak templat bawaan."""
    rows = email_settings.load_rows() if rows is None else rows
    subject = rows.get(_key(kind, "subject")) or DEFAULTS[kind]["subject"]
    body = rows.get(_key(kind, "body")) or DEFAULTS[kind]["body"]
    values = {"nama": nama, "tautan": tautan, "berlaku": berlaku, "website": email_settings.email_config(rows)["public_url"]}
    return fill(subject, values).replace("\r", " ").replace("\n", " ").strip(), fill(body, values)


def template_problem(subject: str, body: str) -> str | None:
    """Alasan templat ditolak, atau None bila sah."""
    if not subject.strip() or not body.strip():
        return "Judul dan isi email tidak boleh kosong. Gunakan tombol Kembalikan ke bawaan bila ingin memakai teks awal."
    if len(subject) > SUBJECT_MAX or "\n" in subject or "\r" in subject:
        return f"Judul email maksimal {SUBJECT_MAX} karakter dan harus satu baris."
    if len(body) > BODY_MAX:
        return f"Isi email maksimal {BODY_MAX} karakter."
    for part, text in (("judul", subject), ("isi", body)):
        unknown = sorted(set(re.findall(r"\{(\w+)\}", text)) - set(PLACEHOLDERS))
        if unknown:
            return f"Penanda {{{unknown[0]}}} di {part} tidak dikenal. Yang boleh: " + ", ".join("{" + p + "}" for p in PLACEHOLDERS) + "."
    if "{tautan}" not in body:
        return "Isi email wajib memuat {tautan}. Tanpa itu penerima tidak bisa membuka tautannya."
    return None


def templates_view(rows: dict) -> dict:
    """Templat yang berlaku untuk ditampilkan di admin, berikut bawaannya."""
    out = {}
    for kind, d in DEFAULTS.items():
        s, b = rows.get(_key(kind, "subject")), rows.get(_key(kind, "body"))
        out[kind] = {"label": d["label"], "subject": s or d["subject"], "body": b or d["body"],
                     "default_subject": d["subject"], "default_body": d["body"], "custom": bool(s and b)}
    return out
