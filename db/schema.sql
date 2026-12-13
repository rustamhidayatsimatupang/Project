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
