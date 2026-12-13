# API formulir kontak

FastAPI yang menerima pesan dari formulir website dan menyimpannya ke tabel `contact_messages` (PostgreSQL).

## Pasang di VM
```
cd /root && git clone https://github.com/rustamhidayatsimatupang/Project.git   # atau git pull
cd Project/api
python3 -m venv venv && ./venv/bin/pip install -r requirements.txt
cp .env.example .env && chmod 600 .env && nano .env      # isi password website_user
./venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000
firewall-cmd --permanent --add-port=8000/tcp && firewall-cmd --reload
```
Tes: `curl http://192.168.91.128:8000/api/health` harus menjawab `{"success":true}`.

## Jalan otomatis saat boot
```
cp website-api.service /etc/systemd/system/ && systemctl daemon-reload && systemctl enable --now website-api
```

## Sambungkan ke website
Di `js/variabel.js`: `formEndpoint: "http://192.168.91.128:8000/api/contact"`, lalu jalankan `tools\terapkan-variabel.ps1`.
