"""Membuat atau mengganti kata sandi akun admin.

Pemakaian (di server, dari akar proyek):
    docker compose exec website-api python create_admin.py NAMA_PENGGUNA
Kata sandi diminta tanpa tampil di layar. Atau beri lewat variabel ADMIN_PASSWORD (untuk otomatisasi).
"""
import getpass
import os
import sys

import psycopg2
from dotenv import load_dotenv

from app.core.security import hash_password

load_dotenv()


def main():
    if len(sys.argv) < 2:
        print("Pemakaian: python create_admin.py NAMA_PENGGUNA")
        sys.exit(1)
    user = sys.argv[1].strip()
    pw = os.getenv("ADMIN_PASSWORD") or getpass.getpass("Kata sandi baru (minimal 8 karakter): ")
    if len(pw) < 8:
        print("Kata sandi minimal 8 karakter.")
        sys.exit(1)
    with psycopg2.connect(os.environ["DATABASE_URL"]) as conn, conn.cursor() as cur:
        cur.execute(
            "INSERT INTO admin_users (username, password_hash) VALUES (%s,%s) "
            "ON CONFLICT (username) DO UPDATE SET password_hash=EXCLUDED.password_hash",
            (user, hash_password(pw)),
        )
    print(f"Akun '{user}' siap dipakai.")


if __name__ == "__main__":
    main()
