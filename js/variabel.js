/* =======================================================================
   variabel.js — DATA PERUSAHAAN YANG PALING SERING DIGANTI
   =======================================================================
   Nama perusahaan, kontak, alamat, alamat website, dan media sosial cukup
   ditulis SEKALI di sini. Semua bagian website memakainya.

   Cara memakai:
   1. Ganti nilai di dalam tanda kutip ("...") di bawah ini. Simpan file.
   2. Jalankan:  powershell -ExecutionPolicy Bypass -File tools\terapkan-variabel.ps1
      (menyelaraskan berkas yang tidak bisa membaca JavaScript: judul dan
      pratinjau tautan di index.html, 404.html, robots.txt, sitemap.xml,
      site.webmanifest, logo.svg).
   3. Muat ulang halaman di browser.

   Di teks pada js/content.js Anda bisa menulis penanda berikut, dan penanda itu
   otomatis diganti nilainya:
       {name}  nama lengkap     {brand} nama merek    {short} nama pendek
       {city}  kota             {year}  tahun berdiri {thisYear} tahun berjalan
       {website} {email} {phone}   dan nama lain di bawah ini.

   Aturan: tulis nilai dengan tanda kutip ganda "...", jangan hapus koma di
   akhir baris (kecuali baris terakhir), dan satu variabel per baris.
   Bila perlu tanda kutip ganda di dalam nilai, tulis \"

   Nama pasangan dua bahasa berakhiran Id (Indonesia) dan En (Inggris),
   misalnya navAboutId dan navAboutEn.

   Untuk memakai template ini bagi usaha lain: ubah SEMUA kelompok di bawah
   (identitas, kontak, warna, judul bagian, label), lalu isi daftar layanan,
   proyek, berita, dan seterusnya di js/content.js. Lihat README.md bagian
   "Memakai template ini untuk website lain".
   ======================================================================= */

