-- Skema database website (PostgreSQL). Jalankan sebagai website_user di database "website".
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
CREATE TABLE IF NOT EXISTS site_settings (
  key        VARCHAR(120) PRIMARY KEY,
  value      JSONB NOT NULL,
  updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(60) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMP DEFAULT now()
);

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
CREATE TABLE IF NOT EXISTS password_resets (
  id         SERIAL PRIMARY KEY,
  username   VARCHAR(60) NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  used_at    TIMESTAMP,
  created_at TIMESTAMP DEFAULT now()
);
