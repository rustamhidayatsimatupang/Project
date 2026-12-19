-- Skema database website (PostgreSQL), satu-satunya sumber struktur tabel. Aman dijalankan ulang (IF NOT EXISTS).
-- Jalankan sebagai website_user di database "website":  psql -U website_user -d website -f database/schema.sql

-- Pesan dari formulir kontak website (dibaca di menu "Pesan masuk").
CREATE TABLE IF NOT EXISTS contact_messages (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(120) NOT NULL,
  email      VARCHAR(200) NOT NULL,
  phone      VARCHAR(40),
  service    VARCHAR(80),
  message    TEXT NOT NULL,
  lang       CHAR(2),
  created_at TIMESTAMP DEFAULT now()
);

-- ---------------------------------------------------------------
-- Halaman admin: perubahan isi website disimpan sebagai pasangan kunci-nilai.
-- Hanya nilai yang DIUBAH yang disimpan; sisanya memakai bawaan js/variabel.js.
-- ---------------------------------------------------------------
-- Isi website yang diubah admin (kunci -> nilai).
CREATE TABLE IF NOT EXISTS site_settings (
  key        VARCHAR(120) PRIMARY KEY,
  value      JSONB NOT NULL,
  updated_at TIMESTAMP DEFAULT now()
);

-- Akun admin. Kata sandi hanya disimpan sebagai hash scrypt.
CREATE TABLE IF NOT EXISTS admin_users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(60) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMP DEFAULT now()
);

-- Catatan audit: siapa masuk, mengubah, atau menghapus apa.
CREATE TABLE IF NOT EXISTS admin_audit (
  id         SERIAL PRIMARY KEY,
  username   VARCHAR(60),
  action     VARCHAR(40),
  detail     TEXT,
  created_at TIMESTAMP DEFAULT now()
);

ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT FALSE;

-- ---------------------------------------------------------------
-- Reset kata sandi lewat email. Alamat email admin opsional (tanpa email = tidak bisa reset lewat email).
-- Token reset TIDAK disimpan; hanya hash-nya. Berlaku singkat dan sekali pakai.
-- ---------------------------------------------------------------
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS email VARCHAR(200);
-- Tautan reset kata sandi (sekali pakai, hanya hash token yang disimpan).
CREATE TABLE IF NOT EXISTS password_resets (
  id         SERIAL PRIMARY KEY,
  username   VARCHAR(60) NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  used_at    TIMESTAMP,
  created_at TIMESTAMP DEFAULT now()
);

-- Pengaturan keamanan admin (tidak ikut ke website publik, tidak terhapus oleh "Kembalikan ke bawaan")
CREATE TABLE IF NOT EXISTS admin_security (
    key        VARCHAR(60) PRIMARY KEY,
    value      INTEGER NOT NULL,
    updated_at TIMESTAMP DEFAULT now()
);

-- Verifikasi email admin: reset kata sandi hanya dikirim ke email yang sudah dibuktikan milik orangnya.
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS email_verified_at TIMESTAMP;
CREATE TABLE IF NOT EXISTS email_verifications (
    id         SERIAL PRIMARY KEY,
    username   VARCHAR(60) NOT NULL,
    email      VARCHAR(200) NOT NULL,
    token_hash CHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used_at    TIMESTAMP,
    created_at TIMESTAMP DEFAULT now()
);

-- Pendaftaran akun admin pertama: data ditampung di sini sampai tautan di email diklik. Akun baru dibuat saat itu.
CREATE TABLE IF NOT EXISTS pending_signups (
    id            SERIAL PRIMARY KEY,
    username      VARCHAR(60) NOT NULL,
    password_hash TEXT NOT NULL,
    email         VARCHAR(200) NOT NULL,
    token_hash    CHAR(64) NOT NULL UNIQUE,
    expires_at    TIMESTAMP NOT NULL,
    used_at       TIMESTAMP,
    created_at    TIMESTAMP DEFAULT now()
);

-- Pengaturan email yang diisi di admin: server SMTP (sandi tersimpan terenkripsi), alamat website di tautan, dan templat kata-kata email.
-- Bila kosong, server memakai nilai dari berkas .env. Tidak ikut ke website publik.
CREATE TABLE IF NOT EXISTS email_settings (
    key        VARCHAR(60) PRIMARY KEY,
    value      TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT now()
);
