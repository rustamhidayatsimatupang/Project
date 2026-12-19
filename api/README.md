# Server website: admin, API formulir, dan penyaji website

Satu server FastAPI (dalam Docker) yang:

- menyajikan **website** (folder induk, hanya-baca),
- menyajikan **halaman admin** di `/admin`,
- menerima pesan formulir kontak (`POST /api/contact`) ke tabel `contact_messages`,
- menyimpan isi yang diubah admin di tabel `site_settings` dan menambahkannya ke `js/variabel.js`, `css/style.css`, `index.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, dan `404.html` saat dikirim ke pengunjung. Berkas aslinya tidak diubah.

Panduan lengkap: **memasang** di [`../docs/Manual-Instalasi.pdf`](../docs/Manual-Instalasi.pdf) (prasyarat, database, HTTPS, keamanan, cadangan, serah terima), **memakai admin** di [`../docs/Manual-Operasional.pdf`](../docs/Manual-Operasional.pdf). Bagian di bawah hanya ringkasan.

## Pasang

```
git clone https://github.com/rustamhidayatsimatupang/Project.git     # atau: git pull
cd Project/api
cp .env.example .env && chmod 600 .env && nano .env                  # DATABASE_URL, ALLOWED_ORIGINS, SESSION_SECRET, SETUP_KEY, TRUST_PROXY
mkdir -p ../assets/img && chown 10001:10001 ../assets/img            # folder unggahan gambar
docker compose up -d --build
```

Database harus sudah punya tabel dari [`../db/schema.sql`](../db/schema.sql).

Tes: `curl http://ALAMAT_SERVER:8000/api/health` harus menjawab `{"success":true}`.

## Akun admin pertama

Buka `http://ALAMAT_SERVER:8000/admin`. Selama belum ada akun, yang tampil adalah formulir **Buat akun admin** (email wajib dan diketik dua kali; akun baru dibuat setelah tautan konfirmasi di email dibuka, jadi SMTP harus sudah terisi; kata sandi minimal 8 karakter, diketik sendiri di browser). Setelah akun pertama ada, formulir itu ditolak server selamanya.

- **Buat akun sebelum alamat dibuka untuk umum.**
- Isi `SETUP_KEY` di `.env` agar formulir meminta **kode pemasangan**, sehingga orang asing tidak bisa mendahului Anda.
- Admin lain ditambah dari menu **Akun → Kelola admin**.

**Lupa kata sandi:** ada dua cara, keduanya muncul sebagai **Lupa kata sandi?** di halaman masuk.

1. **Lewat email.** Isi `PUBLIC_URL` dan `SMTP_*` di `.env` (lihat tabel), lalu setiap email admin wajib dan harus diverifikasi lewat tautan (akun baru dan email yang diubah otomatis dikirimi). Reset hanya dikirim ke email yang sudah terverifikasi. Admin memasukkan nama pengguna atau email, menerima tautan sekali pakai yang berlaku 30 menit, lalu membuat sandi baru. Hanya hash token yang disimpan. Balasan selalu sama untuk akun yang ada maupun tidak.
2. **Lewat kode pemulihan** (cadangan): isi `RECOVERY_KEY` di `.env` (minimal 12 karakter, `openssl rand -hex 12`). Isi nama pengguna, kode, dan sandi baru. Dibatasi 5 percobaan per 15 menit. Kosong = cara ini mati.

Mengatur ulang atau mengganti sandi mengakhiri semua sesi lama akun itu. Pengiriman email memakai SMTP milik pelanggan; server ini tidak menjalankan server email sendiri. Cek di **Akun → Email server** (ringkasan tanpa sandi dan tombol **Kirim email uji**); bila SMTP salah isi, pesannya menyebut penyebabnya, dan pendaftaran akun menolak daripada berpura-pura terkirim. Gmail: pakai _sandi aplikasi_ (Verifikasi 2 Langkah), bukan sandi biasa. Untuk uji, Mailpit (`docker run -d -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit`) menangkap semua email dan menampilkannya di `http://127.0.0.1:8025` tanpa mengirim keluar.

**Logo:** unggah satu logo perusahaan di menu Identitas; logo itu dipakai di header, footer, halaman 404, ikon tab website dan tab admin, serta ikon aplikasi (ikon tab dan ikon aplikasi bisa diisi terpisah bila perlu).

Bila kode pemulihan tidak ada, atur ulang lewat terminal:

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

## Pengaturan di `.env`

| Isian | Fungsi |
|---|---|
| `DATABASE_URL` | Alamat database (pengguna, kata sandi, nama database) |
| `ALLOWED_ORIGINS` | Alamat website yang boleh mengirim formulir |
| `SESSION_SECRET` | Rahasia penanda sesi admin. Teks acak panjang, jangan diubah-ubah |
| `SETUP_KEY` | (Dianjurkan) kode yang diminta saat membuat akun admin pertama |
| Batas reset | Di admin: **Akun → Batas permintaan reset kata sandi** (1 sampai 20 per 15 menit, bawaan 5), tidak lewat `.env` |
| `RECOVERY_KEY` | (Dianjurkan) kode untuk "Lupa kata sandi?" di halaman masuk. Kosong atau kurang dari 12 karakter = fitur mati |
| `PUBLIC_URL` | Alamat website untuk tautan di email reset, tanpa `/` di akhir (tidak diambil dari permintaan agar tidak bisa dipalsukan) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURITY` | Server email pengirim (`starttls` port 587, `ssl` port 465, `none` hanya untuk uji lokal). Kosong = tidak mengirim email |
| `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Akun, kata sandi, dan alamat pengirim. Diketik sendiri di `.env`, jangan ke Git |
| `TRUST_PROXY` | Isi `1` bila di belakang Caddy/Nginx/Cloudflare agar IP asli pengunjung yang dihitung |
| `RATE_LIMIT_PER_MIN`, `SESSION_HOURS` | Batas kiriman formulir per menit (5) dan lama sesi admin (8 jam) |

## Keamanan yang sudah diterapkan

- Berjalan sebagai pengguna biasa (bukan root), folder website hanya-baca (hanya `assets/img` yang bisa ditulis), semua hak istimewa Linux dilepas.
- Kata sandi admin di-hash dengan scrypt. Sesi lewat cookie `HttpOnly` + `SameSite=strict` (+ `Secure` dan HSTS di belakang HTTPS). Akun yang dihapus langsung kehilangan sesinya.
- Pembatasan percobaan login (8 per 5 menit) dan kiriman formulir (5 per menit) per alamat IP.
- Alamat berbahaya (`javascript:`, peta selain Google, jalur berkas naik folder) ditolak saat simpan dan impor. Teks dari admin di-escape saat ditampilkan, diuji tidak bisa menjalankan skrip.
- Folder internal (`api`, `db`, `docs`, `.env`, `.py`, `.sql`) tidak bisa diunduh lewat web.

Server ini memakai **HTTP biasa**. Untuk umum, pasang HTTPS di depannya (Caddy, Nginx, atau Cloudflare). Panduannya ada di Manual Instalasi bagian 8.

## Sambungkan formulir website

Bawaan `formEndpoint` adalah `/api/contact`, yaitu server website ini sendiri. Sudah diuji dengan mengetik dan mengklik di browser: pesan masuk ke menu **Pesan masuk**. Ubah di admin (menu **Teks halaman → Tujuan formulir**) bila memakai Web3Forms atau Formspree.
