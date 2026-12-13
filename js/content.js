/* =======================================================================
   content.js — Lowongan, FAQ, profil, nilai, sertifikasi, dan teks antarmuka
   =======================================================================
   Nama perusahaan, kontak, alamat, warna, serta daftar misi, bidang usaha,
   proyek, klien, testimoni, tim, dan berita TIDAK
   diedit di sini, melainkan di js/variabel.js (ditulis sekali, dipakai di
   mana-mana). Di teks di bawah, tulis {name}, {short}, {city}, {year} agar
   nilainya terisi otomatis dari variabel.js.

   Aturan singkat:
   • Teks dua bahasa ditulis berdampingan:  { id: "Teks Indonesia", en: "English text" }
   • Angka, nama orang, dan URL cukup ditulis biasa (tanpa id / en).
   • Jangan hapus tanda koma, tanda kutip, atau kurung kurawal.
   • Pakai tanda kutip ganda "..." untuk teks. Untuk kutipan di dalam teks
     gunakan “ ” atau ’ (bukan tanda kutip ganda lurus).
   • Setelah mengedit, simpan file lalu muat ulang (refresh) halaman.

   Semua data di bawah ini adalah CONTOH (perusahaan fiktif) dan WAJIB diganti
   sebelum website dipublikasikan. Lihat README.md untuk daftar periksanya.
   ======================================================================= */

/* Data yang paling sering diganti (nama, kontak, alamat, domain, media sosial) ada di js/variabel.js. */
const V = window.VARIABEL;
if (!V) {
  throw new Error('[content.js] js/variabel.js tidak termuat. Pastikan index.html memanggil js/variabel.js sebelum js/content.js.');
}

// P("navAbout") membaca pasangan variabel navAboutId dan navAboutEn dari variabel.js menjadi { id, en }.
const P = (key) => ({ id: V[key + "Id"], en: V[key + "En"] });

// ---------- Pembaca daftar dari variabel.js ----------
// Daftar (misi, bidang usaha, proyek, dst.) ditulis sebagai variabel bernomor di variabel.js, mis. service1TitleId.
// Slot yang teks utamanya kosong dilewati, jadi mengosongkan sebuah slot = menghapus item itu dari halaman.
const filled = (v) => (typeof v === "string" ? v.trim() !== "" : v !== undefined && v !== null);
// Pasangan dua bahasa dianggap terisi bila salah satu bahasanya terisi.
const hasText = (key) => filled(V[key + "Id"]) || filled(V[key + "En"]);
// Bila satu bahasa kosong, bahasa itu memakai teks bahasa lainnya.
const PL = (key) => ({ id: filled(V[key + "Id"]) ? V[key + "Id"] : V[key + "En"], en: filled(V[key + "En"]) ? V[key + "En"] : V[key + "Id"] });
// Nomor slot 1..max yang kolom utamanya (pasangan Id/En) terisi, mis. slotsOf("service", 8, "Title").
const slotsOf = (prefix, max, field) => Array.from({ length: max }, (_, k) => k + 1).filter((i) => hasText(prefix + i + field));
// Butir bernomor di dalam satu slot, mis. linesOf("service", 2, "Item", 5) membaca service2Item1..5.
const linesOf = (prefix, i, field, max) => Array.from({ length: max }, (_, k) => k + 1).filter((j) => hasText(prefix + i + field + j)).map((j) => PL(prefix + i + field + j));
const MAX = { mission: 6, service: 8, serviceItem: 5, project: 12, detail: 4, client: 12, testimony: 6, member: 8, news: 6, body: 5 };

