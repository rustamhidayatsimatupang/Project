# Pengujian

Semua uji berjalan terhadap **server uji terpisah** (database, Mailpit, dan API sendiri), tidak pernah terhadap server produksi. Uji membuat akun dan data, jadi jangan pernah diarahkan ke server yang dipakai pelanggan.

```
tests/
├── api/
│   ├── site-and-admin.sh      Website publik, berkas admin, keamanan folder (kode dan .env tidak bisa diunduh), semua rute API wajib login, formulir kontak, header keamanan
│   ├── email-settings.sh      Pengaturan email di admin: validasi, sandi terenkripsi (tidak bocor), templat dipakai di email nyata, kembalikan ke bawaan
│   └── reset-password.sh      Lupa kata sandi: pesan jelas, tautan tidak mati saat tombol ditekan ulang, SMTP rusak, masa berlaku 30 menit, pembatas
└── browser/
    ├── admin-ui.js            Panel admin di Chrome: masuk, mata sandi, lupa sandi, 13 menu, simpan isian, pindah menu dengan dialog simpan/buang/batal, warna bebas, kartu Akun (Email server dan Templat email), keluar
    ├── proxy.py               Penyisip skrip uji ke halaman /admin (hanya untuk server uji)
    └── run.sh                 Menyiapkan akun uji dan proxy (siapkan | bersih)
```

## Menyiapkan server uji

Perlu Docker. Tiga kontainer dalam satu jaringan:

```
docker network create ujinet
docker run -d --name uji-pg --network ujinet -e POSTGRES_PASSWORD=ujisandi -e POSTGRES_DB=website postgres:13
docker run -d --name uji-mp --network ujinet -p 127.0.0.1:8026:8025 axllent/mailpit
docker exec -i uji-pg psql -U postgres -d website < database/schema.sql
docker build -f backend/Dockerfile -t uji-api .
docker run -d --name uji-api --network ujinet -p 127.0.0.1:8330:8000 -v "$PWD/frontend:/srv/frontend:ro" \
  -e DATABASE_URL=postgresql://postgres:ujisandi@uji-pg:5432/website -e SESSION_SECRET=rahasia-uji-panjang-sekali-0123456789 \
  -e PUBLIC_URL=http://127.0.0.1:8330 -e SMTP_HOST=uji-mp -e SMTP_PORT=1025 -e SMTP_SECURITY=none \
  -e SMTP_FROM="RHTAM <no-reply@contoh.test>" uji-api
```

## Menjalankan

```
bash tests/api/site-and-admin.sh      # harus berakhir "HASIL: N lulus, 0 gagal"
bash tests/api/reset-password.sh      # harus berakhir "HASIL: N lulus, 0 gagal"
bash tests/api/email-settings.sh      # butuh Mailpit uji; variabel MPHOST = nama Mailpit di jaringan uji
bash tests/browser/run.sh siapkan     # lalu buka Chrome ke alamat proxy (port 8340); hasil ada di <pre id="hasil">
bash tests/browser/run.sh bersih
```

Hapus ketiga kontainer dan jaringan uji setelah selesai (`docker rm -f uji-api uji-mp uji-pg proxy; docker network rm ujinet`). Sebelum menggabungkan perubahan, jalankan juga pemeriksaan kode:

```
python -m pyflakes backend            # galat nama dan impor Python
npx eslint admin/js                   # galat nama dan impor JavaScript (aturan no-undef)
```

## Kebiasaan

- Setiap perbaikan galat sebaiknya ditambah satu uji yang gagal sebelum perbaikan dan lulus sesudahnya.
- Uji yang memeriksa perilaku (bukan sekadar "halaman terbuka"): periksa isi jawaban, kode status, dan keadaan di database.
