#!/bin/bash
# Uji situs publik, berkas admin, keamanan folder, dan seluruh rute API setelah penataan ulang folder.
# Dijalankan terhadap server UJI (bukan server produksi). Lihat tests/README.md.
B=${B:-http://127.0.0.1:8330}; J='Content-Type: application/json'
PASS=0; FAIL=0
ok(){ if [ "$2" = "$3" ]; then PASS=$((PASS+1)); echo "LULUS  $1"; else FAIL=$((FAIL+1)); echo "GAGAL  $1 (dapat '$2', harus '$3')"; fi; }
has(){ if echo "$2" | grep -qi -- "${4:-$3}"; then PASS=$((PASS+1)); echo "LULUS  $1"; else FAIL=$((FAIL+1)); echo "GAGAL  $1 (tidak memuat '$3')"; fi; }
hasnot(){ if echo "$2" | grep -q -- "$3"; then FAIL=$((FAIL+1)); echo "GAGAL  $1 (memuat '$3')"; else PASS=$((PASS+1)); echo "LULUS  $1"; fi; }
code(){ curl -s -o /dev/null -w '%{http_code}' "$@"; }

echo "--- website publik"
ok "beranda 200" "$(code $B/)" 200
ok "index.html 200" "$(code $B/index.html)" 200
H=$(curl -s $B/); has "beranda memuat variabel.js" "$H" 'js/variabel.js'; has "beranda memuat main.js" "$H" 'js/main.js'
ok "variabel.js 200" "$(code $B/js/variabel.js)" 200
has "variabel.js berisi VARIABEL" "$(curl -s $B/js/variabel.js)" 'window.VARIABEL'
ok "content.js 200" "$(code $B/js/content.js)" 200
ok "main.js 200" "$(code $B/js/main.js)" 200
ok "style.css 200" "$(code $B/css/style.css)" 200
has "style.css bertipe css" "$(curl -s -D - -o /dev/null $B/css/style.css)" 'text/css'
ok "favicon 200" "$(code $B/assets/favicon.svg)" 200
ok "logo 200" "$(code $B/assets/logo.svg)" 200
ok "og-image 200" "$(code $B/assets/og-image.png)" 200
ok "robots.txt 200" "$(code $B/robots.txt)" 200
has "robots menutup /admin" "$(curl -s $B/robots.txt)" 'Disallow: /admin'
ok "sitemap.xml 200" "$(code $B/sitemap.xml)" 200
ok "manifest 200" "$(code $B/site.webmanifest)" 200
has "manifest berformat JSON dengan name" "$(curl -s $B/site.webmanifest)" '"name"'
ok "halaman tak ada = 404" "$(code $B/tidak-ada-halaman)" 404
has "404 memuat halaman 404 situs" "$(curl -s $B/tidak-ada)" '<html'
ok "ekspor kesehatan /api/health" "$(code $B/api/health)" 200

echo "--- keamanan folder: kode sumber dan rahasia TIDAK boleh bisa diunduh"
for u in /backend/main.py /backend/app/core/config.py /backend/.env /backend/Dockerfile /database/schema.sql /docker-compose.yml /tests/api/site-and-admin.sh /docs/manual.html /scripts/serve.ps1 /.env /.git/config /../backend/main.py /%2e%2e/backend/main.py /js/../../backend/main.py /assets/../../backend/main.py /admin/../backend/main.py /admin/%2e%2e/backend/main.py; do
  c=$(code --path-as-is "$B$u"); [ "$c" = 404 ] || [ "$c" = 400 ] || [ "$c" = 422 ] && { PASS=$((PASS+1)); echo "LULUS  tertutup: $u ($c)"; } || { FAIL=$((FAIL+1)); echo "GAGAL  TERBUKA: $u ($c)"; }
done
R=$(curl -s --path-as-is "$B/%2e%2e/backend/app/core/config.py"); hasnot "tidak membocorkan isi config.py" "$R" 'DATABASE_URL'
R=$(curl -s --path-as-is "$B/admin/%2e%2e/%2e%2e/backend/main.py"); hasnot "traversal lewat /admin tidak membocorkan main.py" "$R" 'FastAPI'

echo "--- berkas panel admin (modul ES per bagian)"
ok "halaman /admin 200" "$(code $B/admin)" 200
A=$(curl -s $B/admin); has "admin memuat main.js sebagai module" "$A" 'type="module" src="/admin/js/main.js"'; has "admin memuat css/admin.css" "$A" '/admin/css/admin.css'
hasnot "admin tidak memuat admin.js lama" "$A" '/admin/admin.js'
has "admin memuat penjaga file:// (bukan layar kosong)" "$A" 'location.protocol' 'location.protocol === "file:"'
for f in css/admin.css js/main.js js/bantu.js js/state.js js/kolom.js js/daftar.js js/render.js js/pesan.js js/akun/index.js js/akun/kelola-admin.js js/akun/email.js js/akun/templat-email.js js/akun/batas.js js/masuk/tampil.js js/masuk/login.js js/masuk/lupa-sandi.js js/masuk/daftar.js js/masuk/mata.js js/skema/index.js js/skema/identitas.js js/skema/teks.js; do
  ok "admin/$f 200" "$(code $B/admin/$f)" 200
done
has "modul JS dilayani sebagai javascript" "$(curl -s -D - -o /dev/null $B/admin/js/main.js)" 'javascript'
ok "berkas admin tak ada = 404" "$(code $B/admin/js/tidak-ada.js)" 404
ok "jalur /admin/../index.html tidak keluar dari folder admin (tetap melayani situs, bukan admin)" "$(curl -s --path-as-is $B/admin/../index.html | grep -c "Admin Website")" 0

echo "--- API wajib login (tanpa sesi harus 401)"
for p in "GET /api/admin/me" "GET /api/admin/defaults" "GET /api/admin/users" "GET /api/admin/messages" "GET /api/admin/security" "GET /api/admin/email-status" "GET /api/admin/export" "POST /api/admin/settings" "POST /api/admin/reset" "POST /api/admin/upload" "POST /api/admin/email-test" "POST /api/admin/import" "POST /api/admin/password"; do
  set -- $p; c=$(code -X $1 -H "$J" -d "{}" $B$2)
  if [ "$c" = 401 ] || [ "$c" = 422 ]; then PASS=$((PASS+1)); echo "LULUS  $p tanpa login ditolak ($c)"; else FAIL=$((FAIL+1)); echo "GAGAL  $p tanpa login = $c"; fi
done
ok "setup melaporkan perlu akun" "$(curl -s $B/api/admin/setup | grep -c '"needed":true')" 1
ok "recovery menjawab" "$(code $B/api/admin/recovery)" 200
echo "--- formulir kontak"
ok "pesan kontak sah (200)" "$(code -X POST $B/api/contact -H "$J" -d '{"name":"Uji","email":"uji@example.com","message":"Halo, ini uji."}')" 200
ok "pesan tanpa email ditolak (422)" "$(code -X POST $B/api/contact -H "$J" -d '{"name":"Uji","message":"x"}')" 422
echo "--- header keamanan"
HD=$(curl -s -D - -o /dev/null $B/); has "nosniff" "$HD" 'x-content-type-options: nosniff'; has "frame options" "$HD" 'x-frame-options'
has "admin tidak di-cache" "$(curl -s -D - -o /dev/null $B/admin)" 'cache-control: no-store'
echo "HASIL: $PASS lulus, $FAIL gagal"
[ "$FAIL" = 0 ]
