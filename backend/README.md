# Backend: admin, API formulir, dan penyaji website

Satu server FastAPI (dalam Docker) yang:

- menyajikan **website** dari folder [`../frontend`](../frontend) (hanya-baca),
- menyajikan **panel admin** dari folder [`../admin`](../admin) di alamat `/admin`,
- menerima pesan formulir kontak (`POST /api/contact`) ke tabel `contact_messages`,
- menyimpan isi yang diubah admin di tabel `site_settings` dan menambahkannya ke `js/variabel.js`, `css/style.css`, `index.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, dan `404.html` saat dikirim ke pengunjung. Berkas aslinya tidak diubah.

Panduan lengkap: **memasang** di [`../docs/Manual-Instalasi.pdf`](../docs/Manual-Instalasi.pdf), **memakai admin** di [`../docs/Manual-Operasional.pdf`](../docs/Manual-Operasional.pdf). Bagian di bawah adalah ringkasan untuk pengembang.

## Peta kode

Setiap fitur punya berkas sendiri, jadi dua orang bisa mengubah dua fitur berbeda tanpa bentrok di Git.

```
backend/
├── main.py                      Pintu masuk: merakit aplikasi dari modul di bawah (tidak berisi logika fitur)
├── create_admin.py              Skrip terminal: buat atau atur ulang akun admin
├── requirements.txt             Pustaka Python
├── Dockerfile                   Dibangun dari AKAR proyek (lihat ../docker-compose.yml)
├── .env.example                 Contoh pengaturan. Salin menjadi .env (TIDAK masuk Git)
└── app/
    ├── core/                    Fondasi yang dipakai semua fitur
    │   ├── config.py            Semua pengaturan dari .env dan lokasi folder
    │   ├── database.py          Sambungan PostgreSQL
    │   └── security.py          Kata sandi, sesi login, pembatas permintaan, IP pengunjung, catatan audit
    ├── services/                Logika yang tidak terikat pada satu alamat API
    │   ├── mailer.py            Kirim email SMTP, periksa alamat, pesan galat SMTP
    │   ├── email_settings.py    Pengaturan email dari admin (sandi SMTP terenkripsi), jatuh ke .env bila kosong
    │   ├── email_templates.py   Templat kata-kata email dan penggantian {nama} {tautan} {berlaku} {website}
    │   ├── verification.py      Token verifikasi email
    │   ├── content.py           Nilai bawaan (variabel.js), perubahan admin, validasi nilai
    │   ├── branding.py          Logo, favicon, ikon aplikasi, tipe berkas
    │   ├── colors.py            Kontras dan turunan warna tema
    │   └── pages.py             Render index.html dan 404.html sesuai isian admin
    └── routers/                 Alamat API dan halaman, satu berkas per fitur
        ├── contact.py           POST /api/contact, GET /api/health
        ├── site.py              Website: variabel.js, style.css, robots, sitemap, manifest, berkas statis
        ├── admin_pages.py       Halaman /admin dan berkas pendampingnya
        ├── admin_auth.py        Masuk, keluar, ganti sandi sendiri
        ├── admin_setup.py       Pendaftaran akun admin pertama (tautan konfirmasi di email)
        ├── admin_password_reset.py  Lupa kata sandi: tautan email dan kode pemulihan
        ├── admin_users.py       Kelola akun admin
        ├── admin_email.py       Status SMTP, email uji, verifikasi email
        ├── admin_email_settings.py  Isi server SMTP dan sandi, ubah templat email (menu Akun)
        ├── admin_limits.py      Batas permintaan reset sandi
        ├── admin_content.py     Simpan isi, kembalikan ke bawaan, ekspor, impor
        ├── admin_messages.py    Pesan masuk
        └── admin_upload.py      Unggah gambar
```

**Menambah fitur API baru:** buat `app/routers/nama_fitur.py` dengan `router = APIRouter()`, lalu daftarkan di `main.py`. Rute khusus harus didaftarkan **sebelum** `site`, karena `site` memuat rute penangkap-semua `/{path}`.

## Pasang

Dari folder akar proyek (bukan dari `backend/`):

```
git clone https://github.com/rustamhidayatsimatupang/Project.git     # atau: git pull
cd Project
cp backend/.env.example backend/.env && chmod 600 backend/.env && nano backend/.env
mkdir -p frontend/assets/img && chown 10001:10001 frontend/assets/img    # folder unggahan gambar
docker compose up -d --build
```

Database harus sudah punya tabel dari [`../database/schema.sql`](../database/schema.sql).

Tes: `curl http://ALAMAT_SERVER:8000/api/health` harus menjawab `{"success":true}`.

