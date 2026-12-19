# Konfigurasi (bisa diganti lewat variabel lingkungan; lihat tests/README.md)
B=${B:-http://127.0.0.1:8330}; M=${M:-http://127.0.0.1:8026}; J='Content-Type: application/json'
PUBLIC=${PUBLIC:-http://192.168.91.128:8330}   # harus sama dengan PUBLIC_URL server uji
API=${API:-uji-api}; DB=${DB:-uji-pg}; NET=${NET:-ujinet}; IMG=${IMG:-uji-api}; PORT2=${PORT2:-8331}
DBURL=${DBURL:-postgresql://postgres:ujisandi@$DB:5432/website}
# NET=host: server berjalan di jaringan host (seperti produksi), jadi kontainer sementara ikut jaringan host dan mendengarkan di PORT2
if [ "$NET" = host ]; then NETARGS="--network host"; CMD2="uvicorn main:app --host 127.0.0.1 --port $PORT2"; else NETARGS="--network $NET -p 127.0.0.1:$PORT2:8000"; CMD2=""; fi
PG="docker exec $DB psql -tA -U postgres -d website"
PASS=0; FAIL=0
ok(){ if [ "$2" = "$3" ]; then PASS=$((PASS+1)); echo "LULUS  $1"; else FAIL=$((FAIL+1)); echo "GAGAL  $1 (dapat '$2', harus '$3')"; fi; }
has(){ if echo "$2" | grep -q -- "$3"; then PASS=$((PASS+1)); echo "LULUS  $1"; else FAIL=$((FAIL+1)); echo "GAGAL  $1 (tidak memuat '$3'): $2"; fi; }
hasnot(){ if echo "$2" | grep -q -- "$3"; then FAIL=$((FAIL+1)); echo "GAGAL  $1 (memuat '$3'): $2"; else PASS=$((PASS+1)); echo "LULUS  $1"; fi; }
code(){ curl -s -o /dev/null -w '%{http_code}' "$@"; }
count(){ curl -s $M/api/v1/messages | sed -E 's/.*"total":([0-9]+).*/\1/'; }
lastmsg(){ id=$(curl -s $M/api/v1/messages | sed -E 's/.*"messages":\[\{"ID":"([^"]+)".*/\1/'); curl -s $M/api/v1/message/$id; }
tok(){ lastmsg | grep -o "$1=[A-Za-z0-9_-]*" | head -1 | sed "s/$1=//"; }
fresh(){ docker restart $API >/dev/null; sleep 6; }

curl -s -X DELETE $M/api/v1/messages >/dev/null
echo "--- buat akun lewat alur nyata (daftar + tautan konfirmasi)"
ok "daftar dikirim (200)" "$(code -X POST $B/api/admin/setup -H "$J" -d '{"username":"Rustam","password":"SandiLama-123","email":"rustam.uji@contoh.test","email_confirm":"rustam.uji@contoh.test"}')" 200
sleep 2; CT=$(tok confirm)
ok "akun dibuat dari tautan" "$(code -c /tmp/f1 -X POST $B/api/admin/setup/confirm -H "$J" -d "{\"token\":\"$CT\"}")" 200
ok "staf tanpa email di database (sengaja, data lama)" "$($PG -c "insert into admin_users (username,password_hash) values ('tanpamail','x') returning 1" | head -1)" 1
ok "tambah admin dengan email BELUM diverifikasi" "$(code -b /tmp/f1 -X POST $B/api/admin/users -H "$J" -d '{"username":"belumver","password":"SandiStaf-111","email":"belum@contoh.test"}')" 200
sleep 2; curl -s -X DELETE $M/api/v1/messages >/dev/null
$PG -c "insert into admin_security (key,value) values ('reset_per_15min',20) on conflict (key) do update set value=20" >/dev/null

echo "--- sistem memeriksa akun dan menjawab apa adanya"
R=$(curl -s -w ' [%{http_code}]' -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"tidak-ada"}')
has "akun tak dikenal: pesan jelas bahwa tidak terdaftar" "$R" 'tidak terdaftar'
has "akun tak dikenal: kode 404" "$R" '\[404\]'
hasnot "tidak ada kalimat 'Jika akun itu terdaftar'" "$R" 'Jika akun'
R=$(curl -s -w ' [%{http_code}]' -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"tanpamail"}')
has "akun tanpa email: pesan jelas" "$R" 'belum punya alamat email'
has "akun tanpa email: kode 422" "$R" '\[422\]'
R=$(curl -s -w ' [%{http_code}]' -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"belumver"}')
has "email belum diverifikasi: pesan jelas" "$R" 'belum diverifikasi'
has "email belum diverifikasi: kode 422" "$R" '\[422\]'
R=$(curl -s -w ' [%{http_code}]' -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"belum@contoh.test"}')
has "dicari lewat alamat email yang belum terverifikasi: pesan sama" "$R" 'belum diverifikasi'
ok "tiga kasus gagal tidak mengirim email apa pun" "$(count)" 0
ok "tidak ada token tersimpan untuk kasus gagal" "$($PG -c 'select count(*) from password_resets')" 0

echo "--- permintaan sah: terkirim, alamat disamarkan"
R=$(curl -s -w ' [%{http_code}]' -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"Rustam"}'); echo "   jawaban: $R"
has "terkirim: kode 200" "$R" '\[200\]'
has "pesan menyebut alamat tersamar r***@contoh.test" "$R" 'r\*\*\*[*]*@contoh.test'
hasnot "alamat lengkap TIDAK dibocorkan di jawaban" "$R" 'rustam.uji@'
has "pesan menyebut masa berlaku 30 menit" "$R" '30 menit'
ok "tepat satu email terkirim" "$(count)" 1
MSG=$(lastmsg)
has "penerima benar" "$MSG" 'rustam.uji@contoh.test'
has "pengirim RHTAM" "$MSG" 'RHTAM'
has "tautan ke PUBLIC_URL" "$MSG" "$PUBLIC/admin#reset="
T1=$(tok reset); ok "token ada di email (>=40 karakter)" "$([ ${#T1} -ge 40 ] && echo ya || echo tidak)" ya

echo "--- menekan tombol lagi TIDAK mematikan tautan yang sudah dikirim"
R=$(curl -s -w ' [%{http_code}]' -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"Rustam"}'); echo "   jawaban: $R"
has "permintaan kedua: dijelaskan tautan sudah dikirim" "$R" 'baru saja dikirim'
has "permintaan kedua: kode 429" "$R" '\[429\]'
for i in 1 2 3; do curl -s -o /dev/null -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"rustam.uji@contoh.test"}'; done
ok "klik berulang: tetap hanya 1 email" "$(count)" 1
ok "hanya 1 tautan aktif di database" "$($PG -c 'select count(*) from password_resets where used_at is null')" 1
echo "--- tautan dari surat PERTAMA tetap berlaku (inilah keluhan tautan kadaluwarsa)"
ok "token surat pertama masih sah: sandi berubah, langsung masuk" "$(code -c /tmp/f2 -X POST $B/api/admin/reset-password -H "$J" -d "{\"token\":\"$T1\",\"new\":\"SandiBaru-456\"}")" 200
ok "sandi baru bisa dipakai masuk" "$(code -X POST $B/api/admin/login -H "$J" -d '{"username":"Rustam","password":"SandiBaru-456"}')" 200
ok "sandi lama tidak bisa" "$(code -X POST $B/api/admin/login -H "$J" -d '{"username":"Rustam","password":"SandiLama-123"}')" 401
ok "token tidak bisa dipakai dua kali" "$(code -X POST $B/api/admin/reset-password -H "$J" -d "{\"token\":\"$T1\",\"new\":\"Peretas-9999\"}")" 400

echo "--- setelah 60 detik boleh minta lagi; tautan lama gugur HANYA setelah yang baru terkirim"
curl -s -X DELETE $M/api/v1/messages >/dev/null
$PG -c "update password_resets set created_at = created_at - interval '2 minutes'" >/dev/null
ok "minta lagi setelah jeda: 200" "$(code -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"Rustam"}')" 200
sleep 2; ok "satu email baru" "$(count)" 1; T2=$(tok reset)
ok "token baru berbeda" "$([ "$T2" != "$T1" ] && echo ya || echo tidak)" ya
ok "token baru berlaku" "$(code -X POST $B/api/admin/reset-password -H "$J" -d "{\"token\":\"$T2\",\"new\":\"SandiKetiga-789\"}")" 200

echo "--- kedaluwarsa: 30 menit, bukan lebih cepat"
fresh; curl -s -X DELETE $M/api/v1/messages >/dev/null
$PG -c "update password_resets set created_at = created_at - interval '5 minutes'" >/dev/null
code -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"Rustam"}' >/dev/null; sleep 2; T3=$(tok reset)
SEL=$($PG -c "select round(extract(epoch from (expires_at-created_at))/60) from password_resets order by id desc limit 1")
ok "masa berlaku di database = 30 menit" "$SEL" 30
ok "sisa waktu dari sekarang >= 29 menit (tidak ada selisih zona waktu)" "$($PG -c "select (expires_at - now() > interval '29 minutes') from password_resets order by id desc limit 1")" t
$PG -c "update password_resets set expires_at = now() - interval '1 minute' where used_at is null" >/dev/null
ok "token yang sudah lewat 30 menit ditolak" "$(code -X POST $B/api/admin/reset-password -H "$J" -d "{\"token\":\"$T3\",\"new\":\"SandiKeempat-1\"}")" 400

echo "--- SMTP rusak: pengguna diberi tahu, tautan lama tidak dimatikan"
fresh
$PG -c "update password_resets set created_at = created_at - interval '5 minutes'; delete from password_resets where used_at is not null" >/dev/null
curl -s -X DELETE $M/api/v1/messages >/dev/null
code -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"Rustam"}' >/dev/null; sleep 2; T4=$(tok reset)
BEFORE=$($PG -c 'select count(*) from password_resets')
docker rm -f ${API}-smtp-rusak >/dev/null 2>&1
docker run -d --name ${API}-smtp-rusak $NETARGS -e DATABASE_URL=$DBURL -e SESSION_SECRET=rahasia-uji-panjang-sekali-0123456789 -e PUBLIC_URL=http://127.0.0.1:$PORT2 -e SMTP_HOST=$DB -e SMTP_PORT=9 -e SMTP_SECURITY=none -e SMTP_FROM="RHTAM <no-reply@contoh.test>" $IMG $CMD2 >/dev/null; sleep 6
$PG -c "update password_resets set created_at = created_at - interval '5 minutes'" >/dev/null
R=$(curl -s -w ' [%{http_code}]' -X POST http://127.0.0.1:$PORT2/api/admin/forgot -H "$J" -d '{"identity":"Rustam"}'); echo "   jawaban: $R"
has "SMTP mati: pesan 'gagal dikirim' dengan sebab" "$R" 'gagal dikirim'
has "SMTP mati: kode 502" "$R" '\[502\]'
ok "tidak ada token baru tersimpan" "$($PG -c 'select count(*) from password_resets')" "$BEFORE"
ok "tautan sebelumnya masih berlaku" "$($PG -c "select count(*) from password_resets where used_at is null and expires_at>now()")" 1
docker rm -f ${API}-smtp-rusak >/dev/null

echo "--- pembatas tetap bekerja"
fresh
$PG -c "insert into admin_security (key,value) values ('reset_per_15min',3) on conflict (key) do update set value=3" >/dev/null 2>&1
SEQ=""; for i in 1 2 3 4 5 6; do SEQ="$SEQ $(code -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"tidak-ada"}')"; done; echo "   urutan: $SEQ"
has "permintaan berlebih tetap berakhir 429" "$SEQ" '429'
echo "--- audit"
ok "audit tidak memuat token" "$($PG -c "select count(*) from admin_audit where detail ~ '[A-Za-z0-9_-]{30,}'")" 0
echo "HASIL: $PASS lulus, $FAIL gagal"
