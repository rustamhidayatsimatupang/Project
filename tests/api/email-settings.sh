#!/bin/bash
# Uji pengaturan email di admin: isi server SMTP + sandi, templat kata-kata, dan bahwa email yang benar-benar terkirim memakai keduanya.
# Dijalankan terhadap server UJI dengan Mailpit (bukan produksi). Variabel: B (alamat API), M (alamat Mailpit), DB (nama wadah Postgres uji), MPHOST (nama Mailpit di jaringan uji).
B=${B:-http://127.0.0.1:8330}; M=${M:-http://127.0.0.1:8026}; J='Content-Type: application/json'
DB=${DB:-uji-pg}; MPHOST=${MPHOST:-uji-mp}
PG="docker exec $DB psql -tA -U postgres -d website"
PASS=0; FAIL=0
ok(){ if [ "$2" = "$3" ]; then PASS=$((PASS+1)); echo "LULUS  $1"; else FAIL=$((FAIL+1)); echo "GAGAL  $1 (dapat '$2', harus '$3')"; fi; }
has(){ if echo "$2" | grep -q -- "$3"; then PASS=$((PASS+1)); echo "LULUS  $1"; else FAIL=$((FAIL+1)); echo "GAGAL  $1 (tidak memuat '$3'): $2"; fi; }
hasnot(){ if echo "$2" | grep -q -- "$3"; then FAIL=$((FAIL+1)); echo "GAGAL  $1 (memuat '$3')"; else PASS=$((PASS+1)); echo "LULUS  $1"; fi; }
code(){ curl -s -o /dev/null -w '%{http_code}' "$@"; }
lastmsg(){ id=$(curl -s $M/api/v1/messages | sed -E 's/.*"messages":\[\{"ID":"([^"]+)".*/\1/'); curl -s $M/api/v1/message/$id; }
post(){ curl -s -b /tmp/e1 -X POST "$B$1" -H "$J" -d "$2"; }

curl -s -X DELETE $M/api/v1/messages >/dev/null
echo "--- tanpa login semua ditolak"
ok "GET email-settings tanpa login" "$(code $B/api/admin/email-settings)" 401
ok "POST email-settings tanpa login" "$(code -X POST $B/api/admin/email-settings -H "$J" -d '{}')" 401
ok "POST email-templates tanpa login" "$(code -X POST $B/api/admin/email-templates -H "$J" -d '{"kind":"reset","subject":"x","body":"{tautan}"}')" 401

echo "--- buat akun lewat alur nyata"
code -X POST $B/api/admin/setup -H "$J" -d '{"username":"Rustam","password":"SandiLama-123","email":"rustam.uji@example.com","email_confirm":"rustam.uji@example.com"}' >/dev/null
sleep 2; CT=$(lastmsg | grep -o "confirm=[A-Za-z0-9_-]*" | head -1 | sed 's/confirm=//')
ok "akun dibuat dari tautan" "$(code -c /tmp/e1 -X POST $B/api/admin/setup/confirm -H "$J" -d "{\"token\":\"$CT\"}")" 200

echo "--- membaca pengaturan"
R=$(curl -s -b /tmp/e1 $B/api/admin/email-settings)
has "pengaturan memuat blok smtp" "$R" '"smtp"'
has "memuat 3 templat: signup, reset, verify" "$R" '"signup".*"reset".*"verify"'
has "templat bawaan memuat {tautan}" "$R" '{tautan}'
has "status sandi dilaporkan (bukan isinya)" "$R" '"password_state"'

echo "--- validasi isian SMTP"
S="\"host\":\"$MPHOST\",\"port\":1025,\"security\":\"none\",\"user\":\"\",\"sender\":\"RHTAM <no-reply@example.com>\",\"public_url\":\"$B\""
has "server dengan http:// ditolak" "$(post /api/admin/email-settings '{"host":"http://smtp.x.com","port":587,"security":"starttls"}')" 'tidak sah'
has "pengamanan asing ditolak" "$(post /api/admin/email-settings '{"host":"smtp.x.com","port":587,"security":"rahasia"}')" 'starttls, ssl, none'
has "pengirim bukan email ditolak" "$(post /api/admin/email-settings '{"host":"smtp.x.com","port":587,"security":"starttls","sender":"bukan-email"}')" 'Pengirim tidak sah'
has "alamat website tanpa http ditolak" "$(post /api/admin/email-settings '{"host":"smtp.x.com","port":587,"security":"starttls","public_url":"perusahaan.com"}')" 'http'
ok "port di luar 1-65535 ditolak (422)" "$(code -b /tmp/e1 -X POST $B/api/admin/email-settings -H "$J" -d '{"host":"smtp.x.com","port":70000,"security":"starttls"}')" 422
ok "baris baru di isian ditolak" "$(code -b /tmp/e1 -X POST $B/api/admin/email-settings -H "$J" -d '{"host":"smtp.x.com\nBcc: x@y.z","port":587,"security":"starttls"}')" 400

echo "--- simpan SMTP uji + sandi"
R=$(post /api/admin/email-settings "{$S,\"password\":\"SandiRahasia-XYZ-789\"}")
has "simpan berhasil" "$R" '"success":true'
hasnot "jawaban TIDAK memuat sandi" "$R" 'SandiRahasia-XYZ-789'
hasnot "GET sesudahnya TIDAK memuat sandi" "$(curl -s -b /tmp/e1 $B/api/admin/email-settings)" 'SandiRahasia-XYZ-789'
has "status sandi: tersimpan di admin" "$(curl -s -b /tmp/e1 $B/api/admin/email-settings)" '"password_state":"db"'
RAW=$($PG -c "select value from email_settings where key='smtp_password'")
hasnot "sandi di database TIDAK tersimpan polos" "$RAW" 'SandiRahasia-XYZ-789'
has "sandi di database berbentuk token terenkripsi (gAAAA...)" "$RAW" '^gAAAA'
ok "audit mencatat perubahan tanpa sandi" "$($PG -c "select count(*) from admin_audit where action='ubah-pengaturan-email' and detail not like '%SandiRahasia%'")" 1
ok "simpan ulang tanpa sandi tidak menghapus sandi" "$(post /api/admin/email-settings "{$S}" >/dev/null; curl -s -b /tmp/e1 $B/api/admin/email-settings | grep -c '"password_state":"db"')" 1

echo "--- templat: validasi"
has "templat tanpa {tautan} ditolak" "$(post /api/admin/email-templates '{"kind":"reset","subject":"Halo","body":"Tanpa tautan sama sekali"}')" 'wajib memuat'
has "penanda asing ditolak" "$(post /api/admin/email-templates '{"kind":"reset","subject":"Halo {rahasia}","body":"Buka {tautan}"}')" 'tidak dikenal'
has "jenis asing ditolak" "$(post /api/admin/email-templates '{"kind":"lain","subject":"x","body":"{tautan}"}')" 'tidak dikenal'
has "judul kosong ditolak" "$(post /api/admin/email-templates '{"kind":"reset","subject":"  ","body":"{tautan}"}')" 'tidak boleh kosong'
has "judul banyak baris ditolak" "$(post /api/admin/email-templates '{"kind":"reset","subject":"Baris1\nBcc: x@y.z","body":"{tautan}"}')" 'satu baris'

echo "--- templat dipakai pada email yang benar-benar terkirim"
has "simpan templat reset" "$(post /api/admin/email-templates '{"kind":"reset","subject":"Reset {nama} UJI-JUDUL","body":"Salam {nama}, KATA-BARU-RESET. Buka {tautan} dalam {berlaku}. Situs: {website}"}')" '"success":true'
$PG -c "update admin_users set email_verified_at=now() where username='Rustam'" >/dev/null
curl -s -X DELETE $M/api/v1/messages >/dev/null
ok "minta reset berhasil (200)" "$(code -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"Rustam"}')" 200
sleep 2; MSG=$(lastmsg)
has "email memakai judul dari templat" "$MSG" 'Reset Rustam UJI-JUDUL'
has "email memakai isi dari templat" "$MSG" 'KATA-BARU-RESET'
has "{nama} diganti nama pengguna" "$MSG" 'Salam Rustam'
has "{berlaku} diganti 30 menit" "$MSG" 'dalam 30 menit'
has "{website} diganti alamat website" "$MSG" 'Situs: '"$B"
has "{tautan} diganti tautan reset sungguhan" "$MSG" '#reset=[A-Za-z0-9_-]\{20,\}'
hasnot "tidak ada penanda {tautan} tersisa" "$MSG" '{tautan}'
TK=$(echo "$MSG" | grep -o "reset=[A-Za-z0-9_-]*" | head -1 | sed 's/reset=//')
ok "tautan dari email versi templat tetap bisa dipakai" "$(code -X POST $B/api/admin/reset-password -H "$J" -d "{\"token\":\"$TK\",\"new\":\"SandiBaru-456\"}")" 200

ok "sandi berubah mengakhiri sesi lama (perilaku keamanan yang benar)" "$(code -b /tmp/e1 $B/api/admin/email-settings)" 401
ok "masuk lagi dengan sandi baru" "$(code -c /tmp/e1 -X POST $B/api/admin/login -H "$J" -d '{"username":"Rustam","password":"SandiBaru-456"}')" 200

echo "--- kembalikan ke bawaan"
has "reset templat" "$(post /api/admin/email-templates/reset '{"kind":"reset"}')" '"success":true'
has "templat kembali bawaan" "$(curl -s -b /tmp/e1 $B/api/admin/email-settings)" '"custom":false'
$PG -c "update password_resets set used_at=now()" >/dev/null; sleep 1
$PG -c "update password_resets set created_at=created_at - interval '5 minutes'" >/dev/null
curl -s -X DELETE $M/api/v1/messages >/dev/null
code -X POST $B/api/admin/forgot -H "$J" -d '{"identity":"Rustam"}' >/dev/null; sleep 2
has "email berikutnya memakai kata-kata bawaan" "$(lastmsg)" 'Atur ulang kata sandi admin'

echo "--- email uji memakai pengaturan dari admin"
curl -s -X DELETE $M/api/v1/messages >/dev/null
UJI=$(curl -s -b /tmp/e1 -X POST $B/api/admin/email-test)
has "email uji berhasil" "$UJI" '"success":true'
has "email uji benar-benar sampai ke Mailpit lewat server dari admin" "$(lastmsg)" "Uji email dari halaman admin"

echo "--- SMTP salah dari admin: pesan jelas, sandi tidak bocor"
post /api/admin/email-settings '{"host":"tidak-ada.invalid","port":587,"security":"starttls","user":"a@b.c","password":"SandiRahasia-XYZ-789","sender":"RHTAM <no-reply@example.com>","public_url":"'"$B"'"}' >/dev/null
R=$(curl -s -b /tmp/e1 -X POST $B/api/admin/email-test)
has "email uji gagal dengan alasan" "$R" '"success":false'
hasnot "alasan gagal tidak memuat sandi" "$R" 'SandiRahasia-XYZ-789'

echo "--- hapus sandi tersimpan"
has "hapus sandi" "$(post /api/admin/email-settings "{$S,\"clear_password\":true}")" '"success":true'
ok "baris sandi hilang dari database" "$($PG -c "select count(*) from email_settings where key='smtp_password'")" 0

echo
echo "HASIL: $PASS lulus, $FAIL gagal"
[ "$FAIL" = 0 ]