## Akun admin pertama

Buka `http://ALAMAT_SERVER:8000/admin`. Selama belum ada akun, yang tampil adalah formulir **Buat akun admin** (email wajib dan diketik dua kali; akun baru dibuat setelah tautan konfirmasi di email dibuka, jadi SMTP harus sudah terisi; kata sandi minimal 8 karakter). Setelah akun pertama ada, formulir itu ditolak server selamanya.

- **Buat akun sebelum alamat dibuka untuk umum.**
- Isi `SETUP_KEY` di `.env` agar formulir meminta **kode pemasangan**, sehingga orang asing tidak bisa mendahului Anda.
- Admin lain ditambah dari menu **Akun → Kelola admin**.

**Lupa kata sandi:** ada dua cara, keduanya muncul sebagai **Lupa kata sandi?** di halaman masuk.

1. **Lewat email.** Isi `PUBLIC_URL` dan `SMTP_*` di `.env`. Setiap email admin wajib dan harus diverifikasi lewat tautan (akun baru dan email yang diubah otomatis dikirimi). Reset hanya dikirim ke email yang sudah terverifikasi. Admin memasukkan nama pengguna atau email, dan sistem **memeriksa akunnya lalu menjawab apa adanya**: tidak terdaftar, belum punya email, email belum diverifikasi, atau tautan terkirim ke alamat yang disamarkan. Tautan sekali pakai berlaku 30 menit. Meminta lagi dalam 60 detik **tidak** mengganti tautan yang sudah dikirim (supaya surat pertama tidak mati). Hanya hash token yang disimpan.
2. **Lewat kode pemulihan** (cadangan): isi `RECOVERY_KEY` di `.env` (minimal 12 karakter, `openssl rand -hex 12`). Dibatasi 5 percobaan per 15 menit. Kosong = cara ini mati.

Mengatur ulang atau mengganti sandi mengakhiri semua sesi lama akun itu. Pengiriman email memakai SMTP milik pelanggan; server ini tidak menjalankan server email sendiri. Cek di **Akun → Email server** (ringkasan tanpa sandi dan tombol **Kirim email uji**); bila SMTP salah isi, pesannya menyebut penyebabnya, dan pendaftaran serta reset menolak daripada berpura-pura terkirim. Gmail: pakai _sandi aplikasi_ (Verifikasi 2 Langkah), bukan sandi biasa. Untuk uji, Mailpit (`docker run -d -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit`) menangkap semua email tanpa mengirim keluar.

**Logo:** unggah satu logo perusahaan di menu Identitas; logo itu dipakai di header, footer, halaman 404, ikon tab website dan tab admin, serta ikon aplikasi.

Bila kode pemulihan tidak ada, atur ulang lewat terminal:

```
docker compose exec website-api python create_admin.py NAMA_PENGGUNA
```

## Jalan otomatis saat server hidup

`docker-compose.yml` memakai `restart: unless-stopped`, jadi server hidup lagi sendiri setelah server dinyalakan ulang. Tidak perlu systemd.

## Perbarui setelah ada perubahan kode

```
cd Project && git pull && docker compose up -d --build
```

Isi yang diubah admin ada di database, jadi tidak tertimpa.

## Pengaturan di `.env`

