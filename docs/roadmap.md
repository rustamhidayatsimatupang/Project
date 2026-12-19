# Rencana & Konsep — Website Profil Perusahaan

Dokumen ini menjelaskan **apa yang dibangun, mengapa dirancang seperti ini, dan apa yang bisa dikembangkan berikutnya.** Untuk cara memakai dan mengganti isi, lihat [README.md](README.md).

## 1. Tujuan

Website profil perusahaan yang memuat tiga hal utama:

1. **Informasi perusahaan**: profil, sejarah, visi, misi, nilai, tim, legalitas.
2. **Bidang usaha (line of business)**: apa saja yang ditawarkan dan hasil kerjanya.
3. **Informasi kontak**: alamat, telepon, email, WhatsApp, jam kerja, peta, formulir.

Ditambah beberapa bagian yang membangun kepercayaan calon klien dan mitra (lihat bagian 4).

**Status:** versi kedua selesai (sudah disempurnakan dan dijalankan), berisi **contoh data** untuk perusahaan fiktif *PT Arunika Daya Persada*. Isi perlu diganti dengan data asli sebelum dipublikasikan.

**Penyempurnaan pada versi kedua** (berdasarkan audit aksesibilitas dan pengujian di browser):

| Penyempurnaan | Alasan |
|---|---|
| Server lokal (`scripts\jalankan.bat`) dan pembuat paket ZIP (`scripts\buat-paket.ps1`) | Menjalankan dan mempublikasikan tanpa Node.js atau Python |
| Semua tombol dan tautan minimal 44 px | Nyaman disentuh di ponsel (sebelumnya 29 elemen lebih kecil) |
| Tombol *kembali ke atas* dan bilah progres membaca | Halaman sangat panjang (sekitar 22.000 px di ponsel) |
| Filter proyek per bidang usaha dan jendela rincian tiap proyek | Portofolio lebih mudah dijelajahi, ada ajakan menuju formulir |
| Nama tombol yang spesifik untuk pembaca layar ("Lamar: Site Engineer") | Sebelumnya tiga tombol "Lamar" terdengar sama persis |
| Halaman 404, `robots.txt`, `sitemap.xml`, `canonical`, `hreflang`, manifest, ikon aplikasi | Kelengkapan yang diharapkan hosting dan mesin pencari |
| Tampilan cetak / PDF yang terbaca | Profil perusahaan sering dicetak. Versi awal membuat teks putih di atas kertas putih |
| Fokus keyboard kembali ke tombol pemicu setelah jendela ditutup | Pengguna keyboard tidak kehilangan posisi |

## 2. Struktur halaman

Satu halaman panjang dengan menu yang melompat ke tiap bagian, dalam dua bahasa (Indonesia dan Inggris, pilih lewat tombol **ID / EN**).

| # | Bagian | Isi |
|---|---|---|
| 1 | Hero | Slogan, ajakan bertindak, ilustrasi |
| 2 | **Tentang Kami** | Profil, jejak perjalanan, visi, misi, enam nilai, legalitas dan sertifikasi |
| 3 | Angka Pencapaian | Tahun pengalaman (otomatis), proyek, klien, jumlah tenaga |
| 4 | **Bidang Usaha** | Enam kartu: Konstruksi, Energi, Teknologi Informasi, Logistik, Perdagangan, Konsultansi |
| 5 | Proyek & Klien | Enam proyek, deretan klien, tiga testimoni |
| 6 | Tim Manajemen | Empat pimpinan |
| 7 | Berita | Tiga artikel, dibuka dalam jendela baca |
| 8 | Karir | Tiga lowongan, tombol Lamar mengirim email |
| 9 | FAQ | Enam pertanyaan umum |
| 10 | **Kontak** | Alamat, telepon, email, WhatsApp, jam kerja, media sosial, formulir, peta, petunjuk arah |
| 11 | Footer | Tautan cepat, daftar layanan, kontak |
| – | Tombol WhatsApp | Melayang di pojok kanan bawah |

## 3. Keputusan teknis dan alasannya

