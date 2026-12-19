"""Email: pengiriman lewat SMTP, pemeriksaan alamat, dan penjelasan galat yang bisa ditindaklanjuti."""
import re

from ..core.config import EMAIL_RE, PUBLIC_URL, SMTP_FROM, SMTP_HOST, SMTP_PASSWORD, SMTP_PORT, SMTP_SECURITY, SMTP_USER
from ..core.security import audit


def clean_email(value: str) -> str | None:
    """Alamat email yang rapi, atau '' bila kosong, atau None bila tidak sah. Menolak baris baru (penyisipan header email)."""
    v = (value or "").strip()
    if not v:
        return ""
    if len(v) > 200 or any(c in v for c in "\r\n\t ,;<>\"'") or not EMAIL_RE.match(v):
        return None
    return v


def mask_email(addr: str) -> str:
    """rustam@gmail.com -> r*****@gmail.com. Halaman reset terbuka untuk umum, jadi alamat tidak ditampilkan utuh."""
    name, _, dom = (addr or "").partition("@")
    return (name[:1] + "*" * max(3, min(len(name) - 1, 8)) + "@" + dom) if name and dom else "email terdaftar"


def email_reset_enabled() -> bool:
    return bool(SMTP_HOST and SMTP_FROM and re.match(r"^https?://[^\s/]+", PUBLIC_URL))


def _smtp_problem(e: Exception) -> str:
    """Terjemahkan galat SMTP menjadi penjelasan yang bisa ditindaklanjuti. Tidak memuat sandi, alamat, atau isi surat."""
    import smtplib
    import socket
    import ssl
    if isinstance(e, smtplib.SMTPAuthenticationError):
        return "Login SMTP ditolak: akun atau sandi SMTP salah. Untuk Gmail pakai 'sandi aplikasi' (App Password), bukan sandi biasa."
    if isinstance(e, smtplib.SMTPNotSupportedError):
        return "Server SMTP tidak mendukung pengamanan atau login yang dipilih. Periksa SMTP_SECURITY dan SMTP_PORT (587 = starttls, 465 = ssl)."
    detail = (str(getattr(e, "smtp_error", b"") or b"") + str(e)).lower()
    if getattr(e, "smtp_code", None) in (530, 535, 538) or "authentication required" in detail or ("auth" in detail and "required" in detail):
        return "Server SMTP mewajibkan login, tetapi SMTP_USER dan SMTP_PASSWORD belum diisi atau tidak diterima."
    if isinstance(e, smtplib.SMTPSenderRefused):
        return "Alamat pengirim (SMTP_FROM) ditolak server. Pakai alamat milik akun SMTP atau domain yang diizinkan."
    if isinstance(e, smtplib.SMTPRecipientsRefused):
        return "Alamat tujuan ditolak oleh server SMTP."
    if isinstance(e, smtplib.SMTPServerDisconnected):
        return "Server SMTP memutus sambungan. Periksa SMTP_SECURITY dan SMTP_PORT (587 = starttls, 465 = ssl)."
    if isinstance(e, smtplib.SMTPException):
        return f"Server SMTP menolak pengiriman (kode {getattr(e, 'smtp_code', '?')})."
    if isinstance(e, ssl.SSLError):
        return "Sambungan aman ke server SMTP gagal (sertifikat atau jenis pengamanan tidak cocok). Periksa SMTP_SECURITY dan SMTP_PORT."
    if isinstance(e, (socket.timeout, TimeoutError)):
        return "Server SMTP tidak menjawab (waktu habis). Periksa SMTP_HOST, SMTP_PORT, dan firewall."
    if isinstance(e, socket.gaierror):
        return "Nama server SMTP (SMTP_HOST) tidak ditemukan. Periksa penulisannya dan koneksi internet server."
    if isinstance(e, OSError):
        return "Tidak bisa tersambung ke server SMTP. Periksa SMTP_HOST, SMTP_PORT, dan firewall."
    return f"Galat tak dikenal saat mengirim email ({type(e).__name__})."


def send_mail(to: str, subject: str, text: str) -> str | None:
    """Kirim email lewat SMTP. Mengembalikan None bila berhasil, atau penjelasan singkat bila gagal.
    Dipakai juga sebagai tugas latar belakang; kegagalan dicatat di log dan audit tanpa memuat alamat, sandi, atau isi surat."""
    import smtplib
    import ssl
    from email.message import EmailMessage
    from email.utils import formatdate, make_msgid, parseaddr
    try:
        msg = EmailMessage()
        msg["From"], msg["To"], msg["Subject"] = SMTP_FROM, to, subject
        msg["Date"] = formatdate(localtime=True)
        domain = parseaddr(SMTP_FROM)[1].rpartition("@")[2] or None
        msg["Message-ID"] = make_msgid(domain=domain)
        msg.set_content(text)
        ctx = ssl.create_default_context()
        if SMTP_SECURITY == "ssl":
            s = smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT, timeout=15, context=ctx)
        else:
            s = smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15)
            if SMTP_SECURITY == "starttls":
                s.starttls(context=ctx)
        with s:
            if SMTP_USER:
                s.login(SMTP_USER, SMTP_PASSWORD)
            s.send_message(msg)
        return None
    except Exception as e:  # jangan pernah membocorkan galat ke pengunjung; catat alasannya untuk pengelola
        problem = _smtp_problem(e)
        print(f"[email] gagal mengirim: {problem}", flush=True)
        try:
            audit("-", "gagal-kirim-email", problem[:180])
        except Exception:
            pass
        return problem


def smtp_info() -> dict:
    """Pengaturan email yang berlaku (tanpa sandi), untuk kartu 'Email server' di admin."""
    return {"enabled": email_reset_enabled(), "host": SMTP_HOST, "port": SMTP_PORT, "security": SMTP_SECURITY, "user": SMTP_USER,
            "password_set": bool(SMTP_PASSWORD), "from": SMTP_FROM, "public_url": PUBLIC_URL,
            "local_sink": SMTP_HOST in ("127.0.0.1", "localhost", "::1")}
