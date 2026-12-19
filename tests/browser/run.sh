#!/bin/bash
# Menjalankan uji panel admin di Chrome tanpa layar terhadap server UJI. Dijalankan DI MESIN YANG MENJALANKAN DOCKER UJI
# untuk menyiapkan akun dan proxy, lalu Chrome dipanggil dari laptop lewat tunnel. Lihat tests/README.md.
# Pemakaian (di VM uji):  bash run.sh siapkan   -> membuat akun uji + proxy penyisip skrip
#                         bash run.sh bersih    -> menghapus proxy
set -e
B=${B:-http://127.0.0.1:8330}; M=${M:-http://127.0.0.1:8026}; J='Content-Type: application/json'
DIR=$(cd "$(dirname "$0")" && pwd)
case "$1" in
siapkan)
  curl -s -X DELETE $M/api/v1/messages >/dev/null
  curl -s -o /dev/null -X POST $B/api/admin/setup -H "$J" -d '{"username":"Rustam","password":"SandiUji-12345","email":"rustam.uji@example.com","email_confirm":"rustam.uji@example.com"}'
  sleep 2
  id=$(curl -s $M/api/v1/messages | sed -E 's/.*"messages":\[\{"ID":"([^"]+)".*/\1/')
  tok=$(curl -s $M/api/v1/message/$id | grep -o 'confirm=[A-Za-z0-9_-]*' | head -1 | sed 's/confirm=//')
  curl -s -o /dev/null -X POST $B/api/admin/setup/confirm -H "$J" -d "{\"token\":\"$tok\"}"
  curl -s -o /dev/null -X POST $B/api/contact -H "$J" -d '{"name":"Uji","email":"uji@example.com","message":"Halo, ini uji."}'
  docker rm -f uji-proxy >/dev/null 2>&1 || true
  docker run -d --name uji-proxy --network host -v "$DIR/proxy.py:/p.py:ro" -v "$DIR/admin-ui.js:/uji.js:ro" -e UPSTREAM=$B python:3.12-slim python /p.py >/dev/null
  sleep 2; echo "siap: proxy di 127.0.0.1:8340 (akun uji: Rustam / SandiUji-12345)";;
bersih)
  docker rm -f uji-proxy >/dev/null 2>&1 || true; echo "proxy dihapus";;
*) echo "pakai: run.sh siapkan|bersih"; exit 1;;
esac