| Keputusan | Alasan |
|---|---|
| **HTML, CSS, JavaScript biasa**, tanpa framework dan tanpa proses build | Bisa dibuka dengan klik dua kali, bisa dipasang di hosting mana pun, dan tidak ada yang perlu diinstal. Komputer ini pun belum memiliki Node.js atau Python |
| **Semua teks dan data terpisah dari kode tampilan**: `js/variabel.js` (nama, kontak, alamat, domain, media sosial) dan `js/content.js` (layanan, proyek, berita, FAQ) | Mengganti isi tidak menyentuh kode tampilan, jadi risiko merusak halaman kecil |
| **Data yang paling sering berubah ditulis sekali** di `js/variabel.js`, dipakai lewat penanda `{name}`, `{short}`, `{city}`, dan lainnya | Nama perusahaan sebelumnya tertulis berulang di puluhan kalimat dan enam berkas. Mengganti nama berarti mencari dan mengganti di banyak tempat, dan mudah ada yang tertinggal |
| **Warna merek, pengaturan (bahasa awal, formulir, peta, brosur), teks hero, visi, dan angka pencapaian** juga variabel. Warna ditulis ke blok bertanda di CSS dan ke logo/favicon | Mengganti identitas visual tidak lagi berarti mencari hex di CSS. Skrip hanya memeriksa bentuk kode warna (`#rrggbb`) dan tidak membatasi pilihan. Warna pendamping tetap eksplisit karena rumus turunan meleset hingga 37 tingkat |
| **Hampir seluruh teks antarmuka, label formulir, halaman 404, tata letak, warna status, nama berkas logo, pengaturan mesin pencari, serta daftar misi, bidang usaha, proyek, klien, testimoni, tim, dan berita** juga variabel (sekitar 920 nilai di `js/variabel.js`), supaya satu template melayani banyak website | Daftar ditulis sebagai variabel bernomor (mis. `service1TitleId`) dengan slot tetap. Slot kosong tidak tampil, dan menambah item = mengisi slot berikutnya. Hanya lowongan, FAQ, profil, linimasa, nilai, dan sertifikasi yang tetap di `js/content.js` |
| **Skrip penyelaras** `scripts/terapkan-variabel.ps1` untuk berkas yang dibaca tanpa JavaScript (pratinjau tautan, sitemap, manifest, 404) | Berkas itu tidak bisa membaca `variabel.js`. Skrip menolak masukan yang salah tanpa mengubah berkas, dan `buat-paket.ps1` menolak membuat ZIP bila belum sinkron |
| **Teks dua bahasa ditulis berdampingan** (`{ id: "…", en: "…" }`) | Terjemahan mudah dicek bersebelahan dan tidak ada yang tertinggal |
| **Bahasa awal: Indonesia**, lalu ingat pilihan pengunjung | Bahasa browser tidak dipakai sebagai patokan karena banyak pengguna di Indonesia memakai browser berbahasa Inggris |
| **Ikon ditanam di halaman** (sprite SVG) | Tidak bergantung pada internet atau layanan lain saat website berjalan |
| **Meta judul dan Open Graph ditulis statis** di `index.html` | Pratinjau tautan di WhatsApp, LinkedIn, dan Facebook tidak menjalankan JavaScript |
| **Formulir lewat layanan pihak ketiga** (Web3Forms atau Formspree), dengan cadangan `mailto:` | Website statis tidak punya server untuk menerima pesan |
| **Peta Google Maps disematkan**, ditambah tombol *Petunjuk arah* | Tombol arah tetap berfungsi walau peta gagal dimuat |
| **Font bawaan sistem** | Cepat dan tidak ada unduhan font. Tampilan sedikit berbeda antar perangkat |
| **Warna biru tua dan amber** | Kesan korporat yang tenang, amber mengacu pada "Arunika" (fajar) |
| **Aksesibilitas dasar**: tautan lewati ke konten, fokus keyboard terlihat, label formulir, pengurangan gerakan, kontras teks | Dapat dipakai pengguna keyboard dan pembaca layar |

## 4. Ide tambahan

### Sudah dimasukkan

1. **Legalitas dan sertifikasi** (NIB, ISO, SBU). Klien korporat dan panitia tender biasanya memeriksanya lebih dulu.
2. **Pita "konten contoh".** Mencegah klien, testimoni, atau sertifikat fiktif ikut terpublikasi tanpa sengaja. Dimatikan dengan satu baris pengaturan.
3. **Pilihan "layanan yang diminati" di formulir**, dan tombol *Konsultasikan* di tiap kartu layanan mengisinya otomatis. Pesan masuk sudah terarah ke divisi yang tepat.
4. **Pratinjau tautan** (Open Graph) dan data terstruktur untuk Google, sehingga tautan yang dibagikan tampil dengan judul dan gambar.
5. **Tombol unduh Company Profile (PDF)** yang muncul otomatis begitu alamat file diisi. Dokumen ini sering diminta untuk tender dan penawaran.
6. **Tahun pengalaman dihitung otomatis** dari tahun berdiri, jadi tidak ketinggalan zaman.
7. **Bagian yang dikosongkan hilang sendiri** beserta tautan menunya, misalnya bila belum ada lowongan.
8. **Perlindungan sederhana dari bot** pada formulir (kolom jebakan).

