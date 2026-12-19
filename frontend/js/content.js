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
const MAX = { mission: 6, service: 8, serviceItem: 5, project: 12, detail: 4, client: 12, testimony: 6, member: 8, news: 6, body: 5, career: 8, req: 5 };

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

    hours: slotsOf("hours", 5, "Days").map((i) => ({ days: PL("hours" + i + "Days"), time: PL("hours" + i + "Time") })),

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
    paragraphs: slotsOf("aboutPara", 4, "").map((i) => PL("aboutPara" + i)),

    timeline: slotsOf("timeline", 8, "Text").map((i) => ({ year: filled(V["timeline" + i + "Year"]) ? V["timeline" + i + "Year"] : String(V.year), text: PL("timeline" + i + "Text") })),

    vision: {
      id: V.visionId,
      en: V.visionEn
    },

    mission: slotsOf("mission", MAX.mission, "").map((i) => PL("mission" + i)),
    values: slotsOf("value", 8, "Title").map((i) => ({ icon: V["value" + i + "Icon"] || "award", title: PL("value" + i + "Title"), text: PL("value" + i + "Text") })),

    // GANTI — tulis hanya legalitas dan sertifikat yang benar-benar dimiliki perusahaan
    certifications: slotsOf("cert", 8, "Name").map((i) => ({ icon: V["cert" + i + "Icon"] || "badge-check", name: PL("cert" + i + "Name"), detail: PL("cert" + i + "Detail") }))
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
     10. LOWONGAN KARIR  (diisi di js/variabel.js, bagian LOWONGAN KARIR; tanpa coding)
     ===================================================================== */
  careers: slotsOf("career", MAX.career, "Title").map((i) => ({
    title: PL("career" + i + "Title"),
    dept: PL("career" + i + "Dept"),
    location: PL("career" + i + "Location"),
    type: PL("career" + i + "Type"),
    requirements: linesOf("career", i, "Req", MAX.req)
  })),


  /* =====================================================================
     11. FAQ
     ===================================================================== */
  faq: slotsOf("faq", 10, "Q").map((i) => ({ q: PL("faq" + i + "Q"), a: PL("faq" + i + "A") }))
};