window.SITE = {

  /* =====================================================================
     1. PENGATURAN
     Nama, kontak, dan alamat diambil dari js/variabel.js (V.xxx).
     ===================================================================== */
  config: {
    defaultLang: V.defaultLang,   // bahasa awal: ubah di variabel.js
    sampleNotice: V.sampleNotice,   // pita "konten contoh": ubah di variabel.js
    foundedYear: V.year,      // tahun berdiri: ubah di variabel.js. Dipakai untuk menghitung "tahun pengalaman" otomatis
    brochureUrl: V.brochureUrl,   // ubah di variabel.js
    sections: {                   // saklar tampil/sembunyi tiap bagian: ubah di variabel.js (showStats, dst.)
      stats: V.showStats,
      projects: V.showProjects,
      team: V.showTeam,
      news: V.showNews,
      careers: V.showCareers,
      faq: V.showFaq
    },
    careersEmail: V.careersEmail,                // tujuan tombol "Lamar" (ubah di variabel.js)

    whatsapp: {
      number: V.whatsappNumber,                  // ubah di variabel.js
      display: V.whatsappDisplay,                // ubah di variabel.js
      message: {                                 // pesan awal yang terisi otomatis saat pengunjung membuka WhatsApp
        id: V.whatsappMessageId,
        en: V.whatsappMessageEn
      }
    },

    form: {
      endpoint: V.formEndpoint,     // ubah di variabel.js
      accessKey: V.formAccessKey
    },

    map: {
      query: V.mapQuery,      // alamat/nama tempat untuk peta dan tombol petunjuk arah (ubah di variabel.js)
      embedUrl: V.mapEmbedUrl,      // ubah di variabel.js
      zoom: V.mapZoom
    }
  },

  /* =====================================================================
     2. DATA PERUSAHAAN  (nilainya diambil dari js/variabel.js)
     ===================================================================== */
  company: {
    name: V.name,
    brand: V.brand,
    url: V.website,

    heroTitle: { id: V.sloganId, en: V.sloganEn },
    heroAccent: { id: V.sloganAccentId, en: V.sloganAccentEn },
    tagline: {
      id: V.sloganId + " " + V.sloganAccentId,
      en: V.sloganEn + " " + V.sloganAccentEn
    },
    description: { id: V.descId, en: V.descEn },

    address: {
      street: V.street,
      locality: V.locality,
      region: V.region,
      postalCode: V.postalCode,
      countryName: P("countryName"),
      countryCode: V.countryCode
    },
    schemaType: V.schemaType,
    ogImage: V.ogImage,
    phone: V.phone,
    email: V.email,

    hours: V.hours,

    // Ikon yang tersedia: linkedin, instagram, facebook, youtube, x, tiktok.
    // Alamat tiap akun diubah di variabel.js. Akun yang dikosongkan di sana otomatis tidak ditampilkan.
    social: [
      { name: "LinkedIn", icon: "linkedin", url: V.linkedin },
      { name: "Instagram", icon: "instagram", url: V.instagram },
      { name: "Facebook", icon: "facebook", url: V.facebook },
      { name: "YouTube", icon: "youtube", url: V.youtube },
      { name: "X", icon: "x", url: V.x },
      { name: "TikTok", icon: "tiktok", url: V.tiktok }
    ].filter((s) => s.url)
  },

  /* =====================================================================
     3. TEKS ANTARMUKA (judul bagian, tombol, formulir)
     ===================================================================== */
  ui: {
    skip: P("skipLink"),
    sampleNotice: P("sampleNotice"),
    brandSub: P("brandSub"),
    navLabel: P("navLabel"),
    openMenu: P("openMenu"),
    closeMenu: P("closeMenu"),
    langLabel: P("langLabel"),

    nav: {
      about: P("navAbout"),
      services: P("navServices"),
      projects: P("navProjects"),
      team: P("navTeam"),
      news: P("navNews"),
      careers: P("navCareers"),
      faq: P("navFaq"),
      contact: P("navContact")
    },

    cta: {
      contact: P("ctaContact"),
      services: P("ctaServices"),
      download: P("ctaDownload"),
      consult: P("ctaConsult"),
      readMore: P("ctaReadMore"),
      apply: P("ctaApply"),
      directions: P("ctaDirections"),
      chat: P("ctaChat"),
      toTop: P("ctaToTop"),
      viewDetails: P("ctaViewDetails")
    },

    hero: {
      eyebrow: P("heroEyebrow"),
      lead: P("heroLead"),
      chipYear: P("heroChipYear"),
      chipCert: P("heroBadge"),
      imgAlt: P("heroImgAlt")
    },

    about: {
      eyebrow: P("aboutEyebrow"),
      title: P("aboutTitle"),
      timelineTitle: P("aboutTimelineTitle"),
      visionTitle: P("aboutVisionTitle"),
      missionTitle: P("aboutMissionTitle"),
      valuesTitle: P("aboutValuesTitle"),
      certTitle: P("aboutCertTitle")
    },

    stats: { title: P("statsTitle") },

    services: {
      eyebrow: P("servicesEyebrow"),
      title: P("servicesTitle"),
      lead: P("servicesLead")
    },

    projects: {
      eyebrow: P("projectsEyebrow"),
      title: P("projectsTitle"),
      lead: P("projectsLead"),
      clientLabel: P("projectsClientLabel"),
      clientsTitle: P("projectsClientsTitle"),
      testimonialsTitle: P("projectsTestimonialsTitle"),
      rating: P("projectsRating"),
      filterLabel: P("projectsFilterLabel"),
      filterAll: P("projectsFilterAll"),
      showing: P("projectsShowing"),
      empty: P("projectsEmpty"),
      locationLabel: P("projectsLocationLabel"),
      dialogCta: P("projectsDialogCta")
    },

    team: {
      eyebrow: P("teamEyebrow"),
      title: P("teamTitle"),
      lead: P("teamLead")
    },

    news: {
      eyebrow: P("newsEyebrow"),
      title: P("newsTitle"),
      lead: P("newsLead"),
      close: P("newsClose")
    },

    careers: {
      eyebrow: P("careersEyebrow"),
      title: P("careersTitle"),
      lead: P("careersLead"),
      subjectPrefix: P("careersSubjectPrefix"),
      general: P("careersGeneral")
    },

    faq: {
      eyebrow: P("faqEyebrow"),
      title: P("faqTitle"),
      lead: P("faqLead")
    },

    contact: {
      eyebrow: P("contactEyebrow"),
      title: P("contactTitle"),
      lead: P("contactLead"),
      address: P("contactAddressLabel"),
      phone: P("contactPhoneLabel"),
      email: P("contactEmailLabel"),
      whatsapp: P("contactWhatsappLabel"),
      hours: P("contactHoursLabel"),
      follow: P("contactFollowLabel"),
      mapTitle: P("contactMapTitle")
    },

    form: {
      title: P("formTitle"),
      name: P("formNameLabel"),
      namePh: P("formNamePlaceholder"),
      email: P("formEmailLabel"),
      emailPh: P("formEmailPlaceholder"),
      phone: P("formPhoneLabel"),
      phonePh: P("formPhonePlaceholder"),
      optional: P("formOptional"),
      service: P("formServiceLabel"),
      general: P("formServiceGeneral"),
      message: P("formMessageLabel"),
      messagePh: P("formMessagePlaceholder"),
      submit: P("formSubmit"),
      sending: P("formSending"),
      success: P("formSuccess"),
      error: P("formError"),
      mailtoNote: P("formMailtoNote"),
      mailtoLink: P("formMailtoLink"),
      errRequired: P("formErrRequired"),
      errEmail: P("formErrEmail"),
      errShort: P("formErrShort"),
      subjectPrefix: P("formSubjectPrefix")
    },

    footer: {
      quick: P("footerQuick"),
      services: P("footerServices"),
      contact: P("footerContact"),
      rights: P("footerRights")
    }
  },

  /* =====================================================================
     4. TENTANG KAMI
     Ikon yang tersedia ada di README.md (bagian "Daftar ikon").
     ===================================================================== */
  about: {
    paragraphs: [
      {
        id: "{name} berdiri pada tahun {year} di {city} sebagai kontraktor sipil skala menengah. Berkat kepercayaan klien dan disiplin pada mutu, kami tumbuh menjadi perusahaan dengan enam bidang usaha yang saling melengkapi: konstruksi, energi, teknologi informasi, logistik, perdagangan, dan konsultansi bisnis.",
        en: "{name} was founded in {year} in {city} as a mid-sized civil contractor. Thanks to our clients’ trust and our discipline on quality, we have grown into a company with six complementary business lines: construction, energy, information technology, logistics, trading, and business consulting."
      },
      {
        id: "Hari ini ratusan profesional bekerja di kantor pusat dan lokasi proyek di berbagai provinsi. Kami memegang teguh keselamatan kerja, kepatuhan hukum, dan transparansi dalam setiap kontrak, karena kepercayaan adalah modal terbesar kami.",
        en: "Today hundreds of professionals work at our head office and at project sites across many provinces. We hold firmly to workplace safety, legal compliance, and transparency in every contract, because trust is our greatest asset."
      }
    ],

    timeline: [
      { year: String(V.year), text: { id: "Berdiri di {city} sebagai kontraktor sipil.", en: "Founded in {city} as a civil contractor." } },
      { year: "2014", text: { id: "Memperluas layanan ke logistik dan perdagangan umum.", en: "Expanded into logistics and general trading." } },
      { year: "2018", text: { id: "Memasuki sektor energi dengan proyek jaringan listrik pertama.", en: "Entered the energy sector with our first power-grid project." } },
      { year: "2021", text: { id: "Meraih sertifikasi ISO 9001, ISO 14001, dan ISO 45001.", en: "Achieved ISO 9001, ISO 14001, and ISO 45001 certification." } },
      { year: "2025", text: { id: "Meluncurkan divisi teknologi informasi dan membuka kantor perwakilan kedua.", en: "Launched the information technology division and opened a second representative office." } }
    ],

    vision: {
      id: V.visionId,
      en: V.visionEn
    },

    mission: slotsOf("mission", MAX.mission, "").map((i) => PL("mission" + i)),
    values: [
      { icon: "shield-check", title: { id: "Integritas", en: "Integrity" }, text: { id: "Jujur dalam ucapan dan kontrak. Kami menolak segala bentuk suap.", en: "Honest in word and contract. We reject every form of bribery." } },
      { icon: "award", title: { id: "Profesional", en: "Professionalism" }, text: { id: "Bekerja dengan standar tinggi, berbasis data, dan tanggung jawab yang jelas.", en: "We work to high standards, driven by data and clear accountability." } },
      { icon: "handshake", title: { id: "Kolaborasi", en: "Collaboration" }, text: { id: "Klien, mitra, dan tim adalah satu kesatuan dalam mencapai hasil.", en: "Clients, partners, and teams work as one to reach results." } },
      { icon: "lightbulb", title: { id: "Inovasi", en: "Innovation" }, text: { id: "Terus mencari cara yang lebih efisien dan lebih aman.", en: "Always looking for more efficient and safer ways." } },
      { icon: "hard-hat", title: { id: "Keselamatan", en: "Safety" }, text: { id: "Pulang dengan selamat adalah target pertama di setiap lokasi kerja.", en: "Going home safe is the first target at every work site." } },
      { icon: "leaf", title: { id: "Keberlanjutan", en: "Sustainability" }, text: { id: "Menjaga lingkungan agar pembangunan hari ini tidak merugikan esok.", en: "Protecting the environment so today’s development does not cost tomorrow." } }
    ],

    // GANTI — tulis hanya legalitas dan sertifikat yang benar-benar dimiliki perusahaan
    certifications: [
      { icon: "badge-check", name: { id: "NIB & Izin Usaha", en: "Business ID & Licenses" }, detail: { id: "Terdaftar resmi melalui sistem OSS", en: "Officially registered through the OSS system" } },
      { icon: "award", name: "ISO 9001:2015", detail: { id: "Sistem manajemen mutu", en: "Quality management system" } },
      { icon: "leaf", name: "ISO 14001:2015", detail: { id: "Sistem manajemen lingkungan", en: "Environmental management system" } },
      { icon: "hard-hat", name: "ISO 45001:2018", detail: { id: "Keselamatan dan kesehatan kerja", en: "Occupational health and safety" } },
      { icon: "shield-check", name: { id: "SBU Konstruksi", en: "Construction SBU" }, detail: { id: "Sertifikat Badan Usaha Jasa Konstruksi", en: "Construction Services Business Certificate" } }
    ]
  },

  /* =====================================================================
     5. ANGKA PENCAPAIAN
     "auto: years" = dihitung otomatis dari config.foundedYear.
     ===================================================================== */
  stats: [
    { auto: "years", suffix: V.statSuffix, icon: "calendar-check", label: P("statYearsLabel") },
    { value: V.statProjects, suffix: V.statSuffix, icon: "folder-check", label: P("statProjectsLabel") },
    { value: V.statClients, suffix: V.statSuffix, icon: "handshake", label: P("statClientsLabel") },
    { value: V.statStaff, suffix: V.statSuffix, icon: "users", label: P("statStaffLabel") }
  ],

  /* =====================================================================
     6. BIDANG USAHA (LINE OF BUSINESS)
     "id" harus unik. Tiap layanan otomatis muncul di pilihan formulir kontak.
     ===================================================================== */
  services: slotsOf("service", MAX.service, "Title").map((i) => ({
    id: V["service" + i + "Code"] || ("layanan" + i),
    icon: V["service" + i + "Icon"] || "building-2",
    title: PL("service" + i + "Title"),
    short: hasText("service" + i + "Short") ? PL("service" + i + "Short") : PL("service" + i + "Title"),
    desc: PL("service" + i + "Desc"),
    items: linesOf("service", i, "Item", MAX.serviceItem)
  })),
  /* =====================================================================
     7. PROYEK, KLIEN, TESTIMONI  (GANTI semuanya dengan data asli)
     Tiap proyek memakai "service" (id bidang usaha di atas) untuk tombol filter.
     Foto proyek opsional: tambahkan  image: "assets/img/nama-file.jpg"
     ===================================================================== */
  projects: slotsOf("project", MAX.project, "Title").map((i) => ({
    service: V["project" + i + "Service"] || "",
    icon: V["project" + i + "Icon"] || "building-2",
    image: V["project" + i + "Image"] || "",
    title: PL("project" + i + "Title"),
    desc: PL("project" + i + "Desc"),
    location: V["project" + i + "Location"],
    year: V["project" + i + "Year"],
    client: V["project" + i + "Client"],
    details: linesOf("project", i, "Detail", MAX.detail)
  })),

  clients: Array.from({ length: MAX.client }, (_, k) => V["client" + (k + 1)]).filter((c) => filled(c)),

  testimonials: slotsOf("testimony", MAX.testimony, "Quote").map((i) => ({
    quote: PL("testimony" + i + "Quote"),
    name: V["testimony" + i + "Name"],
    role: PL("testimony" + i + "Role"),
    company: V["testimony" + i + "Company"]
  })),
  /* =====================================================================
     8. TIM MANAJEMEN  (GANTI)
     Foto opsional: tambahkan  photo: "assets/img/nama-file.jpg"
     ===================================================================== */
  team: Array.from({ length: MAX.member }, (_, k) => k + 1).filter((i) => filled(V["member" + i + "Name"])).map((i) => ({
    name: V["member" + i + "Name"],
    initials: V["member" + i + "Initials"] || "",
    photo: V["member" + i + "Photo"] || "",
    role: PL("member" + i + "Role"),
    bio: PL("member" + i + "Bio")
  })),
  /* =====================================================================
     9. BERITA  (tanggal format TAHUN-BULAN-TANGGAL; "id" harus unik)
     ===================================================================== */
  news: slotsOf("news", MAX.news, "Title").map((i) => ({
    id: V["news" + i + "Code"] || ("berita" + i),
    date: V["news" + i + "Date"],
    icon: V["news" + i + "Icon"] || "award",
    category: PL("news" + i + "Category"),
    title: PL("news" + i + "Title"),
    excerpt: PL("news" + i + "Excerpt"),
    body: linesOf("news", i, "Body", MAX.body)
  })),
  /* =====================================================================
     10. LOWONGAN KARIR  (GANTI; hapus blok jika tidak ada lowongan)
     ===================================================================== */
  careers: [
    {
      title: { id: "Site Engineer (Sipil)", en: "Site Engineer (Civil)" },
      dept: { id: "Konstruksi", en: "Construction" },
      location: { id: "Surabaya", en: "Surabaya" },
      type: { id: "Penuh waktu", en: "Full-time" },
      requirements: [
        { id: "S1 Teknik Sipil, pengalaman minimal 2 tahun", en: "Bachelor’s in Civil Engineering, 2+ years of experience" },
        { id: "Mampu membaca gambar kerja dan menyusun laporan progres", en: "Able to read shop drawings and write progress reports" },
        { id: "Bersedia ditempatkan di lokasi proyek", en: "Willing to be stationed at project sites" }
      ]
    },
    {
      title: { id: "Software Engineer (Full-stack)", en: "Software Engineer (Full-stack)" },
      dept: { id: "Teknologi Informasi", en: "Information Technology" },
      location: { id: "{city} (hibrida)", en: "{city} (hybrid)" },
      type: { id: "Penuh waktu", en: "Full-time" },
      requirements: [
        { id: "Pengalaman 3+ tahun dengan JavaScript dan basis data", en: "3+ years of experience with JavaScript and databases" },
        { id: "Terbiasa membangun dan memelihara layanan web", en: "Used to building and maintaining web services" },
        { id: "Memahami dasar keamanan aplikasi", en: "Understands application security basics" }
      ]
    },
    {
      title: { id: "Staf Logistik & Gudang", en: "Logistics & Warehouse Officer" },
      dept: { id: "Logistik", en: "Logistics" },
      location: { id: "Makassar", en: "Makassar" },
      type: { id: "Kontrak 1 tahun", en: "1-year contract" },
      requirements: [
        { id: "D3/S1 semua jurusan, teliti dan rapi dalam pencatatan", en: "Diploma/Bachelor’s in any field, careful and tidy with records" },
        { id: "Menguasai Excel; pengalaman sistem gudang menjadi nilai tambah", en: "Proficient in Excel; warehouse system experience is a plus" },
        { id: "Bersedia bekerja dengan jadwal bergilir", en: "Willing to work rotating shifts" }
      ]
    }
  ],

  /* =====================================================================
     11. FAQ
     ===================================================================== */
  faq: [
    {
      q: { id: "Bidang usaha apa saja yang dilayani {short}?", en: "Which business lines does {short} serve?" },
      a: {
        id: "Kami melayani enam bidang: konstruksi dan infrastruktur, energi dan utilitas, teknologi informasi, logistik dan distribusi, perdagangan umum, serta konsultansi bisnis. Anda bisa memakai satu layanan saja atau menggabungkannya dalam satu kontrak.",
        en: "We serve six areas: construction and infrastructure, energy and utilities, information technology, logistics and distribution, general trading, and business consulting. You can use a single service or combine several under one contract."
      }
    },
    {
      q: { id: "Bagaimana cara meminta penawaran?", en: "How do I request a quotation?" },
      a: {
        id: "Isi formulir di bagian Kontak, kirim pesan lewat WhatsApp, atau email kami. Sertakan lingkup pekerjaan, lokasi, dan perkiraan jadwal. Tim kami membalas dalam 1×24 jam kerja.",
        en: "Fill in the form in the Contact section, message us on WhatsApp, or email us. Include the scope of work, location, and expected schedule. Our team replies within one business day."
      }
    },
    {
      q: { id: "Apakah {short} menangani proyek di luar {city}?", en: "Do you take on projects outside {city}?" },
      a: {
        id: "Ya. Kami pernah bekerja di berbagai provinsi dan memiliki kantor perwakilan untuk mendukung proyek di kawasan timur Indonesia.",
        en: "Yes. We have worked in many provinces and keep a representative office to support projects in eastern Indonesia."
      }
    },
    {
      q: { id: "Sertifikasi apa yang dimiliki {short}?", en: "What certifications does {short} hold?" },
      a: {
        id: "Kami memiliki ISO 9001 (mutu), ISO 14001 (lingkungan), ISO 45001 (keselamatan dan kesehatan kerja), serta SBU Konstruksi. Salinan dokumen tersedia atas permintaan.",
        en: "We hold ISO 9001 (quality), ISO 14001 (environment), ISO 45001 (occupational health and safety), and a Construction SBU. Copies are available on request."
      }
    },
    {
      q: { id: "Apakah {short} menerima kerja sama sebagai mitra atau subkontraktor?", en: "Do you work with partners or subcontractors?" },
      a: {
        id: "Ya, kami terbuka bagi pemasok dan subkontraktor yang memenuhi standar mutu serta keselamatan kami. Kirim profil perusahaan Anda ke email kami untuk proses verifikasi.",
        en: "Yes, we welcome suppliers and subcontractors that meet our quality and safety standards. Send your company profile to our email for verification."
      }
    },
    {
      q: { id: "Bagaimana cara melamar pekerjaan?", en: "How do I apply for a job?" },
      a: {
        id: "Lihat lowongan di bagian Karir, lalu tekan tombol Lamar atau kirim CV ke email karir kami. Hanya kandidat yang sesuai kualifikasi yang akan dihubungi.",
        en: "See the openings in the Careers section, then press Apply or send your CV to our careers email. Only candidates who match the qualifications will be contacted."
      }
    }
  ]
};