| Isian | Fungsi |
|---|---|
| `DATABASE_URL` | Alamat database (pengguna, kata sandi, nama database) |
| `ALLOWED_ORIGINS` | Alamat website yang boleh mengirim formulir |
| `SESSION_SECRET` | Rahasia penanda sesi admin. Teks acak panjang, jangan diubah-ubah |
| `SETUP_KEY` | (Dianjurkan) kode yang diminta saat membuat akun admin pertama |
| Batas reset | Di admin: **Akun → Batas permintaan reset kata sandi** (1 sampai 20 per 15 menit, bawaan 5), tidak lewat `.env` |
| `RECOVERY_KEY` | (Dianjurkan) kode untuk "Lupa kata sandi?" di halaman masuk. Kosong atau kurang dari 12 karakter = fitur mati |
| `PUBLIC_URL` | Alamat website untuk tautan di email, tanpa `/` di akhir (tidak diambil dari permintaan agar tidak bisa dipalsukan). Bisa juga diisi di admin (Akun, Email server); nilai di admin menang atas `.env` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURITY` | Server email pengirim (`starttls` port 587, `ssl` port 465, `none` hanya untuk uji lokal). Kosong = tidak mengirim email |
| `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Akun, kata sandi, dan alamat pengirim. Diketik sendiri di `.env`, jangan ke Git |
| `TRUST_PROXY` | Isi `1` bila di belakang Caddy/Nginx/Cloudflare agar IP asli pengunjung yang dihitung |
| `RATE_LIMIT_PER_MIN`, `SESSION_HOURS` | Batas kiriman formulir per menit (5) dan lama sesi admin (8 jam) |
| `SITE_DIR`, `ADMIN_DIR`, `UPLOAD_DIR` | (Opsional) lokasi folder website, panel admin, dan unggahan. Bawaan sudah benar |

## Keamanan yang sudah diterapkan

- Berjalan sebagai pengguna biasa (bukan root), folder website hanya-baca (hanya `frontend/assets/img` yang bisa ditulis), semua hak istimewa Linux dilepas.
- Kata sandi admin di-hash dengan scrypt. Sesi lewat cookie `HttpOnly` + `SameSite=strict` (+ `Secure` dan HSTS di belakang HTTPS). Akun yang dihapus langsung kehilangan sesinya.
- Pembatasan percobaan login (8 per 5 menit) dan kiriman formulir (5 per menit) per alamat IP.
- Alamat berbahaya (`javascript:`, peta selain Google, jalur berkas naik folder) ditolak saat simpan dan impor. Teks dari admin di-escape saat ditampilkan.
- **Hanya folder `frontend/` yang disajikan ke pengunjung.** Kode (`backend/`), database, dokumen, skrip, dan `.env` berada di luarnya sehingga tidak bisa diunduh lewat web, termasuk dengan trik `..`. Diuji otomatis di `tests/api/site-and-admin.sh`.

Server ini memakai **HTTP biasa**. Untuk umum, pasang HTTPS di depannya (Caddy, Nginx, atau Cloudflare). Panduannya ada di Manual Instalasi bagian 8.

## Sambungkan formulir website

Bawaan `formEndpoint` adalah `/api/contact`, yaitu server website ini sendiri: pesan masuk ke menu **Pesan masuk**. Ubah di admin (menu **Teks halaman → Tujuan formulir**) bila memakai Web3Forms atau Formspree.

## Email dari halaman admin

Menu **Akun** punya dua kartu: **Email server** (server SMTP, port, pengamanan, akun, sandi, pengirim, alamat website di tautan) dan **Templat email** (kata-kata email konfirmasi pendaftaran, reset kata sandi, dan verifikasi email).

- **Urutan nilai:** yang diisi di admin (tabel `email_settings`) menang. Kolom yang dikosongkan memakai nilai `SMTP_*` / `PUBLIC_URL` dari `.env`, jadi server lama tetap jalan tanpa mengisi apa pun.
- **Sandi SMTP** disimpan **terenkripsi** (Fernet, kunci turunan `SESSION_SECRET`), tidak pernah dikirim balik ke browser (API hanya menjawab statusnya), dan tidak dicatat di audit. Bila `SESSION_SECRET` diganti, sandi tersimpan tidak terbaca lagi dan harus diisi ulang.
- **Templat** memakai penanda `{nama}`, `{tautan}` (wajib), `{berlaku}`, `{website}`. Penanda lain ditolak. Penggantian memakai pencocokan sederhana, bukan format Python, jadi teks bebas tidak bisa menjalankan apa pun. Tombol **Kembalikan ke bawaan** menghapus templat buatan.
- Tabel `email_settings` dibuat otomatis bila belum ada, jadi pembaruan tidak butuh langkah database terpisah.