### Belum dikerjakan (tahap berikutnya)

| Ide | Manfaat | Catatan |
|---|---|---|
| ~~Panel admin / CMS~~ **(sudah dibuat)** | Staf non-teknis mengubah seluruh isi tanpa menyentuh kode | Dikerjakan sebagai halaman `/admin` buatan sendiri (FastAPI + PostgreSQL), bukan Decap CMS. Lihat `docs/Manual-Operasional.pdf` dan `docs/Manual-Instalasi.pdf` |
| **Halaman terpisah per layanan dan per artikel** | Peringkat di Google lebih baik, tautan bisa dibagikan satu per satu | Perlu dipecah menjadi banyak file HTML |
| **Statistik pengunjung** | Mengetahui bagian mana yang dibaca dan dari mana pengunjung datang | Google Analytics (gratis) atau Plausible (berbayar). Perlu banner persetujuan cookie |
| **Pesan formulir tersimpan di Google Sheets** | Daftar calon klien terkumpul rapi | Bisa disambungkan dari layanan formulir |
| **Halaman Kebijakan Privasi** | Formulir mengumpulkan data pribadi, sehingga relevan dengan UU Pelindungan Data Pribadi (UU No. 27 Tahun 2022) | Isinya sebaiknya ditinjau pihak hukum |
| **Mode gelap, live chat** | Kenyamanan baca dan respons lebih cepat | Live chat butuh orang yang menjaga |
| **Domain, hosting, dan email berdomain** | Alamat `www.namaperusahaan.co.id` dan email `nama@namaperusahaan.co.id` | Berbayar. Panduan singkat ada di README |

## 5. Yang perlu Anda siapkan

Untuk mengganti contoh dengan data asli:

- Nama lengkap dan nama pendek perusahaan, slogan, tahun berdiri
- Alamat, telepon, email, nomor WhatsApp, jam operasional, tautan media sosial
- Deskripsi profil, visi, misi, nilai perusahaan
- Daftar bidang usaha (nama, penjelasan singkat, tiga poin layanan)
- Proyek unggulan, nama klien yang **sudah mengizinkan** dicantumkan, dan testimoni asli
- Nama, jabatan, dan (bila ada) foto pimpinan
- Legalitas dan sertifikasi yang benar-benar dimiliki
- Logo, foto proyek, dan file company profile PDF
- Akun Web3Forms atau Formspree untuk formulir

## 6. Langkah berikutnya (urutan yang disarankan)

1. Ganti data contoh dengan data asli (`js/content.js`), ikuti daftar periksa di README.
2. Pasang layanan formulir dan **uji kirim satu pesan sungguhan**.
3. Ganti logo, favicon, dan gambar pratinjau `assets/og-image.png`.
4. Minta penutur asli memeriksa terjemahan Indonesia dan Inggris.
5. Publikasikan (Netlify, Cloudflare Pages, GitHub Pages, atau hosting sendiri), lalu hubungkan domain.
6. Setelah berjalan, pilih dari daftar "belum dikerjakan" sesuai kebutuhan.

## 7. Batasan dan catatan

- **Isi contoh bersifat fiktif.** Mencantumkan klien, testimoni, atau sertifikasi yang tidak benar bisa menimbulkan masalah hukum.
- **Konten dimuat lewat JavaScript.** Google dapat membacanya, tetapi pratinjau tautan hanya membaca judul dan deskripsi statis di `index.html`. Bagian itu perlu diedit manual saat nama perusahaan berubah.
- **Perubahan isi** bisa lewat halaman admin (perlu server dan database, lihat `docs/Manual-Instalasi.pdf`) atau, tanpa server, dengan mengedit `js/variabel.js`.
- **Satu halaman panjang** cukup untuk profil perusahaan dengan belasan bagian. Bila konten membesar, pertimbangkan beberapa halaman.
- **Peta butuh internet** karena memuat Google Maps.
