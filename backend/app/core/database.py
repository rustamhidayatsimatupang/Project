"""Sambungan ke PostgreSQL."""
import psycopg2

from .config import DATABASE_URL


def db():
    """Sambungan baru. Pakai: with db() as conn, conn.cursor() as cur: ..."""
    return psycopg2.connect(DATABASE_URL)
