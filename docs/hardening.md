# Mengamankan Postgres Airflow di VM

> Catatan: dokumen ini khusus server rujukan (Airflow + Postgres bersama). Untuk memasang website di server **pelanggan**, ikuti `docs/Manual-Instalasi.pdf` (bagian 9, Mengamankan server). Alamat IP dan nama di bawah adalah milik server rujukan.

Jalankan di terminal VM (VS Code Remote-SSH), di folder tempat `docker-compose.yaml` Airflow berada (mis. `/root/learn`).
Urutannya penting. Buat cadangan dulu.

## 1. Cadangan
```
docker compose exec -T postgres pg_dumpall -U airflow > ~/backup-$(date +%F).sql
```

## 2. Ikat port Postgres hanya ke localhost
Di `docker-compose.yaml`, service `postgres`, ubah:
```
    ports:
      - "5432:5432"
```
menjadi
```
    ports:
      - "127.0.0.1:5432:5432"
```
Lalu `docker compose up -d postgres`. JANGAN pakai `down -v` (menghapus data).
Dari Windows (DBeaver), sambung lewat SSH tunnel: tab **SSH** di DBeaver, host 192.168.91.128, user root, lalu host database `127.0.0.1`.

## 3. Ganti password user airflow
Buat password kuat: `openssl rand -base64 24 | tr -d '/+='`
```
docker compose exec postgres psql -U airflow -d airflow -c "ALTER USER airflow PASSWORD 'PASSWORD_BARU';"
```
Lalu ganti `airflow:airflow@postgres` menjadi `airflow:PASSWORD_BARU@postgres` di dua baris `SQL_ALCHEMY_CONN` dan `RESULT_BACKEND`,
ubah `POSTGRES_PASSWORD`, dan ubah `password:` di `dags/dbt-project/profiles.yml`.
Simpan password di file `.env` (bukan di compose yang masuk Git), lalu `docker compose up -d`.

## 4. Firewall VM
Port 5432 tidak perlu dibuka. Cek:
```
firewall-cmd --list-ports
```
Buka hanya 22 (SSH) dan 8000 (API).

## 5. SSH
Setelah kunci terpasang, nonaktifkan login password dan login root dengan password di `/etc/ssh/sshd_config`:
```
PasswordAuthentication no
PermitRootLogin prohibit-password
```
Lalu `systemctl reload sshd`. Pastikan login dengan kunci sudah berhasil SEBELUM langkah ini.

## 6. Cek hasil
Dari Windows, ini harus GAGAL (tertutup): `Test-NetConnection 192.168.91.128 -Port 5432`
