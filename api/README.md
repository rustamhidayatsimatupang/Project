# Server website: admin, API formulir, dan penyaji website

Satu server FastAPI (dalam Docker) yang:

- menyajikan **website** (folder induk, hanya-baca),
- menyajikan **halaman admin** di `/admin`,
- menerima pesan formulir kontak (`POST /api/contact`) ke tabel `contact_messages`,
- menyimpan isi yang diubah admin di tabel `site_settings` dan menambahkannya ke `js/variabel.js`, `css/style.css`, `index.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, dan `404.html` saat dikirim ke pengunjung. Berkas aslinya tidak diubah.

Panduan lengkap untuk pengguna: [`../docs/Manual-Operasional.pdf`](../docs/Manual-Operasional.pdf).

## Pasang

```
git clone https://github.com/rustamhidayatsimatupang/Project.git     # atau: git pull
cd Project/api
cp .env.example .env && chmod 600 .env && nano .env                  # DATABASE_URL, ALLOWED_ORIGINS, SESSION_SECRET
mkdir -p ../assets/img && chown 10001:10001 ../assets/img            # folder unggahan gambar
docker compose up -d --build
```

Database harus sudah punya tabel dari [`../db/schema.sql`](../db/schema.sql).

Tes: `curl http://ALAMAT_SERVER:8000/api/health` harus menjawab `{"success":true}`.

## Akun admin pertama

Buka `http://ALAMAT_SERVER:8000/admin`. Selama belum ada akun, yang tampil adalah formulir **Buat akun admin** (kata sandi minimal 8 karakter, diketik sendiri di browser). Setelah akun pertama ada, formulir itu ditolak server selamanya. **Buat akun sebelum alamat dibuka untuk umum.**

Menambah admin atau mengatur ulang kata sandi lewat terminal:

```
docker compose exec website-api python create_admin.py NAMA_PENGGUNA
```

## Jalan otomatis saat server hidup

`docker-compose.yml` memakai `restart: unless-stopped`, jadi server hidup lagi sendiri setelah server dinyalakan ulang. Tidak perlu systemd.

## Perbarui setelah ada perubahan kode

```
cd Project && git pull && cd api && docker compose up -d --build
```

Isi yang diubah admin ada di database, jadi tidak tertimpa.

## Keamanan yang sudah diterapkan

Berjalan sebagai pengguna biasa (bukan root), folder website hanya-baca (hanya `assets/img` yang bisa ditulis), semua hak istimewa Linux dilepas, kata sandi admin di-hash dengan scrypt, sesi lewat cookie `HttpOnly` + `SameSite=strict`, pembatasan percobaan login dan kiriman formulir, folder internal (`api`, `db`, `docs`, `.env`, `.py`, `.sql`) tidak bisa diunduh lewat web.

Server ini memakai **HTTP biasa**. Untuk umum, pasang HTTPS di depannya (Caddy, Nginx, atau Cloudflare).

## Sambungkan formulir website

Di `js/variabel.js`: `formEndpoint: "http://ALAMAT_SERVER:8000/api/contact"`. Bila website disajikan oleh server ini juga, alamat relatif `/api/contact` seharusnya cukup (belum diuji di browser).