window.VARIABEL = {

  /* ---- Nama perusahaan ---- */
  name: "PT Rustam Hidayat Simatupang",         // nama lengkap (judul halaman, footer, data untuk Google)
  brand: "Rustam Hidayat Simatupang",           // nama di header dan logo
  short: "RHS",                        // nama pendek di kalimat (berita, FAQ) dan di layar utama ponsel
  year: 1999,                              // tahun berdiri (dipakai juga untuk menghitung tahun pengalaman)
  city: "Jakarta",                         // kota kantor pusat (dipakai di kalimat)

  /* ---- Slogan = awal + aksen (aksen tampil berwarna di bagian paling atas halaman) ---- */
  sloganId: "Membangun Negeri dengan",
  sloganAccentId: "Daya dan Integritas",
  sloganEn: "Building the Nation with",
  sloganAccentEn: "Strength and Integrity",

  /* ---- Deskripsi singkat (muncul di Google dan pratinjau tautan). Boleh memakai {name}, {city}, {year} ---- */
  descId: "{name} adalah perusahaan multi-bidang usaha di {city} yang bergerak di konstruksi, energi, teknologi informasi, logistik, perdagangan, dan konsultansi bisnis sejak {year}.",
  descEn: "{name} is a diversified company based in {city}, active in construction, energy, information technology, logistics, trading, and business consulting since {year}.",

  /* ---- Alamat website final (harus diawali https:// dan diakhiri /) ---- */
  website: "https://www.rustamhidayatsimatupang.com/",

  /* ---- Kontak ---- */
  email: "rustamhidayatsimatupang10@gmail.com",       // email umum
  careersEmail: "rustamhidayatsimatupang10@gmail.com",   // tujuan tombol "Lamar"
  phone: "+62 21 5555 0100",               // telepon kantor
  whatsappNumber: "6282370716585",          // WhatsApp: format internasional, tanpa +, spasi, atau tanda hubung (0812... menjadi 62812...). Kosong = tombol WhatsApp disembunyikan
  whatsappDisplay: "+62 823-7071-6585",    // tampilan nomor WhatsApp di halaman

  /* ---- Alamat kantor ---- */
  street: "Menara Arunika Lt. 12, Jl. Jenderal Sudirman Kav. 99",
  locality: "Jakarta Selatan",             // kecamatan / kota
  region: "DKI Jakarta",                   // provinsi
  postalCode: "12190",
  mapQuery: "Jl. Jenderal Sudirman, Jakarta Selatan",   // alamat atau nama tempat untuk peta dan tombol Petunjuk arah

  /* ---- Media sosial (kosongkan nilainya "" untuk menyembunyikan salah satunya) ---- */
  linkedin: "https://www.linkedin.com/company/rustamhidayatsimatupang",
  instagram: "https://www.instagram.com/rhstam",
  facebook: "https://www.facebook.com/rustamhidayatsimatupang",
  youtube: "https://www.youtube.com/@rustamhidayatsimatupang",
  x: "",                                   // X (Twitter): isi alamat akun untuk menampilkannya
  tiktok: "",                              // TikTok: isi alamat akun untuk menampilkannya

  /* ---- Jam operasional (slot 1-5; kosongkan hari untuk menghapus baris) ---- */
  hours1DaysId: "Senin – Jumat",
  hours1DaysEn: "Monday – Friday",
  hours1TimeId: "08.00 – 17.00 WIB",
  hours1TimeEn: "08:00 – 17:00 WIB",
  hours2DaysId: "Sabtu",
  hours2DaysEn: "Saturday",
  hours2TimeId: "08.00 – 12.00 WIB",
  hours2TimeEn: "08:00 – 12:00 WIB",
  hours3DaysId: "Minggu & hari libur",
  hours3DaysEn: "Sunday & public holidays",
  hours3TimeId: "Tutup",
  hours3TimeEn: "Closed",
  hours4DaysId: "",
  hours4DaysEn: "",
  hours4TimeId: "",
  hours4TimeEn: "",
  hours5DaysId: "",
  hours5DaysEn: "",
  hours5TimeId: "",
  hours5TimeEn: "",

  /* =====================================================================
     WARNA MEREK  (kode warna 6 digit: #rrggbb)
     Setelah diubah, jalankan tools\terapkan-variabel.ps1. Skrip itu menolak pasangan warna
     yang membuat teks sulit dibaca (kontras di bawah standar WCAG AA, 4,5 banding 1).
     ===================================================================== */
  colorPrimary: "#0b1f3a",                 // warna utama (navy): teks utama, latar footer dan bagian gelap
  colorPrimaryDeep: "#071426",             // varian paling gelap (dasar ilustrasi, ujung gradien)
  colorPrimaryMid: "#12305a",              // varian menengah (kartu proyek, lingkaran inisial tim)
  colorPrimarySoft: "#1d3f6e",             // varian lebih terang (latar kartu berita)
  colorAccent: "#f5a524",                  // warna aksen (tombol, ikon, garis penanda)
  colorAccentDark: "#e0920f",              // aksen saat tombol disorot kursor
  colorAccentPale: "#fff3d9",              // aksen sangat pucat (latar pita contoh, bingkai)
  colorAccentInk: "#9a5b00",               // aksen untuk TEKS di latar terang (harus cukup gelap agar terbaca)

  /* Warna pendamping. Kalau Anda mengganti warna utama di atas, setel juga ini agar serasi
     (patokan: sedikit lebih terang atau lebih gelap dari warna utama/aksen yang sejenis). */
  colorPrimaryGlow: "#0d2a52",             // ujung gradasi bagian atas halaman (sedikit lebih terang dari colorPrimary)
  colorPrimaryDim: "#0a1b33",              // ujung gradasi bagian angka pencapaian (sedikit lebih gelap dari colorPrimary)
  colorPrimaryBright: "#1d4f8f",           // ujung gradasi kartu proyek dan lingkaran inisial (biru lebih cerah)
  colorAccentLight: "#ffd37a",             // aksen terang: garis fokus keyboard di latar gelap
  colorAccentBorder: "#f1dcae",            // garis tepi pita "konten contoh"
  colorAccentDeep: "#5f3a00",              // teks di atas pita "konten contoh" (harus gelap)
  colorSky: "#0d2342",                     // langit pada ilustrasi bagian atas halaman
  colorSkyFar: "#25497a",                  // gedung latar belakang pada ilustrasi
  colorWindow: "#ffd98a",                  // jendela menyala pada ilustrasi

  /* Warna netral (teks isi, garis, latar abu muda). Skrip menolak bila teks tidak terbaca di atas putih atau latar abu muda. */
  colorText: "#33415c",                    // teks isi paragraf
  colorMuted: "#52607a",                   // teks pelengkap (keterangan kecil)
  colorLine: "#dde4ef",                    // garis tepi kartu dan pemisah
  colorSurfaceAlt: "#f3f6fb",              // latar abu muda untuk bagian berselang-seling

  /* =====================================================================
     TAMPILAN
     ===================================================================== */
  fontFamily: "'Segoe UI', system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif",   // huruf. Nama font berspasi ditulis dengan tanda kutip tunggal '...'. Font harus sudah ada di perangkat pengunjung atau dimuat sendiri
  radius: "16px",                          // kebulatan sudut kartu (contoh: "4px" tegas, "16px" bulat, "24px" sangat bulat)

  /* =====================================================================
     PENGATURAN WEBSITE
     ===================================================================== */
  defaultLang: "id",                       // bahasa awal: "id" atau "en"
  sampleNotice: false,                     // true = tampilkan pita "konten contoh". Ubah ke false setelah data asli terpasang
  brochureUrl: "",                         // contoh: "assets/company-profile.pdf". Kosong = tombol unduh disembunyikan
  formEndpoint: "/api/contact",          // tujuan formulir. "/api/contact" = server website ini sendiri (pesan masuk ke menu Pesan masuk di admin). Bisa juga alamat Web3Forms/Formspree. Kosong = pesan dikirim lewat aplikasi email pengunjung
  formAccessKey: "",                       // khusus Web3Forms: isi Access Key Anda
  mapEmbedUrl: "",                         // opsional: alamat "src" dari Google Maps > Bagikan > Sematkan peta
  mapZoom: 15,                             // tingkat zoom peta (1 sampai 21)

  /* ---- Pesan awal WhatsApp (boleh memakai {name}) ---- */
  whatsappMessageId: "Halo {name}, saya ingin bertanya tentang layanan Anda.",
  whatsappMessageEn: "Hello {name}, I would like to ask about your services.",

  /* =====================================================================
     TEKS UTAMA DI BAGIAN ATAS HALAMAN
     ===================================================================== */
  heroEyebrowId: "Perusahaan multi-bidang usaha di {city}",
  heroEyebrowEn: "Diversified company based in {city}",
  heroLeadId: "Mitra terpercaya pemerintah dan sektor swasta dalam membangun infrastruktur, menghadirkan energi, dan menggerakkan bisnis, dengan layanan yang tepat waktu, aman, dan bertanggung jawab.",
  heroLeadEn: "A trusted partner to government and the private sector in building infrastructure, delivering energy, and moving business forward, with services that are on time, safe, and accountable.",
  heroBadgeId: "Bersertifikat ISO",       // lencana kedua di bawah tombol. Kosongkan "" untuk menyembunyikannya
  heroBadgeEn: "ISO certified",

  visionId: "Menjadi perusahaan multi-bidang usaha pilihan utama di Indonesia yang dikenal karena integritas, mutu, dan dampak positifnya bagi masyarakat.",
  visionEn: "To be Indonesia’s preferred diversified company, recognized for integrity, quality, and positive impact on society.",

  /* =====================================================================
     ANGKA PENCAPAIAN (4 kotak di bawah bagian "Tentang Kami")
     Kotak pertama menghitung otomatis "tahun pengalaman" dari tahun berdiri.
     ===================================================================== */
  statProjects: 350,                       // jumlah proyek diselesaikan
  statClients: 120,                        // jumlah klien dilayani
  statStaff: 480,                          // jumlah profesional/karyawan
  statSuffix: "+",                         // tanda setelah angka ("+" = "350+"). Kosongkan "" bila tidak perlu
  statYearsLabelId: "Tahun pengalaman",
  statYearsLabelEn: "Years of experience",
  statProjectsLabelId: "Proyek diselesaikan",
  statProjectsLabelEn: "Projects completed",
  statClientsLabelId: "Klien dilayani",
  statClientsLabelEn: "Clients served",
  statStaffLabelId: "Profesional bekerja bersama kami",
  statStaffLabelEn: "Professionals on our team",

  /* =====================================================================
     BAGIAN YANG DITAMPILKAN  (true = tampil, false = disembunyikan bersama tautan menunya)
     Bagian juga otomatis tersembunyi bila datanya di js/content.js dikosongkan.
     ===================================================================== */
  showStats: true,                         // angka pencapaian
  showProjects: true,                      // proyek, klien, dan testimoni
  showTeam: true,                          // tim manajemen
  showNews: true,                          // berita
  showCareers: true,                       // karir
  showFaq: true,                           // FAQ

  /* =====================================================================
     MENU NAVIGASI  (juga dipakai di bagian "Tautan cepat" pada footer)
     ===================================================================== */
  navAboutId: "Tentang",
  navAboutEn: "About",
  navServicesId: "Bidang Usaha",
  navServicesEn: "Business Lines",
  navProjectsId: "Proyek",
  navProjectsEn: "Projects",
  navTeamId: "Tim",
  navTeamEn: "Team",
  navNewsId: "Berita",
  navNewsEn: "News",
  navCareersId: "Karir",
  navCareersEn: "Careers",
  navFaqId: "FAQ",
  navFaqEn: "FAQ",
  navContactId: "Kontak",
  navContactEn: "Contact",

  /* =====================================================================
     TEKS TOMBOL DAN PENANDA UMUM
     ===================================================================== */
  ctaContactId: "Hubungi Kami",
  ctaContactEn: "Contact Us",                  // tombol di header dan layar utama
  ctaServicesId: "Lihat Bidang Usaha",
  ctaServicesEn: "Explore Our Business Lines", // tombol utama di layar utama
  ctaDownloadId: "Unduh Company Profile",
  ctaDownloadEn: "Download Company Profile",   // tombol unduh (muncul bila brochureUrl diisi)
  brandSubId: "Sejak {year}",
  brandSubEn: "Since {year}",                  // teks kecil di bawah nama merek
  heroChipYearId: "Sejak {year}",
  heroChipYearEn: "Since {year}",              // lencana pertama di layar utama
  heroImgAltId: "Ilustrasi matahari terbit di atas gedung, derek konstruksi, dan turbin angin",
  heroImgAltEn: "Illustration of a sunrise over buildings, a construction crane, and a wind turbine",   // deskripsi gambar untuk pembaca layar
  sampleNoticeId: "Konten contoh — ganti dengan data perusahaan Anda sebelum dipublikasikan.",
  sampleNoticeEn: "Sample content — replace it with your company’s data before publishing.",
  footerRightsId: "© {thisYear} {name}. Seluruh hak cipta dilindungi.",
  footerRightsEn: "© {thisYear} {name}. All rights reserved.",

  /* =====================================================================
     JUDUL TIAP BAGIAN  (eyebrow = tulisan kecil di atas judul; lead = kalimat pembuka di bawahnya)
     ===================================================================== */
  aboutEyebrowId: "Tentang Kami",
  aboutEyebrowEn: "About Us",
  aboutTitleId: "Berakar di {city}, Bekerja untuk Seluruh Negeri",
  aboutTitleEn: "Rooted in {city}, Working for the Whole Country",

  servicesEyebrowId: "Bidang Usaha",
  servicesEyebrowEn: "Business Lines",
  servicesTitleId: "Enam Bidang Usaha, Satu Standar Mutu",
  servicesTitleEn: "Six Business Lines, One Standard of Quality",
  servicesLeadId: "Dari lapangan proyek hingga ruang server, setiap divisi bekerja dengan standar keselamatan dan mutu yang sama.",
  servicesLeadEn: "From the construction site to the server room, every division works to the same safety and quality standards.",

  projectsEyebrowId: "Proyek & Klien",
  projectsEyebrowEn: "Projects & Clients",
  projectsTitleId: "Portofolio Pilihan",
  projectsTitleEn: "Selected Portfolio",
  projectsLeadId: "Sebagian proyek yang telah kami selesaikan bersama klien dari sektor pemerintah dan swasta.",
  projectsLeadEn: "A selection of projects we have completed with clients from the public and private sectors.",

  teamEyebrowId: "Tim Manajemen",
  teamEyebrowEn: "Leadership Team",
  teamTitleId: "Dipimpin Praktisi Berpengalaman",
  teamTitleEn: "Led by Seasoned Practitioners",
  teamLeadId: "Para direktur kami membawa puluhan tahun pengalaman dari lapangan dan ruang rapat.",
  teamLeadEn: "Our directors bring decades of experience from the field and the boardroom.",

  newsEyebrowId: "Berita & Artikel",
  newsEyebrowEn: "News & Articles",
  newsTitleId: "Kabar Terbaru dari {short}",
  newsTitleEn: "Latest from {short}",
  newsLeadId: "Pencapaian, proyek baru, dan kegiatan perusahaan.",
  newsLeadEn: "Achievements, new projects, and company activities.",

  careersEyebrowId: "Karir",
  careersEyebrowEn: "Careers",
  careersTitleId: "Bergabung Bersama Kami",
  careersTitleEn: "Join Our Team",
  careersLeadId: "Kami mencari orang yang jujur, mau belajar, dan peduli pada keselamatan.",
  careersLeadEn: "We look for people who are honest, eager to learn, and care about safety.",

  faqEyebrowId: "FAQ",
  faqEyebrowEn: "FAQ",
  faqTitleId: "Pertanyaan yang Sering Diajukan",
  faqTitleEn: "Frequently Asked Questions",
  faqLeadId: "Jawaban singkat untuk hal-hal yang paling sering ditanyakan calon klien dan mitra.",
  faqLeadEn: "Quick answers to what prospective clients and partners ask most.",

  contactEyebrowId: "Kontak",
  contactEyebrowEn: "Contact",
  contactTitleId: "Mari Bicarakan Kebutuhan Anda",
  contactTitleEn: "Let’s Talk About Your Needs",
  contactLeadId: "Tim kami siap menyusun penawaran atau menjawab pertanyaan teknis. Kami membalas dalam 1×24 jam kerja.",
  contactLeadEn: "Our team is ready to prepare a quotation or answer technical questions. We reply within one business day.",

  /* =====================================================================
     FORMULIR
     ===================================================================== */
  formMessagePlaceholderId: "Ceritakan kebutuhan Anda: lingkup pekerjaan, lokasi, dan perkiraan jadwal.",
  formMessagePlaceholderEn: "Tell us what you need: scope of work, location, and expected timeline.",
  formSuccessId: "Terima kasih! Pesan Anda sudah terkirim. Kami akan menghubungi Anda dalam 1×24 jam kerja.",
  formSuccessEn: "Thank you! Your message has been sent. We will get back to you within one business day.",
  formErrorId: "Maaf, pesan belum terkirim. Silakan coba lagi, atau hubungi kami lewat WhatsApp atau email.",
  formErrorEn: "Sorry, your message could not be sent. Please try again, or reach us by WhatsApp or email.",

  /* =====================================================================
     NEGARA DAN DATA UNTUK GOOGLE
     ===================================================================== */
  countryNameId: "Indonesia",              // ditampilkan di bawah alamat
  countryNameEn: "Indonesia",
  countryCode: "ID",                       // kode negara 2 huruf (ISO 3166), untuk data terstruktur Google
  localeId: "id-ID",                       // format tanggal dan angka saat bahasa Indonesia aktif (contoh lain: "id-ID")
  localeEn: "en-GB",                       // format tanggal dan angka saat bahasa Inggris aktif (contoh: "en-GB" = 1 December 2026, "en-US" = December 1, 2026, "en-SG", "en-MY")
  ogLocaleId: "id_ID",                     // penanda bahasa untuk pratinjau tautan, memakai garis bawah
  ogLocaleEn: "en_US",
  schemaType: "Organization",              // jenis usaha menurut schema.org, mis. "Organization", "LocalBusiness", "Corporation", "Store", "Restaurant", "EducationalOrganization"
  ogImage: "assets/og-image.png",          // gambar pratinjau saat tautan dibagikan (lebar 1200 x tinggi 630). Letaknya relatif dari folder website

  /* =====================================================================
     TEKS TOMBOL LAINNYA
     ===================================================================== */
  ctaConsultId: "Konsultasikan",
  ctaConsultEn: "Enquire now",              // tombol di kartu layanan
  ctaReadMoreId: "Baca selengkapnya",
  ctaReadMoreEn: "Read more",
  ctaApplyId: "Lamar",
  ctaApplyEn: "Apply",
  ctaDirectionsId: "Petunjuk arah",
  ctaDirectionsEn: "Get directions",
  ctaChatId: "Chat via WhatsApp",
  ctaChatEn: "Chat on WhatsApp",
  ctaToTopId: "Kembali ke atas",
  ctaToTopEn: "Back to top",
  ctaViewDetailsId: "Lihat rincian",
  ctaViewDetailsEn: "View details",

  /* =====================================================================
     TEKS UNTUK PEMBACA LAYAR DAN NAVIGASI
     ===================================================================== */
  skipLinkId: "Lewati ke konten utama",
  skipLinkEn: "Skip to main content",
  navLabelId: "Menu utama",
  navLabelEn: "Main menu",
  openMenuId: "Buka menu",
  openMenuEn: "Open menu",
  closeMenuId: "Tutup menu",
  closeMenuEn: "Close menu",
  langLabelId: "Pilih bahasa",
  langLabelEn: "Choose language",

  /* =====================================================================
     SUB-JUDUL DI DALAM BAGIAN
     ===================================================================== */
  aboutTimelineTitleId: "Jejak Perjalanan",
  aboutTimelineTitleEn: "Our Journey",
  aboutVisionTitleId: "Visi",
  aboutVisionTitleEn: "Vision",
  aboutMissionTitleId: "Misi",
  aboutMissionTitleEn: "Mission",
  aboutValuesTitleId: "Nilai-nilai yang Kami Pegang",
  aboutValuesTitleEn: "The Values We Hold",
  aboutCertTitleId: "Legalitas & Sertifikasi",
  aboutCertTitleEn: "Legal Status & Certifications",
  statsTitleId: "Angka pencapaian",
  statsTitleEn: "Key figures",
  projectsClientLabelId: "Klien",
  projectsClientLabelEn: "Client",
  projectsClientsTitleId: "Dipercaya oleh",
  projectsClientsTitleEn: "Trusted by",
  projectsTestimonialsTitleId: "Kata Klien Kami",
  projectsTestimonialsTitleEn: "What Our Clients Say",
  projectsRatingId: "Penilaian 5 dari 5 bintang",
  projectsRatingEn: "Rated 5 out of 5 stars",
  projectsFilterLabelId: "Saring proyek menurut bidang usaha",
  projectsFilterLabelEn: "Filter projects by business line",
  projectsFilterAllId: "Semua",
  projectsFilterAllEn: "All",
  projectsShowingId: "Menampilkan {n} proyek",
  projectsShowingEn: "Showing {n} projects",
  projectsEmptyId: "Belum ada proyek untuk bidang usaha ini.",
  projectsEmptyEn: "No projects for this business line yet.",
  projectsLocationLabelId: "Lokasi",
  projectsLocationLabelEn: "Location",
  projectsDialogCtaId: "Diskusikan proyek serupa",
  projectsDialogCtaEn: "Discuss a similar project",
  newsCloseId: "Tutup",
  newsCloseEn: "Close",
  careersSubjectPrefixId: "Lamaran:",
  careersSubjectPrefixEn: "Application:",
  careersGeneralId: "Tidak menemukan posisi yang sesuai? Kirim CV Anda ke",
  careersGeneralEn: "Can’t find a fitting role? Send your CV to",

  /* =====================================================================
     LABEL DI BAGIAN KONTAK DAN FOOTER
     ===================================================================== */
  contactAddressLabelId: "Alamat",
  contactAddressLabelEn: "Address",
  contactPhoneLabelId: "Telepon",
  contactPhoneLabelEn: "Phone",
  contactEmailLabelId: "Email",
  contactEmailLabelEn: "Email",
  contactWhatsappLabelId: "WhatsApp",
  contactWhatsappLabelEn: "WhatsApp",
  contactHoursLabelId: "Jam operasional",
  contactHoursLabelEn: "Opening hours",
  contactFollowLabelId: "Ikuti kami",
  contactFollowLabelEn: "Follow us",
  contactMapTitleId: "Peta lokasi kantor {name}",
  contactMapTitleEn: "Map of the {name} office location",
  footerQuickId: "Tautan cepat",
  footerQuickEn: "Quick links",
  footerServicesId: "Bidang Usaha",
  footerServicesEn: "Business lines",
  footerContactId: "Hubungi kami",
  footerContactEn: "Get in touch",

  /* =====================================================================
     FORMULIR: LABEL, KOLOM, DAN PESAN KESALAHAN
     ===================================================================== */
  formTitleId: "Kirim Pesan",
  formTitleEn: "Send a Message",
  formNameLabelId: "Nama lengkap",
  formNameLabelEn: "Full name",
  formNamePlaceholderId: "Nama Anda",
  formNamePlaceholderEn: "Your name",
  formEmailLabelId: "Email",
  formEmailLabelEn: "Email",
  formEmailPlaceholderId: "nama@perusahaan.com",
  formEmailPlaceholderEn: "name@company.com",
  formPhoneLabelId: "Telepon / WhatsApp",
  formPhoneLabelEn: "Phone / WhatsApp",
  formPhonePlaceholderId: "+62 8xx-xxxx-xxxx",
  formPhonePlaceholderEn: "+62 8xx-xxxx-xxxx",
  formOptionalId: "(opsional)",
  formOptionalEn: "(optional)",
  formServiceLabelId: "Layanan yang diminati",
  formServiceLabelEn: "Service of interest",
  formServiceGeneralId: "Pertanyaan umum",
  formServiceGeneralEn: "General inquiry",
  formMessageLabelId: "Pesan",
  formMessageLabelEn: "Message",
  formSubmitId: "Kirim Pesan",
  formSubmitEn: "Send Message",
  formSendingId: "Mengirim pesan…",
  formSendingEn: "Sending your message…",
  formMailtoNoteId: "Aplikasi email Anda sedang dibuka dengan pesan yang sudah terisi.",
  formMailtoNoteEn: "Your email app is opening with the message already filled in.",
  formMailtoLinkId: "Klik di sini jika tidak terbuka.",
  formMailtoLinkEn: "Click here if it does not open.",
  formErrRequiredId: "Wajib diisi.",
  formErrRequiredEn: "This field is required.",
  formErrEmailId: "Format email tidak valid.",
  formErrEmailEn: "Please enter a valid email address.",
  formErrShortId: "Pesan terlalu pendek (minimal {formMessageMinLength} karakter).",
  formErrShortEn: "Message is too short (at least {formMessageMinLength} characters).",
  formSubjectPrefixId: "Pesan dari website:",
  formSubjectPrefixEn: "Website message:",

  /* =====================================================================
     PERILAKU FORMULIR
     ===================================================================== */
  formMessageMinLength: 10,                // jumlah huruf minimum isi pesan (0 sampai 200)
  formShowPhone: true,                     // false = kolom telepon disembunyikan
  formShowService: true,                   // false = pilihan "Layanan yang diminati" disembunyikan

  /* =====================================================================
     HALAMAN 404 DAN PERINGATAN TANPA JAVASCRIPT
     (dituliskan ke 404.html dan index.html oleh tools\terapkan-variabel.ps1)
     ===================================================================== */
  notFoundTitleId: "Halaman tidak ditemukan",
  notFoundTitleEn: "Page not found",
  notFoundTextId: "Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.",
  notFoundTextEn: "The page you are looking for does not exist or has been moved.",
  notFoundHomeId: "Kembali ke Beranda",
  notFoundHomeEn: "Back to Home",
  notFoundContactId: "Hubungi Kami",
  notFoundContactEn: "Contact Us",
  noscriptId: "Halaman ini membutuhkan JavaScript. Silakan aktifkan JavaScript di browser Anda.",
  noscriptEn: "This page requires JavaScript. Please enable JavaScript in your browser.",

  /* =====================================================================
     TATA LETAK DAN WARNA STATUS
     ===================================================================== */
  containerWidth: "1160px",                // lebar maksimum isi halaman (600px sampai 2000px)
  headerHeight: "72px",                    // tinggi header (48px sampai 120px)
  colorFocus: "#1d4ed8",                   // garis tanda fokus keyboard dan kolom formulir yang aktif
  colorDanger: "#b42318",                  // teks kesalahan formulir (merah)
  colorDangerBg: "#fef3f2",                // latar pesan gagal
  colorDangerBorder: "#fecdca",            // garis pesan gagal
  colorSuccess: "#067647",                 // teks pesan berhasil (hijau)
  colorSuccessBg: "#ecfdf3",               // latar pesan berhasil
  colorSuccessBorder: "#abefc6",           // garis pesan berhasil
  colorWhatsapp: "#0f7d41",                // tombol WhatsApp melayang (teks di atasnya putih)
  colorWhatsappDark: "#0b6a36",            // tombol WhatsApp saat disorot

  /* =====================================================================
     FITUR TAMPILAN
     ===================================================================== */
  showLangSwitch: true,                    // false = tombol ID/EN disembunyikan dan website hanya memakai defaultLang
  showReadingProgress: true,               // false = bilah progres tipis di bawah header dimatikan
  showHeroArt: true,                       // false = gambar di sisi kanan layar utama dihilangkan (teks mengisi lebar penuh)
  heroImage: "",                           // contoh: "assets/img/hero.jpg". Terisi = menggantikan ilustrasi bawaan (gunakan foto lebar sekitar 1200 px)

  /* =====================================================================
     MESIN PENCARI
     ===================================================================== */
  allowIndexing: true,                     // false = website tidak boleh muncul di Google (cocok untuk versi percobaan)
  sitemapChangefreq: "monthly",            // seberapa sering isi berubah: always, hourly, daily, weekly, monthly, yearly, never
  sitemapPriority: "1.0",                  // 0.0 sampai 1.0

  /* =====================================================================
     BERKAS LOGO DAN IKON
     ===================================================================== */
  logoFile: "assets/logo.svg",             // logo di header, footer, dan halaman 404 (alamat relatif dari folder website)
  faviconFile: "assets/favicon.svg",       // ikon di tab browser (.svg, .png, atau .ico)
  appIconFile: "",                         // ikon aplikasi ponsel (PNG persegi, minimal 512x512). Kosong = pakai assets/icon-192.png, icon-512.png, dan apple-touch-icon.png bawaan


  /* #####################################################################
     ISI DAFTAR: MISI, BIDANG USAHA, PORTOFOLIO, KLIEN, TESTIMONI, TIM, BERITA
     Cara mengubah: ganti nilai di dalam tanda kutip. Mengosongkan nilai "" pada judul
     (atau teks utama) sebuah slot membuat slot itu TIDAK TAMPIL. Untuk menambah item,
     isi slot kosong berikutnya. Teks boleh memakai {name}, {short}, {city}, {year}.
     Pasangan dua bahasa berakhiran Id dan En.
     ##################################################################### */
  /*DAFTAR-MULAI*/

  /* =====================================================================
     MISI  (slot dikosongkan = tidak tampil)
     Ikon dan judul bagian ada di bagian "Sub-judul di dalam bagian". Teks boleh memakai {name}, {short}, {city}, {year}.
     ===================================================================== */
  mission1Id: "Menyelesaikan setiap proyek tepat mutu, tepat biaya, dan tepat waktu.",
  mission1En: "Deliver every project on quality, on budget, and on time.",
  mission2Id: "Menjadikan keselamatan dan kesehatan kerja sebagai prioritas yang tidak bisa ditawar.",
  mission2En: "Make occupational health and safety a non-negotiable priority.",
  mission3Id: "Mengembangkan talenta lokal melalui pelatihan dan jenjang karier yang jelas.",
  mission3En: "Develop local talent through training and clear career paths.",
  mission4Id: "Menerapkan praktik usaha yang bersih, transparan, dan ramah lingkungan.",
  mission4En: "Apply clean, transparent, and environmentally responsible business practices.",
  mission5Id: "",
  mission5En: "",
  mission6Id: "",
  mission6En: "",

  /* =====================================================================
     BIDANG USAHA / LINI BISNIS  (8 slot; judul dikosongkan = bidang tidak tampil)
     serviceNId: kode unik huruf kecil tanpa spasi (dipakai tombol filter proyek dan pilihan formulir).
     serviceNIcon: nama ikon (daftar ikon ada di README.md).
     serviceNTitle: judul kartu. serviceNShort: nama pendek untuk tombol filter proyek (kosong = pakai judul).
     serviceNDesc: deskripsi. serviceNItem1..5: butir layanan (kosong = tidak tampil).
     ===================================================================== */

  service1Code: "construction",
  service1Icon: "building-2",
  service1TitleId: "Konstruksi & Infrastruktur",
  service1TitleEn: "Construction & Infrastructure",
  service1ShortId: "Konstruksi",
  service1ShortEn: "Construction",
  service1DescId: "Pembangunan gedung, jalan, jembatan, dan fasilitas industri dengan manajemen proyek yang disiplin.",
  service1DescEn: "Building, road, bridge, and industrial facility construction with disciplined project management.",
  service1Item1Id: "Gedung & kawasan komersial",
  service1Item1En: "Buildings & commercial estates",
  service1Item2Id: "Jalan, jembatan & drainase",
  service1Item2En: "Roads, bridges & drainage",
  service1Item3Id: "Pabrik & pergudangan",
  service1Item3En: "Plants & warehousing",
  service1Item4Id: "",
  service1Item4En: "",
  service1Item5Id: "",
  service1Item5En: "",

  service2Code: "energy",
  service2Icon: "zap",
  service2TitleId: "Energi & Utilitas",
  service2TitleEn: "Energy & Utilities",
  service2ShortId: "Energi",
  service2ShortEn: "Energy",
  service2DescId: "Solusi kelistrikan dan energi terbarukan untuk industri, kawasan, dan fasilitas publik.",
  service2DescEn: "Electrical and renewable-energy solutions for industry, estates, and public facilities.",
  service2Item1Id: "Jaringan listrik & gardu",
  service2Item1En: "Power grids & substations",
  service2Item2Id: "PLTS atap dan terpusat",
  service2Item2En: "Rooftop & utility-scale solar",
  service2Item3Id: "Operasi & pemeliharaan",
  service2Item3En: "Operations & maintenance",
  service2Item4Id: "",
  service2Item4En: "",
  service2Item5Id: "",
  service2Item5En: "",

  service3Code: "it",
  service3Icon: "cpu",
  service3TitleId: "Teknologi Informasi",
  service3TitleEn: "Information Technology",
  service3ShortId: "Teknologi Informasi",
  service3ShortEn: "Information Technology",
  service3DescId: "Pengembangan sistem, infrastruktur jaringan, dan keamanan siber untuk mendukung transformasi digital.",
  service3DescEn: "System development, network infrastructure, and cybersecurity to support digital transformation.",
  service3Item1Id: "Aplikasi & sistem kustom",
  service3Item1En: "Custom applications & systems",
  service3Item2Id: "Jaringan & pusat data",
  service3Item2En: "Networks & data centers",
  service3Item3Id: "Keamanan siber & dukungan TI",
  service3Item3En: "Cybersecurity & IT support",
  service3Item4Id: "",
  service3Item4En: "",
  service3Item5Id: "",
  service3Item5En: "",

  service4Code: "logistics",
  service4Icon: "truck",
  service4TitleId: "Logistik & Distribusi",
  service4TitleEn: "Logistics & Distribution",
  service4ShortId: "Logistik",
  service4ShortEn: "Logistics",
  service4DescId: "Pengiriman barang darat dan laut, pergudangan, serta rantai pasok yang terpantau secara real-time.",
  service4DescEn: "Land and sea freight, warehousing, and supply chains monitored in real time.",
  service4Item1Id: "Angkutan darat & laut",
  service4Item1En: "Land & sea freight",
  service4Item2Id: "Pergudangan & fulfillment",
  service4Item2En: "Warehousing & fulfillment",
  service4Item3Id: "Pelacakan pengiriman",
  service4Item3En: "Shipment tracking",
  service4Item4Id: "",
  service4Item4En: "",
  service4Item5Id: "",
  service4Item5En: "",

  service5Code: "trading",
  service5Icon: "package",
  service5TitleId: "Perdagangan Umum",
  service5TitleEn: "General Trading",
  service5ShortId: "Perdagangan",
  service5ShortEn: "Trading",
  service5DescId: "Pengadaan material, peralatan industri, dan suku cadang dari pemasok terverifikasi dengan harga bersaing.",
  service5DescEn: "Procurement of materials, industrial equipment, and spare parts from verified suppliers at competitive prices.",
  service5Item1Id: "Material konstruksi",
  service5Item1En: "Construction materials",
  service5Item2Id: "Peralatan & suku cadang industri",
  service5Item2En: "Industrial equipment & spare parts",
  service5Item3Id: "Pengadaan korporat",
  service5Item3En: "Corporate procurement",
  service5Item4Id: "",
  service5Item4En: "",
  service5Item5Id: "",
  service5Item5En: "",

  service6Code: "consulting",
  service6Icon: "briefcase",
  service6TitleId: "Konsultansi Bisnis",
  service6TitleEn: "Business Consulting",
  service6ShortId: "Konsultansi",
  service6ShortEn: "Consulting",
  service6DescId: "Pendampingan studi kelayakan, perizinan, dan perbaikan proses agar bisnis Anda tumbuh lebih sehat.",
  service6DescEn: "Support with feasibility studies, licensing, and process improvement so your business grows healthier.",
  service6Item1Id: "Studi kelayakan & perencanaan",
  service6Item1En: "Feasibility studies & planning",
  service6Item2Id: "Perizinan & kepatuhan",
  service6Item2En: "Licensing & compliance",
  service6Item3Id: "Optimasi proses bisnis",
  service6Item3En: "Business process optimization",
  service6Item4Id: "",
  service6Item4En: "",
  service6Item5Id: "",
  service6Item5En: "",

  service7Code: "",
  service7Icon: "",
  service7TitleId: "",
  service7TitleEn: "",
  service7ShortId: "",
  service7ShortEn: "",
  service7DescId: "",
  service7DescEn: "",
  service7Item1Id: "",
  service7Item1En: "",
  service7Item2Id: "",
  service7Item2En: "",
  service7Item3Id: "",
  service7Item3En: "",
  service7Item4Id: "",
  service7Item4En: "",
  service7Item5Id: "",
  service7Item5En: "",

  service8Code: "",
  service8Icon: "",
  service8TitleId: "",
  service8TitleEn: "",
  service8ShortId: "",
  service8ShortEn: "",
  service8DescId: "",
  service8DescEn: "",
  service8Item1Id: "",
  service8Item1En: "",
  service8Item2Id: "",
  service8Item2En: "",
  service8Item3Id: "",
  service8Item3En: "",
  service8Item4Id: "",
  service8Item4En: "",
  service8Item5Id: "",
  service8Item5En: "",

  /* =====================================================================
     PORTOFOLIO / PROYEK  (12 slot; judul dikosongkan = proyek tidak tampil)
     projectNService: isi dengan serviceNCode bidang usaha yang sesuai (mis. construction). Kosong = tanpa kategori.
     projectNIcon: ikon kartu bila tanpa foto. projectNImage: foto opsional (mis. assets/img/gedung.jpg).
     projectNLocation, projectNYear (angka), projectNClient: lokasi, tahun, nama klien (satu nilai untuk dua bahasa).
     projectNDetail1..4: paragraf pada jendela "Lihat rincian". Semua kosong = tombol rincian tidak muncul.
     ===================================================================== */

  project1Service: "construction",
  project1Icon: "building-2",
  project1Image: "",
  project1TitleId: "Gedung Perkantoran Menara Bahari",
  project1TitleEn: "Menara Bahari Office Tower",
  project1DescId: "Gedung perkantoran 24 lantai dengan sertifikasi bangunan hijau.",
  project1DescEn: "A 24-storey office tower with green-building certification.",
  project1Location: "Surabaya",
  project1Year: 2023,
  project1Client: "PT Bahari Properti Nusantara",
  project1Detail1Id: "Menara Bahari adalah gedung perkantoran 24 lantai di pusat bisnis Surabaya. {short} menangani pekerjaan struktur, arsitektur, dan mekanikal-elektrikal dalam satu kontrak.",
  project1Detail1En: "Menara Bahari is a 24-storey office tower in Surabaya’s business district. {short} handled the structure, architecture, and mechanical-electrical works under a single contract.",
  project1Detail2Id: "Gedung ini selesai dua minggu lebih cepat dari jadwal dan meraih sertifikasi bangunan hijau berkat fasad hemat energi serta sistem daur ulang air.",
  project1Detail2En: "The tower was completed two weeks ahead of schedule and earned green-building certification thanks to an energy-saving facade and a water-recycling system.",
  project1Detail3Id: "",
  project1Detail3En: "",
  project1Detail4Id: "",
  project1Detail4En: "",

  project2Service: "energy",
  project2Icon: "zap",
  project2Image: "",
  project2TitleId: "PLTS Atap 5 MWp Kawasan Industri",
  project2TitleEn: "5 MWp Rooftop Solar for an Industrial Estate",
  project2DescId: "Instalasi panel surya di 12 pabrik yang menekan tagihan listrik hingga 30%.",
  project2DescEn: "Solar installation across 12 factories, cutting electricity bills by up to 30%.",
  project2Location: "Cikarang",
  project2Year: 2024,
  project2Client: "Kawasan Industri Cakra Jaya",
  project2Detail1Id: "Sistem PLTS atap berkapasitas 5 MWp dipasang di 12 atap pabrik tanpa menghentikan produksi. Pekerjaan dilakukan bertahap pada akhir pekan.",
  project2Detail1En: "A 5 MWp rooftop solar system was installed on 12 factory roofs without halting production, with work carried out in phases over weekends.",
  project2Detail2Id: "Hasil simulasi menunjukkan tagihan listrik para penyewa dapat turun hingga sekitar 30%. {short} juga menjalankan operasi dan pemeliharaan setelah serah terima.",
  project2Detail2En: "Simulations show tenants’ electricity bills can fall by around 30%. {short} also provides operations and maintenance after handover.",
  project2Detail3Id: "",
  project2Detail3En: "",
  project2Detail4Id: "",
  project2Detail4En: "",

  project3Service: "it",
  project3Icon: "server",
  project3Image: "",
  project3TitleId: "Sistem Manajemen Armada Terpadu",
  project3TitleEn: "Integrated Fleet Management System",
  project3DescId: "Platform pelacakan dan perawatan 1.200 kendaraan dalam satu dasbor.",
  project3DescEn: "A platform to track and maintain 1,200 vehicles from a single dashboard.",
  project3Location: "Jakarta",
  project3Year: 2024,
  project3Client: "PT Trans Lintas Sejahtera",
  project3Detail1Id: "Platform web dan aplikasi ponsel untuk memantau posisi, konsumsi bahan bakar, dan jadwal perawatan 1.200 kendaraan secara waktu nyata.",
  project3Detail1En: "A web platform and mobile app to monitor the position, fuel consumption, and maintenance schedule of 1,200 vehicles in real time.",
  project3Detail2Id: "Sistem ini menggantikan pencatatan manual di tiga kantor cabang dan menyatukannya dalam satu dasbor untuk manajemen.",
  project3Detail2En: "The system replaces manual record-keeping across three branch offices and brings it together in one management dashboard.",
  project3Detail3Id: "",
  project3Detail3En: "",
  project3Detail4Id: "",
  project3Detail4En: "",

  project4Service: "logistics",
  project4Icon: "truck",
  project4Image: "",
  project4TitleId: "Jaringan Distribusi Indonesia Timur",
  project4TitleEn: "Eastern Indonesia Distribution Network",
  project4DescId: "Gudang regional dan rute distribusi yang memangkas waktu antar hingga 40%.",
  project4DescEn: "Regional warehouses and routes that cut delivery times by up to 40%.",
  project4Location: "Makassar",
  project4Year: 2022,
  project4Client: "PT Pangan Mitra Utama",
  project4Detail1Id: "{short} merancang jaringan tiga gudang regional dan rute distribusi darat-laut untuk menjangkau kota-kota di Sulawesi, Maluku, dan Papua.",
  project4Detail1En: "{short} designed a network of three regional warehouses and land-sea distribution routes reaching cities across Sulawesi, Maluku, and Papua.",
  project4Detail2Id: "Waktu antar barang berkurang hingga 40%, dan setiap pengiriman kini dapat dilacak oleh pelanggan.",
  project4Detail2En: "Delivery times fell by up to 40%, and every shipment can now be tracked by the customer.",
  project4Detail3Id: "",
  project4Detail3En: "",
  project4Detail4Id: "",
  project4Detail4En: "",

  project5Service: "construction",
  project5Icon: "route",
  project5Image: "",
  project5TitleId: "Jembatan Layang Simpang Tiga",
  project5TitleEn: "Simpang Tiga Flyover",
  project5DescId: "Jembatan layang 640 meter yang mengurai kemacetan di salah satu simpul tersibuk kota.",
  project5DescEn: "A 640-metre flyover easing congestion at one of the city’s busiest junctions.",
  project5Location: "Pekanbaru",
  project5Year: 2021,
  project5Client: "Dinas Pekerjaan Umum Daerah",
  project5Detail1Id: "Jembatan layang sepanjang 640 meter ini dibangun di salah satu simpul lalu lintas tersibuk di Pekanbaru, dengan pengaturan lalu lintas selama konstruksi agar jalan tetap dapat dilalui.",
  project5Detail1En: "This 640-metre flyover was built at one of Pekanbaru’s busiest junctions, with traffic management during construction so the road stayed open.",
  project5Detail2Id: "Proyek diselesaikan tanpa kecelakaan kerja yang menyebabkan hilangnya hari kerja.",
  project5Detail2En: "The project was completed without any lost-time accident.",
  project5Detail3Id: "",
  project5Detail3En: "",
  project5Detail4Id: "",
  project5Detail4En: "",

  project6Service: "consulting",
  project6Icon: "briefcase",
  project6Image: "",
  project6TitleId: "Restrukturisasi Proses Bisnis Grup Ritel",
  project6TitleEn: "Business Process Restructuring for a Retail Group",
  project6DescId: "Pemetaan ulang proses yang mempercepat penutupan buku bulanan dari 12 hari menjadi 5 hari.",
  project6DescEn: "Process remapping that cut the monthly book close from 12 days to 5.",
  project6Location: "Bandung",
  project6Year: 2025,
  project6Client: "PT Ritel Cemara Group",
  project6Detail1Id: "Tim konsultan memetakan ulang proses keuangan dan pengadaan di 40 gerai, lalu menyederhanakan alur persetujuan dan menyeragamkan format laporan.",
  project6Detail1En: "Our consultants remapped finance and procurement processes across 40 stores, then simplified approval flows and standardized reporting formats.",
  project6Detail2Id: "Penutupan buku bulanan yang semula 12 hari kini selesai dalam 5 hari.",
  project6Detail2En: "The monthly book close that once took 12 days is now done in 5.",
  project6Detail3Id: "",
  project6Detail3En: "",
  project6Detail4Id: "",
  project6Detail4En: "",

  project7Service: "",
  project7Icon: "",
  project7Image: "",
  project7TitleId: "",
  project7TitleEn: "",
  project7DescId: "",
  project7DescEn: "",
  project7Location: "",
  project7Year: "",
  project7Client: "",
  project7Detail1Id: "",
  project7Detail1En: "",
  project7Detail2Id: "",
  project7Detail2En: "",
  project7Detail3Id: "",
  project7Detail3En: "",
  project7Detail4Id: "",
  project7Detail4En: "",

  project8Service: "",
  project8Icon: "",
  project8Image: "",
  project8TitleId: "",
  project8TitleEn: "",
  project8DescId: "",
  project8DescEn: "",
  project8Location: "",
  project8Year: "",
  project8Client: "",
  project8Detail1Id: "",
  project8Detail1En: "",
  project8Detail2Id: "",
  project8Detail2En: "",
  project8Detail3Id: "",
  project8Detail3En: "",
  project8Detail4Id: "",
  project8Detail4En: "",

  project9Service: "",
  project9Icon: "",
  project9Image: "",
  project9TitleId: "",
  project9TitleEn: "",
  project9DescId: "",
  project9DescEn: "",
  project9Location: "",
  project9Year: "",
  project9Client: "",
  project9Detail1Id: "",
  project9Detail1En: "",
  project9Detail2Id: "",
  project9Detail2En: "",
  project9Detail3Id: "",
  project9Detail3En: "",
  project9Detail4Id: "",
  project9Detail4En: "",

  project10Service: "",
  project10Icon: "",
  project10Image: "",
  project10TitleId: "",
  project10TitleEn: "",
  project10DescId: "",
  project10DescEn: "",
  project10Location: "",
  project10Year: "",
  project10Client: "",
  project10Detail1Id: "",
  project10Detail1En: "",
  project10Detail2Id: "",
  project10Detail2En: "",
  project10Detail3Id: "",
  project10Detail3En: "",
  project10Detail4Id: "",
  project10Detail4En: "",

  project11Service: "",
  project11Icon: "",
  project11Image: "",
  project11TitleId: "",
  project11TitleEn: "",
  project11DescId: "",
  project11DescEn: "",
  project11Location: "",
  project11Year: "",
  project11Client: "",
  project11Detail1Id: "",
  project11Detail1En: "",
  project11Detail2Id: "",
  project11Detail2En: "",
  project11Detail3Id: "",
  project11Detail3En: "",
  project11Detail4Id: "",
  project11Detail4En: "",

  project12Service: "",
  project12Icon: "",
  project12Image: "",
  project12TitleId: "",
  project12TitleEn: "",
  project12DescId: "",
  project12DescEn: "",
  project12Location: "",
  project12Year: "",
  project12Client: "",
  project12Detail1Id: "",
  project12Detail1En: "",
  project12Detail2Id: "",
  project12Detail2En: "",
  project12Detail3Id: "",
  project12Detail3En: "",
  project12Detail4Id: "",
  project12Detail4En: "",

  /* =====================================================================
     DIPERCAYA OLEH  (12 slot nama klien; kosong = tidak tampil)
     ===================================================================== */
  client1: "Bahari Properti Nusantara",
  client2: "Kawasan Industri Cakra Jaya",
  client3: "Trans Lintas Sejahtera",
  client4: "Pangan Mitra Utama",
  client5: "Ritel Cemara Group",
  client6: "Energi Citra Nusa",
  client7: "",
  client8: "",
  client9: "",
  client10: "",
  client11: "",
  client12: "",

  /* =====================================================================
     KATA KLIEN KAMI  (6 slot; kutipan dikosongkan = testimoni tidak tampil)
     testimonyNName: nama pemberi kesaksian. testimonyNRole: jabatan (dua bahasa). testimonyNCompany: perusahaannya.
     ===================================================================== */

  testimony1QuoteId: "{short} menyelesaikan gedung kami dua minggu lebih cepat dari jadwal tanpa mengorbankan mutu. Komunikasi mereka sangat terbuka sepanjang proyek.",
  testimony1QuoteEn: "{short} completed our building two weeks ahead of schedule without compromising quality. Their communication was open throughout the project.",
  testimony1Name: "Rina Kusumawati",
  testimony1RoleId: "Direktur Pengembangan",
  testimony1RoleEn: "Development Director",
  testimony1Company: "PT Bahari Properti Nusantara",

  testimony2QuoteId: "Instalasi surya berjalan rapi dan aman. Tim lapangannya disiplin soal K3, dan hasil penghematannya sesuai janji.",
  testimony2QuoteEn: "The solar installation was neat and safe. Their field team was disciplined about safety, and the savings matched the promise.",
  testimony2Name: "Hadi Prasetyo",
  testimony2RoleId: "Manajer Fasilitas",
  testimony2RoleEn: "Facilities Manager",
  testimony2Company: "Kawasan Industri Cakra Jaya",

  testimony3QuoteId: "Dengan sistem armada dari mereka, kami bisa melihat seluruh kendaraan dalam satu layar. Dukungan purnajualnya responsif.",
  testimony3QuoteEn: "With their fleet system we can see every vehicle on one screen. After-sales support is responsive.",
  testimony3Name: "Maya Lestari",
  testimony3RoleId: "Kepala Operasional",
  testimony3RoleEn: "Head of Operations",
  testimony3Company: "PT Trans Lintas Sejahtera",

  testimony4QuoteId: "",
  testimony4QuoteEn: "",
  testimony4Name: "",
  testimony4RoleId: "",
  testimony4RoleEn: "",
  testimony4Company: "",

  testimony5QuoteId: "",
  testimony5QuoteEn: "",
  testimony5Name: "",
  testimony5RoleId: "",
  testimony5RoleEn: "",
  testimony5Company: "",

  testimony6QuoteId: "",
  testimony6QuoteEn: "",
  testimony6Name: "",
  testimony6RoleId: "",
  testimony6RoleEn: "",
  testimony6Company: "",

  /* =====================================================================
     TIM MANAJEMEN  (8 slot; nama dikosongkan = anggota tidak tampil)
     memberNInitials: inisial di lingkaran (kosong = huruf pertama nama). memberNPhoto: foto opsional (mis. assets/img/bagas.jpg).
     ===================================================================== */

  member1Name: "Ir. Bagas Wicaksono, M.T.",
  member1Initials: "BW",
  member1Photo: "",
  member1RoleId: "Direktur Utama",
  member1RoleEn: "President Director",
  member1BioId: "Insinyur sipil dengan pengalaman 25 tahun di proyek infrastruktur nasional.",
  member1BioEn: "Civil engineer with 25 years of experience in national infrastructure projects.",

  member2Name: "Sinta Maharani, S.E., M.M.",
  member2Initials: "SM",
  member2Photo: "",
  member2RoleId: "Direktur Keuangan",
  member2RoleEn: "Finance Director",
  member2BioId: "Memimpin tata kelola keuangan dan kepatuhan perusahaan.",
  member2BioEn: "Leads the company’s financial governance and compliance.",

  member3Name: "Ir. Hendra Gunawan, M.Sc.",
  member3Initials: "HG",
  member3Photo: "",
  member3RoleId: "Direktur Operasional",
  member3RoleEn: "Operations Director",
  member3BioId: "Mengawasi pelaksanaan proyek dan standar keselamatan kerja.",
  member3BioEn: "Oversees project delivery and workplace safety standards.",

  member4Name: "Dewi Anggraini, S.Kom.",
  member4Initials: "DA",
  member4Photo: "",
  member4RoleId: "Direktur Teknologi",
  member4RoleEn: "Technology Director",
  member4BioId: "Membangun layanan digital dan keamanan informasi perusahaan.",
  member4BioEn: "Builds the company’s digital services and information security.",

  member5Name: "",
  member5Initials: "",
  member5Photo: "",
  member5RoleId: "",
  member5RoleEn: "",
  member5BioId: "",
  member5BioEn: "",

  member6Name: "",
  member6Initials: "",
  member6Photo: "",
  member6RoleId: "",
  member6RoleEn: "",
  member6BioId: "",
  member6BioEn: "",

  member7Name: "",
  member7Initials: "",
  member7Photo: "",
  member7RoleId: "",
  member7RoleEn: "",
  member7BioId: "",
  member7BioEn: "",

  member8Name: "",
  member8Initials: "",
  member8Photo: "",
  member8RoleId: "",
  member8RoleEn: "",
  member8BioId: "",
  member8BioEn: "",

  /* =====================================================================
     KABAR TERBARU / BERITA  (6 slot; judul dikosongkan = berita tidak tampil)
     newsNCode: kode unik huruf kecil tanpa spasi. newsNDate: tanggal TAHUN-BULAN-TANGGAL (mis. 2026-11-18).
     newsNIcon: ikon kartu. newsNCategory: label kategori. newsNExcerpt: ringkasan di kartu.
     newsNBody1..5: paragraf isi artikel (kosong = tidak tampil).
     ===================================================================== */

  news1Code: "k3-award",
  news1Date: "2026-11-18",
  news1Icon: "award",
  news1CategoryId: "Penghargaan",
  news1CategoryEn: "Award",
  news1TitleId: "{short} Raih Penghargaan K3 Tingkat Nasional",
  news1TitleEn: "{short} Wins National Occupational Safety Award",
  news1ExcerptId: "Atas rekam jejak nihil kecelakaan kerja selama tiga tahun berturut-turut di seluruh lokasi proyek.",
  news1ExcerptEn: "For three consecutive years without a lost-time accident across all project sites.",
  news1Body1Id: "{short} menerima penghargaan nihil kecelakaan kerja (zero accident) tingkat nasional atas rekam jejak tiga tahun berturut-turut tanpa kecelakaan yang menyebabkan hilangnya hari kerja di seluruh lokasi proyek.",
  news1Body1En: "{short} received a national zero-accident award for three consecutive years without a lost-time accident at any of its project sites.",
  news1Body2Id: "Direktur Operasional menyampaikan bahwa capaian ini lahir dari kebiasaan kecil: apel keselamatan setiap pagi, inspeksi mingguan, dan pelaporan nyaris celaka yang dihargai, bukan dihukum.",
  news1Body2En: "The Operations Director said the achievement comes from small habits: a safety briefing every morning, weekly inspections, and near-miss reporting that is rewarded, not punished.",
  news1Body3Id: "Penghargaan ini menjadi pengingat bahwa target berikutnya bukan piala, melainkan memastikan setiap pekerja pulang dengan selamat setiap hari.",
  news1Body3En: "The award is a reminder that the next target is not a trophy, but making sure every worker goes home safely every day.",
  news1Body4Id: "",
  news1Body4En: "",
  news1Body5Id: "",
  news1Body5En: "",

  news2Code: "solar-live",
  news2Date: "2026-10-06",
  news2Icon: "sun",
  news2CategoryId: "Proyek",
  news2CategoryEn: "Projects",
  news2TitleId: "PLTS Atap Kawasan Industri Resmi Beroperasi",
  news2TitleEn: "Industrial Estate Rooftop Solar Goes Live",
  news2ExcerptId: "Sistem 5 MWp di 12 atap pabrik kini mengalir ke jaringan setelah lolos uji komisioning.",
  news2ExcerptEn: "The 5 MWp system across 12 factory roofs is now feeding the grid after passing commissioning tests.",
  news2Body1Id: "PLTS atap berkapasitas 5 MWp di kawasan industri Cikarang resmi beroperasi setelah melewati uji komisioning dan sinkronisasi dengan jaringan. Sistem ini terpasang di 12 atap pabrik.",
  news2Body1En: "The 5 MWp rooftop solar plant in the Cikarang industrial estate is now operating after passing commissioning and grid synchronization. The system is installed on 12 factory roofs.",
  news2Body2Id: "Berdasarkan simulasi awal, para penyewa kawasan berpotensi menekan tagihan listrik hingga sekitar 30% sekaligus mengurangi emisi karbon dalam jumlah signifikan setiap tahun.",
  news2Body2En: "Based on initial simulations, estate tenants could cut electricity bills by around 30% while also reducing carbon emissions significantly each year.",
  news2Body3Id: "{short} tetap mendampingi melalui layanan operasi dan pemeliharaan, termasuk pemantauan kinerja panel secara jarak jauh.",
  news2Body3En: "{short} continues to support the system through operations and maintenance services, including remote monitoring of panel performance.",
  news2Body4Id: "",
  news2Body4En: "",
  news2Body5Id: "",
  news2Body5En: "",

  news3Code: "makassar-office",
  news3Date: "2026-09-12",
  news3Icon: "map-pin",
  news3CategoryId: "Perusahaan",
  news3CategoryEn: "Company",
  news3TitleId: "Kantor Perwakilan Baru Dibuka di Makassar",
  news3TitleEn: "New Representative Office Opens in Makassar",
  news3ExcerptId: "Memperkuat layanan konstruksi, logistik, dan perdagangan di kawasan timur Indonesia.",
  news3ExcerptEn: "Strengthening construction, logistics, and trading services in eastern Indonesia.",
  news3Body1Id: "Untuk memperkuat layanan di kawasan timur Indonesia, {short} membuka kantor perwakilan baru di Makassar yang akan mengelola proyek konstruksi, logistik, dan perdagangan.",
  news3Body1En: "To strengthen services in eastern Indonesia, {short} has opened a new representative office in Makassar that will manage construction, logistics, and trading projects.",
  news3Body2Id: "Kantor ini diisi tim lokal dan menjadi pusat koordinasi gudang regional serta mitra pemasok di Sulawesi dan sekitarnya.",
  news3Body2En: "The office is staffed by a local team and will coordinate regional warehouses and supplier partners across Sulawesi and the surrounding area.",
  news3Body3Id: "Peresmian dihadiri mitra dan pelanggan setia. Perusahaan juga membuka sejumlah lowongan bagi putra-putri daerah.",
  news3Body3En: "The opening was attended by partners and loyal customers. The company is also opening several positions for local talent.",
  news3Body4Id: "",
  news3Body4En: "",
  news3Body5Id: "",
  news3Body5En: "",

  news4Code: "",
  news4Date: "",
  news4Icon: "",
  news4CategoryId: "",
  news4CategoryEn: "",
  news4TitleId: "",
  news4TitleEn: "",
  news4ExcerptId: "",
  news4ExcerptEn: "",
  news4Body1Id: "",
  news4Body1En: "",
  news4Body2Id: "",
  news4Body2En: "",
  news4Body3Id: "",
  news4Body3En: "",
  news4Body4Id: "",
  news4Body4En: "",
  news4Body5Id: "",
  news4Body5En: "",

  news5Code: "",
  news5Date: "",
  news5Icon: "",
  news5CategoryId: "",
  news5CategoryEn: "",
  news5TitleId: "",
  news5TitleEn: "",
  news5ExcerptId: "",
  news5ExcerptEn: "",
  news5Body1Id: "",
  news5Body1En: "",
  news5Body2Id: "",
  news5Body2En: "",
  news5Body3Id: "",
  news5Body3En: "",
  news5Body4Id: "",
  news5Body4En: "",
  news5Body5Id: "",
  news5Body5En: "",

  news6Code: "",
  news6Date: "",
  news6Icon: "",
  news6CategoryId: "",
  news6CategoryEn: "",
  news6TitleId: "",
  news6TitleEn: "",
  news6ExcerptId: "",
  news6ExcerptEn: "",
  news6Body1Id: "",
  news6Body1En: "",
  news6Body2Id: "",
  news6Body2En: "",
  news6Body3Id: "",
  news6Body3En: "",
  news6Body4Id: "",
  news6Body4En: "",
  news6Body5Id: "",
  news6Body5En: "",
  /* =====================================================================
     LOWONGAN KARIR  (8 slot; "Title" dikosongkan = lowongan tidak tampil)
     Tidak perlu coding: cukup ganti teks di dalam tanda kutip.
     careerNTitle    : nama posisi (mis. "Akuntan")
     careerNDept     : divisi atau bidang (mis. "Keuangan")
     careerNLocation : lokasi kerja (mis. "Jakarta" atau "Jakarta (hibrida)")
     careerNType     : jenis kerja (mis. "Penuh waktu", "Kontrak 1 tahun", "Magang")
     careerNReq1..5  : persyaratan, satu per baris (kosong = tidak tampil)
     Id = bahasa Indonesia, En = bahasa Inggris. Bila hanya satu bahasa diisi, bahasa lain memakai teks yang sama.
     Tombol "Lamar" membuka email ke careersEmail di bagian KONTAK.
     Bila semua posisi kosong, bagian Karir dan menunya hilang otomatis.
     ===================================================================== */

  career1TitleId: "Site Engineer (Sipil)",
  career1TitleEn: "Site Engineer (Civil)",
  career1DeptId: "Konstruksi",
  career1DeptEn: "Construction",
  career1LocationId: "Surabaya",
  career1LocationEn: "Surabaya",
  career1TypeId: "Penuh waktu",
  career1TypeEn: "Full-time",
  career1Req1Id: "S1 Teknik Sipil, pengalaman minimal 2 tahun",
  career1Req1En: "Bachelor’s in Civil Engineering, 2+ years of experience",
  career1Req2Id: "Mampu membaca gambar kerja dan menyusun laporan progres",
  career1Req2En: "Able to read shop drawings and write progress reports",
  career1Req3Id: "Bersedia ditempatkan di lokasi proyek",
  career1Req3En: "Willing to be stationed at project sites",
  career1Req4Id: "",
  career1Req4En: "",
  career1Req5Id: "",
  career1Req5En: "",

  career2TitleId: "Software Engineer (Full-stack)",
  career2TitleEn: "Software Engineer (Full-stack)",
  career2DeptId: "Teknologi Informasi",
  career2DeptEn: "Information Technology",
  career2LocationId: "{city} (hibrida)",
  career2LocationEn: "{city} (hybrid)",
  career2TypeId: "Penuh waktu",
  career2TypeEn: "Full-time",
  career2Req1Id: "Pengalaman 3+ tahun dengan JavaScript dan basis data",
  career2Req1En: "3+ years of experience with JavaScript and databases",
  career2Req2Id: "Terbiasa membangun dan memelihara layanan web",
  career2Req2En: "Used to building and maintaining web services",
  career2Req3Id: "Memahami dasar keamanan aplikasi",
  career2Req3En: "Understands application security basics",
  career2Req4Id: "",
  career2Req4En: "",
  career2Req5Id: "",
  career2Req5En: "",

  career3TitleId: "Staf Logistik & Gudang",
  career3TitleEn: "Logistics & Warehouse Officer",
  career3DeptId: "Logistik",
  career3DeptEn: "Logistics",
  career3LocationId: "Makassar",
  career3LocationEn: "Makassar",
  career3TypeId: "Kontrak 1 tahun",
  career3TypeEn: "1-year contract",
  career3Req1Id: "D3/S1 semua jurusan, teliti dan rapi dalam pencatatan",
  career3Req1En: "Diploma/Bachelor’s in any field, careful and tidy with records",
  career3Req2Id: "Menguasai Excel; pengalaman sistem gudang menjadi nilai tambah",
  career3Req2En: "Proficient in Excel; warehouse system experience is a plus",
  career3Req3Id: "Bersedia bekerja dengan jadwal bergilir",
  career3Req3En: "Willing to work rotating shifts",
  career3Req4Id: "",
  career3Req4En: "",
  career3Req5Id: "",
  career3Req5En: "",

  career4TitleId: "",
  career4TitleEn: "",
  career4DeptId: "",
  career4DeptEn: "",
  career4LocationId: "",
  career4LocationEn: "",
  career4TypeId: "",
  career4TypeEn: "",
  career4Req1Id: "",
  career4Req1En: "",
  career4Req2Id: "",
  career4Req2En: "",
  career4Req3Id: "",
  career4Req3En: "",
  career4Req4Id: "",
  career4Req4En: "",
  career4Req5Id: "",
  career4Req5En: "",

  career5TitleId: "",
  career5TitleEn: "",
  career5DeptId: "",
  career5DeptEn: "",
  career5LocationId: "",
  career5LocationEn: "",
  career5TypeId: "",
  career5TypeEn: "",
  career5Req1Id: "",
  career5Req1En: "",
  career5Req2Id: "",
  career5Req2En: "",
  career5Req3Id: "",
  career5Req3En: "",
  career5Req4Id: "",
  career5Req4En: "",
  career5Req5Id: "",
  career5Req5En: "",

  career6TitleId: "",
  career6TitleEn: "",
  career6DeptId: "",
  career6DeptEn: "",
  career6LocationId: "",
  career6LocationEn: "",
  career6TypeId: "",
  career6TypeEn: "",
  career6Req1Id: "",
  career6Req1En: "",
  career6Req2Id: "",
  career6Req2En: "",
  career6Req3Id: "",
  career6Req3En: "",
  career6Req4Id: "",
  career6Req4En: "",
  career6Req5Id: "",
  career6Req5En: "",

  career7TitleId: "",
  career7TitleEn: "",
  career7DeptId: "",
  career7DeptEn: "",
  career7LocationId: "",
  career7LocationEn: "",
  career7TypeId: "",
  career7TypeEn: "",
  career7Req1Id: "",
  career7Req1En: "",
  career7Req2Id: "",
  career7Req2En: "",
  career7Req3Id: "",
  career7Req3En: "",
  career7Req4Id: "",
  career7Req4En: "",
  career7Req5Id: "",
  career7Req5En: "",

  career8TitleId: "",
  career8TitleEn: "",
  career8DeptId: "",
  career8DeptEn: "",
  career8LocationId: "",
  career8LocationEn: "",
  career8TypeId: "",
  career8TypeEn: "",
  career8Req1Id: "",
  career8Req1En: "",
  career8Req2Id: "",
  career8Req2En: "",
  career8Req3Id: "",
  career8Req3En: "",
  career8Req4Id: "",
  career8Req4En: "",
  career8Req5Id: "",
  career8Req5En: "",
  /* =====================================================================
     PROFIL PERUSAHAAN: PARAGRAF (4 slot; kosongkan = tidak tampil)
     aboutParaNId / aboutParaNEn : isi paragraf. Boleh memakai {name}, {year}, {city}.
     ===================================================================== */

  aboutPara1Id: "{name} berdiri pada tahun {year} di {city} sebagai kontraktor sipil skala menengah. Berkat kepercayaan klien dan disiplin pada mutu, kami tumbuh menjadi perusahaan dengan enam bidang usaha yang saling melengkapi: konstruksi, energi, teknologi informasi, logistik, perdagangan, dan konsultansi bisnis.",
  aboutPara1En: "{name} was founded in {year} in {city} as a mid-sized civil contractor. Thanks to our clients’ trust and our discipline on quality, we have grown into a company with six complementary business lines: construction, energy, information technology, logistics, trading, and business consulting.",

  aboutPara2Id: "Hari ini ratusan profesional bekerja di kantor pusat dan lokasi proyek di berbagai provinsi. Kami memegang teguh keselamatan kerja, kepatuhan hukum, dan transparansi dalam setiap kontrak, karena kepercayaan adalah modal terbesar kami.",
  aboutPara2En: "Today hundreds of professionals work at our head office and at project sites across many provinces. We hold firmly to workplace safety, legal compliance, and transparency in every contract, because trust is our greatest asset.",

  aboutPara3Id: "",
  aboutPara3En: "",

  aboutPara4Id: "",
  aboutPara4En: "",

  /* =====================================================================
     LINIMASA / JEJAK PERJALANAN (8 slot; "Text" dikosongkan = tidak tampil)
     timelineNYear : tahun (kosong = memakai tahun berdiri). timelineNTextId / En : kejadian.
     ===================================================================== */

  timeline1Year: "",
  timeline1TextId: "Berdiri di {city} sebagai kontraktor sipil.",
  timeline1TextEn: "Founded in {city} as a civil contractor.",

  timeline2Year: "2014",
  timeline2TextId: "Memperluas layanan ke logistik dan perdagangan umum.",
  timeline2TextEn: "Expanded into logistics and general trading.",

  timeline3Year: "2018",
  timeline3TextId: "Memasuki sektor energi dengan proyek jaringan listrik pertama.",
  timeline3TextEn: "Entered the energy sector with our first power-grid project.",

  timeline4Year: "2021",
  timeline4TextId: "Meraih sertifikasi ISO 9001, ISO 14001, dan ISO 45001.",
  timeline4TextEn: "Achieved ISO 9001, ISO 14001, and ISO 45001 certification.",

  timeline5Year: "2025",
  timeline5TextId: "Meluncurkan divisi teknologi informasi dan membuka kantor perwakilan kedua.",
  timeline5TextEn: "Launched the information technology division and opened a second representative office.",

  timeline6Year: "",
  timeline6TextId: "",
  timeline6TextEn: "",

  timeline7Year: "",
  timeline7TextId: "",
  timeline7TextEn: "",

  timeline8Year: "",
  timeline8TextId: "",
  timeline8TextEn: "",

  /* =====================================================================
     NILAI-NILAI PERUSAHAAN (8 slot; "Title" dikosongkan = tidak tampil)
     valueNIcon : nama ikon. valueNTitle : judul. valueNText : penjelasan singkat.
     ===================================================================== */

  value1Icon: "shield-check",
  value1TitleId: "Integritas",
  value1TitleEn: "Integrity",
  value1TextId: "Jujur dalam ucapan dan kontrak. Kami menolak segala bentuk suap.",
  value1TextEn: "Honest in word and contract. We reject every form of bribery.",

  value2Icon: "award",
  value2TitleId: "Profesional",
  value2TitleEn: "Professionalism",
  value2TextId: "Bekerja dengan standar tinggi, berbasis data, dan tanggung jawab yang jelas.",
  value2TextEn: "We work to high standards, driven by data and clear accountability.",

  value3Icon: "handshake",
  value3TitleId: "Kolaborasi",
  value3TitleEn: "Collaboration",
  value3TextId: "Klien, mitra, dan tim adalah satu kesatuan dalam mencapai hasil.",
  value3TextEn: "Clients, partners, and teams work as one to reach results.",

  value4Icon: "lightbulb",
  value4TitleId: "Inovasi",
  value4TitleEn: "Innovation",
  value4TextId: "Terus mencari cara yang lebih efisien dan lebih aman.",
  value4TextEn: "Always looking for more efficient and safer ways.",

  value5Icon: "hard-hat",
  value5TitleId: "Keselamatan",
  value5TitleEn: "Safety",
  value5TextId: "Pulang dengan selamat adalah target pertama di setiap lokasi kerja.",
  value5TextEn: "Going home safe is the first target at every work site.",

  value6Icon: "leaf",
  value6TitleId: "Keberlanjutan",
  value6TitleEn: "Sustainability",
  value6TextId: "Menjaga lingkungan agar pembangunan hari ini tidak merugikan esok.",
  value6TextEn: "Protecting the environment so today’s development does not cost tomorrow.",

  value7Icon: "",
  value7TitleId: "",
  value7TitleEn: "",
  value7TextId: "",
  value7TextEn: "",

  value8Icon: "",
  value8TitleId: "",
  value8TitleEn: "",
  value8TextId: "",
  value8TextEn: "",

  /* =====================================================================
     LEGALITAS DAN SERTIFIKASI (8 slot; "Name" dikosongkan = tidak tampil)
     Tulis hanya legalitas dan sertifikat yang benar-benar dimiliki perusahaan.
     certNIcon : ikon. certNName : nama sertifikat. certNDetail : keterangan.
     ===================================================================== */

  cert1Icon: "badge-check",
  cert1NameId: "NIB & Izin Usaha",
  cert1NameEn: "Business ID & Licenses",
  cert1DetailId: "Terdaftar resmi melalui sistem OSS",
  cert1DetailEn: "Officially registered through the OSS system",

  cert2Icon: "award",
  cert2NameId: "ISO 9001:2015",
  cert2NameEn: "ISO 9001:2015",
  cert2DetailId: "Sistem manajemen mutu",
  cert2DetailEn: "Quality management system",

  cert3Icon: "leaf",
  cert3NameId: "ISO 14001:2015",
  cert3NameEn: "ISO 14001:2015",
  cert3DetailId: "Sistem manajemen lingkungan",
  cert3DetailEn: "Environmental management system",

  cert4Icon: "hard-hat",
  cert4NameId: "ISO 45001:2018",
  cert4NameEn: "ISO 45001:2018",
  cert4DetailId: "Keselamatan dan kesehatan kerja",
  cert4DetailEn: "Occupational health and safety",

  cert5Icon: "shield-check",
  cert5NameId: "SBU Konstruksi",
  cert5NameEn: "Construction SBU",
  cert5DetailId: "Sertifikat Badan Usaha Jasa Konstruksi",
  cert5DetailEn: "Construction Services Business Certificate",

  cert6Icon: "",
  cert6NameId: "",
  cert6NameEn: "",
  cert6DetailId: "",
  cert6DetailEn: "",

  cert7Icon: "",
  cert7NameId: "",
  cert7NameEn: "",
  cert7DetailId: "",
  cert7DetailEn: "",

  cert8Icon: "",
  cert8NameId: "",
  cert8NameEn: "",
  cert8DetailId: "",
  cert8DetailEn: "",

  /* =====================================================================
     PERTANYAAN YANG SERING DIAJUKAN / FAQ (10 slot; pertanyaan dikosongkan = tidak tampil)
     faqNQId / faqNQEn : pertanyaan. faqNAId / faqNAEn : jawaban.
     ===================================================================== */

  faq1QId: "Bidang usaha apa saja yang dilayani {short}?",
  faq1QEn: "Which business lines does {short} serve?",
  faq1AId: "Kami melayani enam bidang: konstruksi dan infrastruktur, energi dan utilitas, teknologi informasi, logistik dan distribusi, perdagangan umum, serta konsultansi bisnis. Anda bisa memakai satu layanan saja atau menggabungkannya dalam satu kontrak.",
  faq1AEn: "We serve six areas: construction and infrastructure, energy and utilities, information technology, logistics and distribution, general trading, and business consulting. You can use a single service or combine several under one contract.",

  faq2QId: "Bagaimana cara meminta penawaran?",
  faq2QEn: "How do I request a quotation?",
  faq2AId: "Isi formulir di bagian Kontak, kirim pesan lewat WhatsApp, atau email kami. Sertakan lingkup pekerjaan, lokasi, dan perkiraan jadwal. Tim kami membalas dalam 1×24 jam kerja.",
  faq2AEn: "Fill in the form in the Contact section, message us on WhatsApp, or email us. Include the scope of work, location, and expected schedule. Our team replies within one business day.",

  faq3QId: "Apakah {short} menangani proyek di luar {city}?",
  faq3QEn: "Do you take on projects outside {city}?",
  faq3AId: "Ya. Kami pernah bekerja di berbagai provinsi dan memiliki kantor perwakilan untuk mendukung proyek di kawasan timur Indonesia.",
  faq3AEn: "Yes. We have worked in many provinces and keep a representative office to support projects in eastern Indonesia.",

  faq4QId: "Sertifikasi apa yang dimiliki {short}?",
  faq4QEn: "What certifications does {short} hold?",
  faq4AId: "Kami memiliki ISO 9001 (mutu), ISO 14001 (lingkungan), ISO 45001 (keselamatan dan kesehatan kerja), serta SBU Konstruksi. Salinan dokumen tersedia atas permintaan.",
  faq4AEn: "We hold ISO 9001 (quality), ISO 14001 (environment), ISO 45001 (occupational health and safety), and a Construction SBU. Copies are available on request.",

  faq5QId: "Apakah {short} menerima kerja sama sebagai mitra atau subkontraktor?",
  faq5QEn: "Do you work with partners or subcontractors?",
  faq5AId: "Ya, kami terbuka bagi pemasok dan subkontraktor yang memenuhi standar mutu serta keselamatan kami. Kirim profil perusahaan Anda ke email kami untuk proses verifikasi.",
  faq5AEn: "Yes, we welcome suppliers and subcontractors that meet our quality and safety standards. Send your company profile to our email for verification.",

  faq6QId: "Bagaimana cara melamar pekerjaan?",
  faq6QEn: "How do I apply for a job?",
  faq6AId: "Lihat lowongan di bagian Karir, lalu tekan tombol Lamar atau kirim CV ke email karir kami. Hanya kandidat yang sesuai kualifikasi yang akan dihubungi.",
  faq6AEn: "See the openings in the Careers section, then press Apply or send your CV to our careers email. Only candidates who match the qualifications will be contacted.",

  faq7QId: "",
  faq7QEn: "",
  faq7AId: "",
  faq7AEn: "",

  faq8QId: "",
  faq8QEn: "",
  faq8AId: "",
  faq8AEn: "",

  faq9QId: "",
  faq9QEn: "",
  faq9AId: "",
  faq9AEn: "",

  faq10QId: "",
  faq10QEn: "",
  faq10AId: "",
  faq10AEn: "",
  /*DAFTAR-SELESAI*/

  /* =====================================================================
     UNTUK PEMAKAI TEMPLATE
     ===================================================================== */
  autoLogoColor: true                      // true = warna logo dan favicon berformat .svg diubah otomatis mengikuti warna merek. Ubah ke false bila Anda memasang logo sendiri (berkas logo tidak disentuh sama sekali)
};
