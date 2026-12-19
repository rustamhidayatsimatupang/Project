# Website Profil Perusahaan — PT Rustam Hidayat Simatupang

Website profil perusahaan satu halaman, dua bahasa (Indonesia dan Inggris). Dibuat dengan HTML, CSS, dan JavaScript biasa, **tanpa framework dan tanpa instalasi apa pun**.

> **Status:** ini adalah **template** website profil perusahaan. Identitas (nama, kontak, media sosial, alamat website) sudah diisi di `frontend/js/variabel.js`. Isi daftar seperti **alamat kantor, proyek, klien, testimoni, tim manajemen, dan berita** masih berupa isi bawaan template, jadi sesuaikan dengan data asli sebelum dipublikasikan. Pita "konten contoh" sudah dimatikan (`sampleNotice: false`). Lihat [Daftar periksa sebelum publikasi](#daftar-periksa-sebelum-publikasi).

## Dua cara memakai template ini

| Cara | Untuk siapa | Bagaimana |
|---|---|---|
| **Halaman admin** (disarankan) | Staf perusahaan, tanpa coding | Pasang server di folder [`backend/`](backend/README.md) (Docker + PostgreSQL) mengikuti [`docs/Manual-Instalasi.pdf`](docs/Manual-Instalasi.pdf), buka `/admin`, buat akun pertama lewat browser, lalu isi semua menu mengikuti [`docs/Manual-Operasional.pdf`](docs/Manual-Operasional.pdf) |
| **Berkas statis** | Pengembang, tanpa server | Ubah `frontend/js/variabel.js`, lalu jalankan `scripts\terapkan-variabel.ps1`. Bagian di bawah menjelaskan cara ini |

Dengan server admin, judul, deskripsi, pratinjau tautan, warna, logo, `frontend/robots.txt`, `frontend/sitemap.xml`, `frontend/site.webmanifest`, dan halaman 404 dibuat otomatis dari isian admin. `variabel.js` tetap menjadi **isi bawaan**, dan perubahan admin disimpan di database tanpa mengubah berkas. Ringkasan pekerjaan: [`docs/Laporan-Pekerjaan.pdf`](docs/Laporan-Pekerjaan.pdf).

**Di admin, semua daftar (lowongan, layanan, proyek, klien, tim, berita, FAQ, jam operasional, dan lainnya) punya tombol Tambah, Hapus, dan urutan naik/turun. Menu "Teks halaman" mengubah judul bagian, menu, tombol, dan formulir tanpa menyentuh kode.**

| Dokumen | Untuk siapa |
|---|---|
| [`docs/Manual-Instalasi.pdf`](docs/Manual-Instalasi.pdf) | Pemasang: prasyarat, database, pasang, HTTPS, keamanan, cadangan, serah terima |
| [`docs/Manual-Operasional.pdf`](docs/Manual-Operasional.pdf) | Staf perusahaan: memakai halaman admin sehari-hari |
| [`docs/Laporan-Pekerjaan.pdf`](docs/Laporan-Pekerjaan.pdf) | Ringkasan apa yang sudah dikerjakan |

## Ringkasan isi website saat ini

Semua nilai di bawah berasal dari `frontend/js/variabel.js`.

| Hal | Isi saat ini |
|---|---|
| Nama perusahaan | PT Rustam Hidayat Simatupang (nama merek di header: Rustam Hidayat Simatupang, singkatan **RHS**) |
| Berdiri / kantor pusat | Tahun 1999 / Jakarta |
| Slogan | ID: *Membangun Negeri dengan **Daya dan Integritas*** · EN: *Building the Nation with **Strength and Integrity*** |
| Alamat website | `https://www.rustamhidayatsimatupang.com/` |
| Kontak | Email umum dan email karir, telepon kantor, dan WhatsApp sudah terisi (lihat `email`, `phone`, `whatsappNumber`) |
| Media sosial | LinkedIn, Instagram, Facebook, YouTube (X dan TikTok dikosongkan, jadi tidak tampil) |
| Jam operasional | Senin–Jumat 08.00–17.00 WIB, Sabtu 08.00–12.00 WIB, Minggu dan hari libur tutup |
| Angka pencapaian | 350 proyek, 120 klien, 480 profesional (tahun pengalaman dihitung otomatis dari 1999) |
| Bahasa | Awal Indonesia (`defaultLang: "id"`), tombol ID/EN aktif |
| Warna merek | Navy `#0b1f3a` dengan aksen oranye `#f5a524` |
| Pengindeksan Google | Aktif (`allowIndexing: true`) |

**Bidang usaha (6):** Konstruksi & Infrastruktur, Energi & Utilitas, Teknologi Informasi, Logistik & Distribusi, Perdagangan Umum, Konsultansi Bisnis.

**Isi daftar yang masih contoh:**

| Bagian | Jumlah terisi | Keterangan |
|---|---|---|
| Proyek | 6 | Contoh: Gedung Perkantoran Menara Bahari (Surabaya), PLTS Atap 5 MWp Kawasan Industri (Cikarang), Sistem Manajemen Armada Terpadu (Jakarta) |
| Klien | 6 | Bahari Properti Nusantara, Kawasan Industri Cakra Jaya, Trans Lintas Sejahtera, dan lainnya |
| Testimoni | 3 | Dari klien fiktif |
| Tim manajemen | 4 | Direktur Utama, Keuangan, Operasional, dan Teknologi (nama fiktif) |
| Berita | 3 | Bertanggal November, Oktober, dan September 2026 |

Nama tokoh, klien, proyek, alamat kantor (Menara Arunika, Jl. Jenderal Sudirman), nomor telepon kantor, dan klaim "Bersertifikat ISO" **belum data asli**. Jangan dipublikasikan sebelum diganti, karena mencantumkan klien atau sertifikat yang tidak benar bisa menimbulkan masalah hukum.

## Cara menjalankan website

Ada dua cara. Tidak ada yang perlu diinstal, dan tidak ada langkah *compile* karena website ini statis.

**1. Dengan server lokal (disarankan).** Klik dua kali **`scripts\jalankan.bat`**. Browser terbuka di `http://localhost:8080/`. Biarkan jendela hitamnya tetap terbuka, dan tutup jendela itu untuk berhenti. Cara ini paling mirip dengan website yang sudah dipublikasikan, termasuk halaman 404 dan tampilan peta.

- Port lain: `jalankan.bat 9000`
- Atau lewat PowerShell: `powershell -ExecutionPolicy Bypass -File scripts\serve.ps1 -Port 8080 -Open`
- Server ini hanya mendengarkan `localhost`, jadi hanya bisa dibuka dari komputer Anda sendiri, bukan dari perangkat lain di jaringan.
- Jika port 8080 sedang dipakai program lain, server menampilkan pesan galat. Jalankan dengan port lain (`jalankan.bat 9000`).

**2. Langsung klik dua kali `frontend/index.html`.** Bisa dipakai untuk melihat sekilas, tanpa server.

> **Halaman admin tidak bisa dibuka dengan cara ini.** `admin/index.html` tidak boleh dibuka dengan klik dua kali atau lewat `file:///`, dan `scripts\jalankan.bat` hanya menyajikan website publik (`frontend/`). Panel admin memakai alamat absolut (`/admin/...`), modul JavaScript, dan API, jadi hanya berfungsi lewat server di `backend/`: buka `http://ALAMAT_SERVER:8000/admin` (atau `http://localhost:8000/admin` bila server dijalankan di komputer yang sama dengan `docker compose up -d --build`). Bila tetap dibuka dari berkas, halaman menampilkan penjelasan ini, bukan layar kosong.

Untuk memilih bahasa lewat alamat: `?lang=en` (Inggris) atau `?lang=id` (Indonesia).

## Membuat paket untuk dipublikasikan

Buka PowerShell atau Terminal di folder proyek ini, lalu jalankan:

```
powershell -ExecutionPolicy Bypass -File scripts\buat-paket.ps1
```

Hasilnya `dist\website-<tanggal>.zip`, berisi hanya berkas yang dibutuhkan pengunjung (dokumen, alat bantu, dan berkas uji tidak ikut). Unggah **isi** ZIP itu ke hosting. Lihat [Cara mempublikasikan](#cara-mempublikasikan).

Setelah membuat ZIP, skrip memeriksa sendiri isinya: tiap nama berkas harus berpemisah `/` dan cocok dengan berkas sumber. Bila ada yang tidak cocok, ZIP itu dihapus dan skrip berhenti dengan pesan merah, jadi paket yang salah tidak sempat terunggah. Hapus ZIP lama di `dist\` yang tidak dipakai lagi, supaya tidak tertukar.

## Isi halaman

| Bagian | Isi |
|---|---|
| Header | Logo, menu, tombol bahasa **ID / EN**, tombol Hubungi Kami |
| Hero | Slogan perusahaan, dua tombol, ilustrasi |
| **Tentang Kami** | Profil, jejak perjalanan, visi, misi, nilai-nilai, legalitas dan sertifikasi, tombol unduh company profile (opsional) |
| Angka Pencapaian | Empat angka berjalan (tahun pengalaman dihitung otomatis) |
| **Bidang Usaha** | Enam kartu layanan, masing-masing dengan tombol *Konsultasikan* yang mengisi formulir |
| Proyek & Klien | Portofolio dengan **tombol filter** per bidang usaha, jendela rincian tiap proyek (dengan ajakan "Diskusikan proyek serupa"), deretan klien, testimoni |
| Tim Manajemen | Kartu pimpinan |
| Berita | Kartu berita, dibuka dalam jendela artikel |
| Karir | Lowongan dengan tombol *Lamar* (membuka email) |
| FAQ | Pertanyaan yang sering diajukan |
| **Kontak** | Alamat, telepon, email, WhatsApp, jam operasional, media sosial, formulir pesan, peta Google Maps, petunjuk arah |
| Tombol melayang | WhatsApp di pojok kanan bawah, dan tombol **kembali ke atas** yang muncul setelah menggulir |
| Bilah progres | Garis tipis di bawah header yang menunjukkan seberapa jauh halaman sudah dibaca |
| Tampilan cetak | Bila halaman dicetak atau disimpan sebagai PDF: latar putih, semua jawaban FAQ terbuka, tombol dan formulir disembunyikan |

## Struktur folder

Proyek ini terdiri dari tiga aplikasi yang terpisah (website publik, panel admin, server) dan folder pendukung. Setiap folder punya satu tugas, jadi perubahan satu bagian tidak mengganggu yang lain.

```
.
├── frontend/                 WEBSITE PUBLIK. Satu-satunya folder yang disajikan ke pengunjung
│   ├── index.html            Kerangka halaman, meta SEO, ikon, ilustrasi hero
│   ├── 404.html              Halaman "tidak ditemukan" bermerek
│   ├── css/style.css         Seluruh tampilan (blok warna merek di :root diisi otomatis dari variabel.js)
│   ├── js/variabel.js        NAMA PERUSAHAAN, KONTAK, ALAMAT, DOMAIN, MEDIA SOSIAL: ditulis sekali di sini
│   ├── js/content.js         Lowongan, FAQ, profil, nilai, sertifikasi, dan teks antarmuka
│   ├── js/main.js            Mesin yang menampilkan isi, ganti bahasa, menu, formulir (tidak perlu diedit)
│   ├── assets/               Logo, favicon, ikon aplikasi, gambar pratinjau; assets/img/ untuk foto unggahan
│   └── robots.txt, sitemap.xml, site.webmanifest
│
├── admin/                    PANEL ADMIN (dilayani di /admin). Modul ES, satu berkas per bagian
│   ├── index.html            Kerangka halaman masuk dan aplikasi admin
│   ├── css/admin.css
│   └── js/
│       ├── main.js           Titik masuk: memasang semua bagian
│       ├── bantu.js, state.js, kolom.js, daftar.js, render.js, pesan.js
│       ├── skema/            Isi tiap menu admin (satu berkas per menu: identitas, kontak, layanan, ...)
│       ├── akun/             Kartu menu Akun (kelola admin, email server, batas reset)
│       └── masuk/            Masuk, lupa kata sandi, daftar akun pertama, ikon mata
│
├── backend/                  SERVER (FastAPI). Peta kode lengkap ada di backend/README.md
│   ├── main.py               Pintu masuk tipis: merakit modul
│   ├── app/core/             Pengaturan, database, keamanan
│   ├── app/services/         Email, verifikasi, isi, merek, warna, render halaman
│   ├── app/routers/          Alamat API, satu berkas per fitur
│   ├── Dockerfile, requirements.txt, .env.example, create_admin.py
│
├── database/schema.sql       Tabel PostgreSQL (aman dijalankan berulang)
├── docker-compose.yml        Menjalankan server (dari folder akar)
├── scripts/                  Skrip Windows: jalankan.bat, serve.ps1, terapkan-variabel.ps1, buat-paket.ps1
├── tests/                    Uji otomatis (lihat tests/README.md)
├── docs/                     Manual, laporan, pengamanan server (hardening.md), dan rencana (roadmap.md)
└── README.md                 Panduan ini
```

**Siapa menyentuh apa:** staf perusahaan memakai `/admin` dan tidak membuka folder apa pun. Pengembang website mengubah `frontend/`. Pengembang panel admin mengubah `admin/`. Pengembang server mengubah `backend/`. Pemasang memakai `docs/` dan `docker-compose.yml`.

## Mengganti nama perusahaan, kontak, dan alamat (variabel)

Data yang paling sering berubah ditulis **sekali** di **`frontend/js/variabel.js`**, lalu dipakai di seluruh website: header, footer, hero, kalimat di profil, berita dan FAQ, pesan WhatsApp, data untuk Google, dan lainnya.

| Variabel | Isi |
|---|---|
| `name`, `brand`, `short` | Nama lengkap, nama di header, nama pendek di kalimat (mis. "Arunika") |
| `year`, `city` | Tahun berdiri (juga menghitung tahun pengalaman) dan kota kantor pusat |
| `sloganId`, `sloganAccentId`, `sloganEn`, `sloganAccentEn` | Slogan dua bahasa (bagian "aksen" tampil berwarna) |
| `descId`, `descEn` | Deskripsi singkat untuk Google dan pratinjau tautan |
| `website` | Alamat website final, diawali `https://` dan diakhiri `/` |
| `email`, `careersEmail`, `phone`, `whatsappNumber`, `whatsappDisplay` | Kontak |
| `street`, `locality`, `region`, `postalCode`, `mapQuery` | Alamat kantor dan alamat untuk peta |
| `linkedin`, `instagram`, `facebook`, `youtube`, `x`, `tiktok` | Alamat akun. Dikosongkan = tidak ditampilkan |
| `hours` | Jam operasional |
| `colorPrimary`, `colorAccent`, dan 15 warna lain | **Warna merek** (lihat [Mengganti warna](#mengganti-warna)) |
| `defaultLang`, `sampleNotice`, `brochureUrl` | Bahasa awal, pita "konten contoh", alamat file company profile PDF |
| `formEndpoint`, `formAccessKey` | Layanan formulir (lihat [Formulir pesan](#formulir-pesan)) |
| `mapEmbedUrl`, `mapZoom` | Peta tersemat dan tingkat zoom |
| `whatsappMessageId`, `whatsappMessageEn` | Pesan awal WhatsApp |
| `heroEyebrowId/En`, `heroLeadId/En`, `heroBadgeId/En`, `visionId/En` | Teks di bagian atas halaman dan visi. Lencana (`heroBadge`) dikosongkan = disembunyikan |
| `statProjects`, `statClients`, `statStaff`, `statSuffix` | Angka pencapaian (kotak "tahun pengalaman" dihitung otomatis dari `year`) |
| `statYearsLabel`, `statProjectsLabel`, `statClientsLabel`, `statStaffLabel` (+ `Id`/`En`) | Tulisan di bawah tiap angka |
| `showStats`, `showProjects`, `showTeam`, `showNews`, `showCareers`, `showFaq` | `true`/`false`: tampilkan atau sembunyikan bagian beserta tautan menunya |
| `navAbout` … `navContact` (+ `Id`/`En`) | Tulisan menu navigasi dan "Tautan cepat" di footer |
| `ctaContact`, `ctaServices`, `ctaDownload`, `brandSub`, `heroChipYear`, `heroImgAlt`, `sampleNotice`, `footerRights` (+ `Id`/`En`) | Teks tombol, keterangan di bawah merek, deskripsi gambar, pita contoh, hak cipta |
| `aboutTitle`, `servicesEyebrow`, `servicesTitle`, `servicesLead`, … `contactLead` (+ `Id`/`En`) | Judul kecil (eyebrow), judul, dan kalimat pembuka tiap bagian |
| `formMessagePlaceholder`, `formSuccess`, `formError` (+ `Id`/`En`) | Teks contoh isi pesan, pesan berhasil, dan pesan gagal pada formulir |
| `colorText`, `colorMuted`, `colorLine`, `colorSurfaceAlt` | Warna netral: teks isi, teks pelengkap, garis, latar abu muda |
| `fontFamily`, `radius` | Huruf dan kebulatan sudut kartu |
| `countryName` (+ `Id`/`En`), `countryCode`, `schemaType`, `ogImage` | Negara, kode negara, jenis usaha untuk Google, dan gambar pratinjau tautan |
| `localeId`, `localeEn`, `ogLocaleId`, `ogLocaleEn` | Format tanggal dan angka per bahasa, serta penanda bahasa pratinjau tautan |
| `autoLogoColor` | `true` = warna logo dan favicon berformat `.svg` mengikuti warna merek. `false` = berkas logo Anda tidak disentuh. Berkas `.png` atau `.ico` tidak pernah diwarnai |
| `logoFile`, `faviconFile` | Nama berkas logo dan favicon (alamat relatif, mis. `frontend/assets/logo-toko.svg`). Berkasnya harus sudah ada |
| `ctaConsult`, `ctaReadMore`, `ctaApply`, `ctaDirections`, `ctaChat`, `ctaToTop`, `ctaViewDetails` (+ `Id`/`En`) | Teks tombol lainnya |
| `skipLink`, `navLabel`, `openMenu`, `closeMenu`, `langLabel` (+ `Id`/`En`) | Teks untuk pembaca layar dan navigasi |
| `aboutTimelineTitle`, `aboutVisionTitle`, `aboutMissionTitle`, `aboutValuesTitle`, `aboutCertTitle`, `statsTitle`, `projectsClientsTitle`, `projectsTestimonialsTitle`, `projectsFilterAll`, `projectsShowing`, `projectsEmpty`, … (+ `Id`/`En`) | Sub-judul di dalam bagian. Daftar lengkapnya ada di `frontend/js/variabel.js` |
| `contactAddressLabel`, `contactPhoneLabel`, `contactHoursLabel`, `contactFollowLabel`, `contactMapTitle`, `footerQuick`, `footerServices`, `footerContact` (+ `Id`/`En`) | Label di bagian kontak dan footer |
| `formTitle`, `formNameLabel`, `formEmailLabel`, `formPhoneLabel`, `formServiceLabel`, `formMessageLabel`, `formSubmit`, `formSending`, `formErrRequired`, `formErrEmail`, `formErrShort`, … (+ `Id`/`En`) | Label, contoh isi, dan pesan kesalahan formulir. `{formMessageMinLength}` terisi otomatis |
| `formMessageMinLength`, `formShowPhone`, `formShowService` | Panjang minimum pesan (0 sampai 200), serta menyembunyikan kolom telepon atau pilihan layanan |
| `notFoundTitle`, `notFoundText`, `notFoundHome`, `notFoundContact`, `noscript` (+ `Id`/`En`) | Halaman 404 dan peringatan tanpa JavaScript |
| `containerWidth`, `headerHeight` | Lebar maksimum isi (600px sampai 2000px) dan tinggi header (48px sampai 120px) |
| `colorFocus`, `colorDanger`, `colorDangerBg`, `colorDangerBorder`, `colorSuccess`, `colorSuccessBg`, `colorSuccessBorder`, `colorWhatsapp`, `colorWhatsappDark` | Warna status formulir, garis fokus keyboard, dan tombol WhatsApp. Kontrasnya diperiksa |
| `showLangSwitch` | `false` = tombol ID/EN hilang dan website satu bahasa (`defaultLang`). Alamat `?lang=` dan pilihan lama pengunjung diabaikan |
| `showReadingProgress`, `showHeroArt`, `heroImage` | Bilah progres, gambar di layar utama (mati = teks selebar penuh), dan foto pengganti ilustrasi |
| `allowIndexing`, `sitemapChangefreq`, `sitemapPriority` | `false` menambah `noindex` dan `Disallow: /`. Dua lainnya mengisi `frontend/sitemap.xml` |

**Langkahnya:**

1. Edit nilai di `frontend/js/variabel.js` dan simpan.
2. Jalankan: `powershell -ExecutionPolicy Bypass -File scripts\terapkan-variabel.ps1`
3. Muat ulang halaman di browser.

Langkah 2 diperlukan karena judul halaman, pratinjau tautan (WhatsApp, LinkedIn), `frontend/robots.txt`, `frontend/sitemap.xml`, `frontend/site.webmanifest`, `frontend/404.html`, logo, favicon, dan blok warna di `frontend/css/style.css` dibaca **tanpa JavaScript**, jadi nilainya harus tertulis di berkasnya. Skrip itu menulis ulang bagian tersebut dari `variabel.js` dan menolak bekerja (tanpa mengubah apa pun) bila ada nilai yang salah, misalnya `website` tanpa `/` di akhir. `scripts\terapkan-variabel.ps1 -Cek` hanya memeriksa tanpa menulis. `scripts\buat-paket.ps1` menolak membuat ZIP bila langkah ini belum dijalankan.

**Memakai variabel di teks.** Di `frontend/js/content.js` (dan di nilai teks `variabel.js`), tulis penanda dalam kurung kurawal dan nilainya terisi otomatis:

```js
{ id: "{short} menyelesaikan gedung ini tepat waktu.", en: "{short} completed this building on time." }
```

Penanda yang tersedia: `{name}` `{brand}` `{short}` `{city}` `{year}` `{thisYear}` (tahun berjalan), serta nama variabel lain seperti `{email}`, `{phone}`, `{website}`. Penanda yang tidak dikenal dibiarkan tampil apa adanya, jadi periksa ejaannya.

Yang **bukan** variabel: bentuk logo dan gambar (`frontend/assets/`, ganti berkasnya), warna hijau tombol WhatsApp (warna merek WhatsApp), serta warna status formulir (merah galat, hijau sukses), dan bagian dalam daftar di `frontend/js/content.js` (layanan, proyek, berita, tim, lowongan, FAQ, profil, misi, nilai, sertifikasi), yang memang diisi di sana.

### Memakai template ini untuk website lain

1. Salin seluruh folder proyek ke folder baru (jangan `dist/`).
2. Di `frontend/js/variabel.js`, ubah **semua kelompok**: identitas, kontak, media sosial, warna, `fontFamily`, `radius`, negara (`countryName`, `countryCode`, `localeEn`, `ogLocale…`), `schemaType` (mis. `LocalBusiness`, `Restaurant`, `EducationalOrganization`), dan **semua judul bagian serta label** (`nav…`, `cta…`, `…Title`, `…Lead`, `stat…Label`, `hero…`, `vision…`).
3. Matikan bagian yang tidak dipakai dengan `showTeam: false` dan sejenisnya.
4. Di `frontend/js/variabel.js` bagian "ISI DAFTAR", ganti misi, bidang usaha, proyek, klien, testimoni, tim, dan berita. Lalu di `frontend/js/content.js`, ganti lowongan, FAQ, dan teks profil.
5. Ganti `frontend/assets/logo.svg`, `frontend/assets/favicon.svg`, `frontend/assets/og-image.png`, dan ikon aplikasi. Bila logo Anda sendiri, setel `autoLogoColor: false` agar tidak ditimpa.
6. Jalankan `scripts\terapkan-variabel.ps1`, lalu `scripts\buat-paket.ps1`.

**Dua catatan keamanan.** Bila `allowIndexing` diubah ke `false`, website tidak akan muncul di Google. Ubah kembali ke `true` saat website resmi dibuka. Bila `showLangSwitch` dimatikan, isi bahasa lain di `frontend/js/content.js` tetap ikut terunduh (hanya tidak ditampilkan), jadi jangan menyimpan hal rahasia di sana.

**Jebakan:** teks bawaan masih bernuansa perusahaan multi-bidang (konstruksi, energi, dan seterusnya). Tanpa langkah 2 sampai 4, website baru akan memuat kalimat itu. Cari kata `Arunika`, `Jakarta`, `konstruksi`, dan `ISO` di `frontend/js/content.js` untuk memastikan tidak ada yang tertinggal.

### Mengganti warna

Warna merek ada di bagian **WARNA MEREK** pada `frontend/js/variabel.js`, ditulis sebagai kode `#rrggbb`:

| Variabel | Dipakai untuk |
|---|---|
| `colorPrimary` | Warna utama (navy): teks utama, bagian gelap, `theme-color` ponsel, latar logo |
| `colorPrimaryDeep`, `colorPrimaryMid`, `colorPrimarySoft` | Varian lebih gelap (footer), menengah (kartu proyek), dan lebih terang (kartu berita) |
| `colorAccent` | Aksen: tombol, ikon, garis penanda, matahari pada ilustrasi |
| `colorAccentDark` | Aksen saat tombol disorot kursor |
| `colorAccentPale` | Aksen sangat pucat: latar pita "konten contoh" |
| `colorAccentInk` | Aksen untuk **teks** di latar terang (harus gelap) |
| `colorPrimaryGlow`, `colorPrimaryDim`, `colorPrimaryBright` | Ujung gradasi bagian atas halaman, bagian angka, dan kartu proyek |
| `colorAccentLight`, `colorAccentBorder`, `colorAccentDeep` | Garis fokus keyboard, garis pita, teks pita |
| `colorSky`, `colorSkyFar`, `colorWindow` | Langit, gedung latar belakang, dan jendela menyala pada ilustrasi |

Setelah mengubah, jalankan `scripts\terapkan-variabel.ps1`. Skrip itu:

- menolak nilai yang bukan `#rrggbb` (6 digit),
- **menghitung kontras** dan menolak pasangan yang membuat teks sulit dibaca (di bawah 4,5 banding 1, standar WCAG AA), misalnya teks navy di atas tombol aksen. Pesannya menyebut variabel yang perlu diubah, dan tidak ada berkas yang berubah,
- menulis warna ke `frontend/css/style.css`, `frontend/404.html`, logo, favicon, `theme-color`, dan `frontend/site.webmanifest`.

**Penting:** warna pendamping (11 variabel terakhir di tabel) **tidak dihitung otomatis dari warna utama**. Percobaan rumus campuran meleset hingga 37 tingkat dari warna bawaan, jadi nilainya dibuat eksplisit. Saat mengganti `colorPrimary` atau `colorAccent`, setel juga pendampingnya agar serasi (sedikit lebih terang atau lebih gelap dari yang sejenis). Bila lupa, tampilan tetap berfungsi tetapi gradasi dan ilustrasi masih bernuansa warna lama.

Jangan mengedit blok di antara `/*MEREK-MULAI*/` dan `/*MEREK-SELESAI*/` di `frontend/css/style.css` dan `frontend/404.html`: isinya ditulis ulang oleh skrip dan perubahan manual hilang.

## Cara mengganti isi lainnya

Hampir semua isi website kini ada di **`frontend/js/variabel.js`**, termasuk daftar berikut. Buka berkas itu dengan editor teks (Notepad, VS Code, dan sejenisnya), lalu cari bagian **"ISI DAFTAR"**:

| Bagian di halaman | Awalan variabel | Jumlah slot |
|---|---|---|
| Visi | `visionId`, `visionEn` | 1 |
| Misi | `mission1…6` | 6 |
| Bidang usaha (lini bisnis) | `service1…8` | 8, tiap bidang punya 5 butir (`Item1…5`) |
| Portofolio (proyek) | `project1…12` | 12, tiap proyek punya 4 paragraf rincian (`Detail1…4`) |
| Dipercaya oleh | `client1…12` | 12 |
| Kata klien kami | `testimony1…6` | 6 |
| Tim manajemen | `member1…8` | 8 |
| Kabar terbaru (berita) | `news1…6` | 6, tiap berita punya 5 paragraf (`Body1…5`) |
| Lowongan karir | `career1…8` | 8, tiap lowongan punya 5 persyaratan (`Req1…5`) |

Aturan yang perlu diingat:

1. **Dua bahasa berdampingan.** Nama berakhiran `Id` adalah bahasa Indonesia dan `En` bahasa Inggris, misalnya `service1TitleId` dan `service1TitleEn`. Bila hanya satu bahasa yang diisi, bahasa lain memakai teks yang sama.
2. **Mengubah** = ganti teks di dalam tanda kutip. Pakai tanda kutip ganda `"..."`. Untuk kutipan di dalam teks gunakan `“ ”` atau `’`, bukan tanda kutip ganda lurus.
3. **Menghapus** = kosongkan judul (atau teks utama) slot itu menjadi `""`. Slot yang kosong tidak tampil. Bila seluruh slot sebuah bagian kosong, bagian itu dan tautan menunya hilang otomatis.
4. **Menambah** = isi slot kosong berikutnya. Teks boleh memakai `{name}`, `{short}`, `{city}`, dan `{year}`.
5. Jangan hapus koma di akhir baris, dan jangan menambah baris variabel baru. Isi saja yang sudah tersedia.

Setelah menyimpan, **muat ulang** halaman di browser. Daftar tidak memerlukan `scripts\terapkan-variabel.ps1`.

### Mengisi tiap bagian

| Ingin mengganti | Variabel |
|---|---|
| Satu bidang usaha | `serviceNCode` (kode unik huruf kecil), `serviceNIcon`, `serviceNTitle`, `serviceNShort` (nama pendek untuk tombol filter), `serviceNDesc`, `serviceNItem1…5` |
| Satu proyek | `projectNService` (isi dengan `serviceNCode` yang sesuai), `projectNIcon`, `projectNImage` (foto), `projectNTitle`, `projectNDesc`, `projectNLocation`, `projectNYear` (angka), `projectNClient`, `projectNDetail1…4` |
| Satu testimoni | `testimonyNQuote`, `testimonyNName`, `testimonyNRole`, `testimonyNCompany` |
| Satu anggota tim | `memberNName`, `memberNInitials`, `memberNPhoto`, `memberNRole`, `memberNBio` |
| Satu berita | `newsNCode` (kode unik), `newsNDate` (`"2026-12-01"`), `newsNIcon`, `newsNCategory`, `newsNTitle`, `newsNExcerpt`, `newsNBody1…5` |
| Satu lowongan karir | `careerNTitle` (posisi), `careerNDept` (divisi), `careerNLocation` (lokasi), `careerNType` (jenis kerja), `careerNReq1…5` (persyaratan) |

Contoh mengganti bidang usaha pertama:

```js
service1TitleId: "Katering Acara",
service1TitleEn: "Event Catering",
service1Item1Id: "Prasmanan",
service1Item1En: "Buffet",
```

Catatan khusus:

- **Tombol filter proyek** dibuat otomatis dari bidang usaha yang punya proyek. Bila semua proyek berada di satu bidang usaha, tombol filter tidak ditampilkan.
- **Tombol "Lihat rincian"** pada sebuah proyek muncul bila minimal satu `projectNDetail` terisi.
- **Pilihan layanan di formulir** dan **daftar layanan di footer** mengikuti bidang usaha yang terisi.
- Mengganti `serviceNCode` berarti `projectNService` yang memakainya juga harus diganti, kalau tidak proyek itu tampil tanpa kategori.

### Yang masih diedit di `frontend/js/content.js`

FAQ, paragraf profil, linimasa, nilai-nilai, dan sertifikasi masih diisi di **`frontend/js/content.js`**. Teks dua bahasa di sana ditulis berdampingan:

```js
title: { id: "Konstruksi & Infrastruktur", en: "Construction & Infrastructure" }
```

| Ingin mengganti | Cari di `content.js` |
|---|---|
| Profil, linimasa, nilai, sertifikasi | `about` |
| FAQ | `faq` |

Menghapus bagian di sana = kosongkan daftarnya (misalnya `faq: []`). Bagian dan tautan menunya otomatis hilang.

### Foto

Taruh file di `frontend/assets/img/`, lalu isi alamatnya di `frontend/js/variabel.js`:

```js
project1Image: "assets/img/gedung-bahari.jpg",   // foto proyek 1
member1Photo: "assets/img/bagas.jpg",            // foto anggota tim 1
```

Tanpa foto, website menampilkan gambar pengganti bergradasi dan inisial nama. Kompres foto dulu (lebar sekitar 1200 px, di bawah 300 KB) agar halaman tetap cepat.

### Daftar ikon

Ikon pada `icon: "..."` harus salah satu nama berikut.

**Umum:** `building-2` `zap` `cpu` `truck` `package` `briefcase` `map-pin` `phone` `mail` `clock` `calendar` `calendar-check` `globe` `users` `target` `eye` `heart` `handshake` `lightbulb` `leaf` `hard-hat` `shield-check` `award` `badge-check` `factory` `store` `layers` `hammer` `server` `network` `boxes` `ship` `warehouse` `sun` `plug` `route` `scale` `trending-up` `folder-check` `file-text` `graduation-cap` `settings` `chart-line` `star` `check` `circle-check`

**Media sosial** (untuk `company.social`): `linkedin` `instagram` `facebook` `youtube` `x` `tiktok`

Butuh ikon lain? Ambil dari [lucide.dev](https://lucide.dev) dan tambahkan ke kumpulan ikon di bagian atas `frontend/index.html` dengan format `<symbol id="i-nama-ikon" viewBox="0 0 24 24">…</symbol>`.

## Memasang fitur kontak

Nomor, email, dan alamat ada di `frontend/js/variabel.js`. Pengaturan lanjutan (formulir, pesan WhatsApp, peta tersemat) juga ada di `frontend/js/variabel.js`.

### WhatsApp

Di `frontend/js/variabel.js`:

```js
whatsappNumber: "628120000000",        // format internasional, tanpa +, spasi, atau tanda hubung (0812… → 62812…)
whatsappDisplay: "+62 812-0000-0000",  // tampilan di halaman
```

Pesan awalnya ada di `whatsappMessageId` dan `whatsappMessageEn` pada `frontend/js/variabel.js` (boleh memakai `{name}`). Kosongkan `whatsappNumber` untuk menyembunyikan tombol WhatsApp.

### Peta Google Maps

Isi `mapQuery` di `frontend/js/variabel.js` dengan alamat atau nama tempat yang dikenali Google Maps, misalnya `"Menara Arunika, Jl. Jenderal Sudirman, Jakarta"`. Tombol **Petunjuk arah** memakai alamat yang sama.

Untuk lokasi yang lebih tepat: buka Google Maps → cari lokasi → **Bagikan** → **Sematkan peta** → salin alamat di dalam `src="…"` ke `mapEmbedUrl` di `frontend/js/variabel.js`.

### Formulir pesan

Website ini statis (tidak punya server), jadi pengiriman pesan membutuhkan salah satu dari dua cara:

| Cara | Pengaturan | Hasil |
|---|---|---|
| **Tanpa layanan (bawaan)** | `formEndpoint` dibiarkan kosong | Aplikasi email pengunjung terbuka dengan pesan yang sudah terisi. Pengunjung harus menekan Kirim sendiri |
| **Layanan formulir (disarankan)** | Isi `formEndpoint` | Pesan terkirim langsung ke email Anda tanpa pengunjung membuka aplikasi email |

Layanan gratis yang cocok:

- **[Web3Forms](https://web3forms.com)**: daftar dengan email Anda, ambil *Access Key*, lalu isi di `frontend/js/variabel.js`:
  ```js
  formEndpoint: "https://api.web3forms.com/submit",
  formAccessKey: "KUNCI-ANDA",
  ```
- **[Formspree](https://formspree.io)**: buat formulir, salin alamat endpoint-nya, lalu isi:
  ```js
  formEndpoint: "https://formspree.io/f/xxxxxxxx",
  formAccessKey: "",
  ```

Formulir sudah dilengkapi validasi, perlindungan sederhana terhadap bot, dan pesan sukses atau gagal dalam dua bahasa. **Uji dengan mengirim satu pesan sungguhan** setelah mengisi endpoint.

## Mengubah tampilan

Warna merek diganti lewat variabel di `frontend/js/variabel.js` (lihat [Mengganti warna](#mengganti-warna)), bukan dengan mengedit `frontend/css/style.css`. Font, jarak, dan radius sudut ada di blok `:root` bagian atas `frontend/css/style.css` dan boleh diedit langsung.

Warna logo dan favicon ikut variabel warna (bentuknya tetap). Logo ada di `frontend/assets/logo.svg` dan `frontend/assets/favicon.svg`. Untuk memakai logo perusahaan Anda sendiri, ganti berkasnya (SVG atau PNG, bila PNG sesuaikan nama file di `frontend/index.html` dan `content.js`).

## Daftar periksa sebelum publikasi

> **Memakai server dengan halaman admin?** Semua langkah di bawah dikerjakan lewat menu admin (bukan dengan mengedit `frontend/js/variabel.js` atau menjalankan `scripts\terapkan-variabel.ps1`): isi identitas dan kontak di **Identitas perusahaan** dan **Kontak dan alamat**, warna di **Warna dan tampilan**, serta daftar klien, proyek, tim, berita, dan lowongan di menu masing-masing. Judul tab, pratinjau tautan, `frontend/robots.txt`, `frontend/sitemap.xml`, dan halaman 404 ikut otomatis. Lihat `docs/Manual-Operasional.pdf`. Daftar ini berlaku penuh untuk **jalur website statis**.

- [ ] Isi **semua variabel di `frontend/js/variabel.js`** (nama, tahun berdiri, kota, slogan, deskripsi, alamat website, telepon, email, WhatsApp, alamat kantor, media sosial, jam kerja), lalu jalankan `scripts\terapkan-variabel.ps1`
- [ ] Coba klik tombol WhatsApp, telepon, email, dan Petunjuk arah
- [ ] Sesuaikan **warna merek** di `frontend/js/variabel.js` dengan identitas perusahaan, lalu jalankan `scripts\terapkan-variabel.ps1`
- [ ] Hapus atau ganti **klien, testimoni, proyek, angka pencapaian, sertifikasi, dan nama tim** yang fiktif. Mencantumkan klien atau sertifikat yang tidak benar bisa menimbulkan masalah hukum
- [ ] Ganti atau kosongkan lowongan karir di `frontend/js/variabel.js` bagian LOWONGAN KARIR (`careerNTitle` dikosongkan = lowongan hilang), lalu cek tujuan tombol Lamar (`careersEmail` di `variabel.js`)
- [ ] Ganti berita contoh dengan berita asli, atau kosongkan `news: []`
- [ ] Pasang layanan formulir (Web3Forms atau Formspree) dan **uji kirim satu pesan**
- [ ] Ganti logo dan favicon
- [ ] Pastikan pita "konten contoh" mati: `sampleNotice: false` di `frontend/js/variabel.js` (sudah `false` secara bawaan; di admin: menu **Warna dan tampilan**)
- [ ] Judul, deskripsi, `canonical`, `hreflang`, `og:`, `frontend/robots.txt`, `frontend/sitemap.xml`, `frontend/site.webmanifest`, dan `frontend/404.html` **tidak perlu diedit manual**. Semuanya diisi `scripts\terapkan-variabel.ps1` dari `variabel.js`. Pratinjau tautan hanya satu bahasa (Indonesia), karena WhatsApp dan mesin pencari tidak menjalankan JavaScript
- [ ] Ganti `frontend/assets/icon-192.png`, `icon-512.png`, `apple-touch-icon.png` dengan logo perusahaan (ukuran persis 192, 512, dan 180 px)
- [ ] Buat gambar pratinjau `frontend/assets/og-image.png` (1200 × 630 px) dan unggah bersama website
- [ ] Isi `brochureUrl` di `frontend/js/variabel.js` bila ada file company profile PDF (taruh di `frontend/assets/`)
- [ ] Baca ulang kedua bahasa. Terjemahan sebaiknya diperiksa oleh penutur asli
- [ ] Buka di ponsel dan di komputer, lalu coba ganti bahasa

## Cara mempublikasikan

Buat paketnya dengan `scripts\buat-paket.ps1` (lihat di atas), lalu unggah **isi** ZIP ke salah satu layanan berikut. Halaman `frontend/404.html` dikenali otomatis oleh Netlify, Cloudflare Pages, GitHub Pages, dan kebanyakan hosting.

| Layanan | Biaya | Catatan |
|---|---|---|
| [Netlify](https://www.netlify.com) | Gratis | Tarik folder ke halaman Netlify Drop, langsung online |
| [Cloudflare Pages](https://pages.cloudflare.com) | Gratis | Cepat, mendukung domain sendiri |
| [GitHub Pages](https://pages.github.com) | Gratis | Cocok bila kode disimpan di GitHub |
| Hosting lokal (cPanel) | Berbayar | Unggah isi folder ke `public_html` lewat File Manager atau FTP |

Untuk memakai alamat sendiri seperti `www.namaperusahaan.co.id`, beli domain di penyedia domain (misalnya Niagahoster, Rumahweb, atau Cloudflare Registrar), lalu arahkan ke layanan hosting di atas. Penyedia hosting biasanya menyediakan panduannya.

## Keterbatasan yang perlu diketahui

- **Konten dimuat lewat JavaScript.** Google dapat membacanya, tetapi pratinjau tautan di WhatsApp atau Facebook hanya membaca judul dan deskripsi statis di `frontend/index.html`. Itu sebabnya bagian tersebut perlu diedit manual.
- **Satu halaman panjang.** Cocok untuk profil perusahaan sampai sekitar belasan bagian. Bila konten sudah sangat banyak, pertimbangkan halaman terpisah per layanan.
- **Perubahan isi dilakukan dengan mengedit file.** Belum ada panel admin. Lihat `docs/roadmap.md` untuk ide pengembangan.
- **Peta memerlukan internet** karena memuat Google Maps.
- **Bergantung pada JavaScript.** Bila JavaScript dimatikan di browser, pengunjung hanya melihat pesan untuk mengaktifkannya.

## Lisensi pihak ketiga

- Ikon umum: [Lucide](https://lucide.dev), lisensi ISC.
- Ikon media sosial: [Simple Icons](https://simpleicons.org), lisensi CC0.
- Logo dan ilustrasi hero dibuat khusus untuk contoh ini dan bebas dipakai.
