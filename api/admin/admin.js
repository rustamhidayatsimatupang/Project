/* Halaman admin: semua formulir dibangun dari SKEMA di bawah. Tidak ada coding yang diperlukan pemakai. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach((c) => c != null && c !== false && c !== true && n.append(c.nodeType ? c : document.createTextNode(c)));
    return n;
  };

  /* ---------------- SKEMA ---------------- */
  // Jenis kolom: text, area, num, date, bool, color, icon, image, bi (dua bahasa), biarea (dua bahasa, teks panjang)
  const ICONS = ['building-2','zap','cpu','truck','package','briefcase','map-pin','phone','mail','clock','calendar','calendar-check','globe','users','target','eye','heart','handshake','lightbulb','leaf','hard-hat','shield-check','award','badge-check','factory','store','layers','hammer','server','network','boxes','ship','warehouse','sun','plug','route','scale','trending-up','folder-check','file-text','graduation-cap','settings','chart-line','star','check','circle-check'];

  const list = (prefix, count, titleKey, fields, label) => ({ type: 'list', prefix, count, titleKey, fields, label });
  // Kolom dua bahasa dari nama dasar: bi2('navAbout', 'Menu Tentang') -> navAboutId + navAboutEn.
  const bi2 = (k, l, h, area) => ({ k, t: area ? 'biarea' : 'bi', l, suffix: [k + 'Id', k + 'En'], ...(h ? { h } : {}) });

  const SECTIONS = [
    { group: 'Umum' },
    { id: 'identity', icon: '🏢', title: 'Identitas perusahaan', help: 'Nama, slogan, dan deskripsi yang tampil di bagian atas website.', blocks: [
      { title: 'Nama perusahaan', fields: [
        { k: 'name', t: 'text', l: 'Nama lengkap', h: 'Tampil di judul halaman dan footer.' },
        { k: 'brand', t: 'text', l: 'Nama di header dan logo' },
        { k: 'short', t: 'text', l: 'Nama pendek', h: 'Dipakai di kalimat berita dan FAQ.' },
        { k: 'year', t: 'num', l: 'Tahun berdiri', h: 'Dipakai juga untuk menghitung "tahun pengalaman".' },
        { k: 'city', t: 'text', l: 'Kota kantor pusat' } ] },
      { title: 'Logo perusahaan dan tampilan saat tautan dibagikan', hint: 'Cukup unggah satu logo perusahaan. Logo itu tampil di header, footer, dan halaman 404, lalu otomatis dipakai juga sebagai ikon tab browser dan ikon aplikasi di ponsel. Kolom ikon di bawahnya hanya diisi bila Anda ingin ikon yang berbeda dari logo.', fields: [
        { k: 'website', t: 'text', l: 'Alamat website (diawali https:// dan diakhiri /)', h: 'Dipakai Google dan pratinjau tautan. Isi alamat final setelah domain aktif.', full: true },
        { k: 'logoFile', t: 'image', l: 'Logo perusahaan', h: 'Unggah dari komputer. SVG atau PNG persegi, mis. 512 x 512 piksel (PNG dianjurkan agar ikon ponsel tajam). Kosong = logo bawaan template.', full: true },
        { k: 'faviconFile', t: 'image', l: 'Ikon tab browser (opsional)', h: 'Kosong = memakai logo perusahaan di atas.' },
        { k: 'appIconFile', t: 'image', l: 'Ikon aplikasi di ponsel (opsional)', h: 'PNG persegi, minimal 512 x 512 piksel. Kosong = memakai logo perusahaan bila berformat PNG, jika tidak ikon bawaan.' },
        { k: 'ogImage', t: 'image', l: 'Gambar pratinjau saat tautan dibagikan', h: 'Ukuran 1200 x 630 piksel. Tampil di WhatsApp, LinkedIn, dan lainnya.' } ] },
      { title: 'Slogan', fields: [
        { k: 'slogan', t: 'bi', l: 'Slogan (bagian awal)', suffix: ['sloganId', 'sloganEn'] },
        { k: 'sloganAccent', t: 'bi', l: 'Slogan (bagian yang berwarna)', suffix: ['sloganAccentId', 'sloganAccentEn'] },
        { k: 'desc', t: 'biarea', l: 'Deskripsi singkat', suffix: ['descId', 'descEn'], h: 'Tampil di Google dan saat tautan dibagikan. Boleh memakai {name}, {city}, {year}.' } ] },
      { title: 'Bagian paling atas halaman', fields: [
        { k: 'heroEyebrow', t: 'bi', l: 'Teks kecil di atas judul', suffix: ['heroEyebrowId', 'heroEyebrowEn'] },
        { k: 'heroLead', t: 'biarea', l: 'Kalimat pembuka', suffix: ['heroLeadId', 'heroLeadEn'] },
        { k: 'heroImage', t: 'image', l: 'Foto bagian atas (opsional)', h: 'Foto lebar sekitar 1200 piksel. Terisi = menggantikan ilustrasi bawaan. Kosong = pakai ilustrasi bawaan.' },
        bi2('heroImgAlt', 'Deskripsi foto/ilustrasi (untuk pembaca layar)', 'Menjelaskan gambar bagi pengguna tunanetra dan mesin pencari.'),
        bi2('heroChipYear', 'Teks kecil di gambar', 'Boleh memakai {year}. Mis. "Sejak {year}".'),
        { k: 'heroBadge', t: 'bi', l: 'Lencana (mis. "Bersertifikat ISO")', suffix: ['heroBadgeId', 'heroBadgeEn'], h: 'Kosongkan bila tidak ada.' },
        { k: 'vision', t: 'biarea', l: 'Visi', suffix: ['visionId', 'visionEn'] } ] },
      { title: 'Angka pencapaian', fields: [
        { k: 'statProjects', t: 'num', l: 'Jumlah proyek selesai' }, { k: 'statClients', t: 'num', l: 'Jumlah klien' },
        { k: 'statStaff', t: 'num', l: 'Jumlah karyawan' }, { k: 'statSuffix', t: 'text', l: 'Tanda setelah angka', h: 'Mis. "+"' } ] },
    ] },
    { id: 'contact', icon: '📞', title: 'Kontak dan alamat', help: 'Telepon, email, alamat kantor, dan media sosial.', blocks: [
      { title: 'Kontak', fields: [
        { k: 'email', t: 'text', l: 'Email umum' }, { k: 'careersEmail', t: 'text', l: 'Email untuk lamaran kerja', h: 'Tujuan tombol "Lamar".' },
        { k: 'phone', t: 'text', l: 'Telepon kantor' },
        { k: 'whatsappNumber', t: 'text', l: 'Nomor WhatsApp (tanpa +, mis. 62812…)', h: 'Kosongkan untuk menyembunyikan tombol WhatsApp.' },
        { k: 'whatsappDisplay', t: 'text', l: 'Tampilan nomor WhatsApp', h: 'Mis. +62 812-0000-0000' } ] },
      { title: 'Alamat kantor', fields: [
        { k: 'street', t: 'text', l: 'Jalan dan gedung', full: true }, { k: 'locality', t: 'text', l: 'Kecamatan / kota' },
        { k: 'region', t: 'text', l: 'Provinsi' }, { k: 'postalCode', t: 'text', l: 'Kode pos' },
        bi2('countryName', 'Nama negara', 'Tampil di bawah alamat.'),
        { k: 'mapQuery', t: 'text', l: 'Alamat untuk peta', h: 'Dipakai peta dan tombol Petunjuk arah.', full: true },
        { k: 'mapEmbedUrl', t: 'text', l: 'Alamat sematan peta Google (opsional)', h: 'Di Google Maps: Bagikan, lalu Sematkan peta, salin alamat yang ada di src="...". Kosong = peta dibuat dari alamat di atas.', full: true },
        { k: 'mapZoom', t: 'num', l: 'Zoom peta (1 sampai 21)' }, bi2('contactMapTitle', 'Judul peta (untuk pembaca layar)') ] },
      { title: 'Media sosial', fields: [
        { k: 'linkedin', t: 'text', l: 'LinkedIn (alamat lengkap)' }, { k: 'instagram', t: 'text', l: 'Instagram' },
        { k: 'facebook', t: 'text', l: 'Facebook' }, { k: 'youtube', t: 'text', l: 'YouTube' },
        { k: 'x', t: 'text', l: 'X (Twitter)' }, { k: 'tiktok', t: 'text', l: 'TikTok' } ] },
      list('hours', 5, 'DaysId', [{ k: 'Days', t: 'bi', l: 'Hari (mis. Senin - Jumat)' }, { k: 'Time', t: 'bi', l: 'Jam (mis. 08.00 - 17.00 WIB)' }], 'Jam operasional'),
    ] },
    { group: 'Isi halaman' },
    { id: 'services', icon: '🛠️', title: 'Bidang usaha', help: 'Layanan atau lini bisnis perusahaan. Tambah, hapus, dan ubah urutannya di sini.', blocks: [
      list('service', 8, 'TitleId', [
        { k: 'Code', t: 'text', l: 'Kode unik (huruf kecil, tanpa spasi)', h: 'Dipakai tombol filter proyek. Jangan diubah bila sudah dipakai proyek.' },
        { k: 'Icon', t: 'icon', l: 'Ikon' },
        { k: 'Title', t: 'bi', l: 'Judul' }, { k: 'Short', t: 'bi', l: 'Nama pendek (tombol filter)' },
        { k: 'Desc', t: 'biarea', l: 'Deskripsi' },
        { k: 'Item1', t: 'bi', l: 'Butir layanan 1' }, { k: 'Item2', t: 'bi', l: 'Butir layanan 2' }, { k: 'Item3', t: 'bi', l: 'Butir layanan 3' },
        { k: 'Item4', t: 'bi', l: 'Butir layanan 4' }, { k: 'Item5', t: 'bi', l: 'Butir layanan 5' } ], 'Bidang usaha') ] },
    { id: 'projects', icon: '📁', title: 'Proyek dan klien', help: 'Portofolio proyek, daftar klien, dan testimoni.', blocks: [
      list('project', 12, 'TitleId', [
        { k: 'Service', t: 'text', l: 'Kode bidang usaha', h: 'Isi dengan "Kode unik" dari menu Bidang usaha, mis. construction.' },
        { k: 'Icon', t: 'icon', l: 'Ikon' }, { k: 'Image', t: 'image', l: 'Foto proyek' },
        { k: 'Title', t: 'bi', l: 'Nama proyek' }, { k: 'Desc', t: 'biarea', l: 'Deskripsi singkat' },
        { k: 'Location', t: 'text', l: 'Lokasi' }, { k: 'Year', t: 'num', l: 'Tahun' }, { k: 'Client', t: 'text', l: 'Klien' },
        { k: 'Detail1', t: 'biarea', l: 'Rincian paragraf 1' }, { k: 'Detail2', t: 'biarea', l: 'Rincian paragraf 2' },
        { k: 'Detail3', t: 'biarea', l: 'Rincian paragraf 3' }, { k: 'Detail4', t: 'biarea', l: 'Rincian paragraf 4' } ], 'Proyek'),
      list('client', 12, '', [{ k: '', t: 'text', l: 'Nama klien' }], 'Klien (dipercaya oleh)'),
      list('testimony', 6, 'Name', [
        { k: 'Quote', t: 'biarea', l: 'Kutipan' }, { k: 'Name', t: 'text', l: 'Nama' }, { k: 'Role', t: 'bi', l: 'Jabatan' }, { k: 'Company', t: 'text', l: 'Perusahaan' } ], 'Testimoni') ] },
    { id: 'team', icon: '👥', title: 'Tim manajemen', help: 'Kartu pimpinan. Tambah, hapus, dan ubah urutannya di sini.', blocks: [
      list('member', 8, 'Name', [
        { k: 'Name', t: 'text', l: 'Nama' }, { k: 'Initials', t: 'text', l: 'Inisial', h: 'Dipakai bila tidak ada foto.' },
        { k: 'Photo', t: 'image', l: 'Foto' }, { k: 'Role', t: 'bi', l: 'Jabatan' }, { k: 'Bio', t: 'biarea', l: 'Profil singkat' } ], 'Anggota tim') ] },
    { id: 'news', icon: '📰', title: 'Berita', help: 'Kabar terbaru perusahaan. Urutan tampil mengikuti urutan di sini.', blocks: [
      list('news', 6, 'TitleId', [
        { k: 'Code', t: 'text', l: 'Kode unik (huruf kecil)' }, { k: 'Date', t: 'date', l: 'Tanggal' }, { k: 'Icon', t: 'icon', l: 'Ikon' },
        { k: 'Category', t: 'bi', l: 'Kategori' }, { k: 'Title', t: 'bi', l: 'Judul' }, { k: 'Excerpt', t: 'biarea', l: 'Ringkasan' },
        { k: 'Body1', t: 'biarea', l: 'Paragraf 1' }, { k: 'Body2', t: 'biarea', l: 'Paragraf 2' }, { k: 'Body3', t: 'biarea', l: 'Paragraf 3' },
        { k: 'Body4', t: 'biarea', l: 'Paragraf 4' }, { k: 'Body5', t: 'biarea', l: 'Paragraf 5' } ], 'Berita') ] },
    { id: 'careers', icon: '💼', title: 'Lowongan kerja', help: 'Tombol "Lamar" membuka email ke alamat yang diatur di menu Kontak.', blocks: [
      list('career', 8, 'TitleId', [
        { k: 'Title', t: 'bi', l: 'Posisi' }, { k: 'Dept', t: 'bi', l: 'Divisi / bidang' }, { k: 'Location', t: 'bi', l: 'Lokasi' }, { k: 'Type', t: 'bi', l: 'Jenis kerja', h: 'Mis. Penuh waktu, Kontrak, Magang' },
        { k: 'Req1', t: 'bi', l: 'Persyaratan 1' }, { k: 'Req2', t: 'bi', l: 'Persyaratan 2' }, { k: 'Req3', t: 'bi', l: 'Persyaratan 3' },
        { k: 'Req4', t: 'bi', l: 'Persyaratan 4' }, { k: 'Req5', t: 'bi', l: 'Persyaratan 5' } ], 'Lowongan') ] },
    { id: 'faq', icon: '❓', title: 'Pertanyaan umum (FAQ)', help: 'Pertanyaan yang sering diajukan. Tambah, hapus, dan ubah urutannya di sini.', blocks: [
      list('faq', 10, 'QId', [{ k: 'Q', t: 'bi', l: 'Pertanyaan' }, { k: 'A', t: 'biarea', l: 'Jawaban' }], 'Pertanyaan') ] },
    { id: 'about', icon: '🏛️', title: 'Profil perusahaan', help: 'Seluruh bagian "Tentang Kami": judul, paragraf, visi, misi, jejak perjalanan, nilai, dan sertifikasi.', blocks: [
      { title: 'Judul bagian Tentang Kami', hint: 'Mis. "Berakar di {city}, Bekerja untuk Seluruh Negeri". Boleh memakai {city}, {name}, {short}, {year}.', fields: [
        bi2('aboutEyebrow', 'Teks kecil di atas judul'), bi2('aboutTitle', 'Judul utama') ] },
      { title: 'Judul sub-bagian', hint: 'Judul kecil di atas Visi, Misi, linimasa, nilai, dan sertifikasi.', fields: [
        bi2('aboutVisionTitle', 'Judul Visi'), bi2('aboutMissionTitle', 'Judul Misi'), bi2('aboutTimelineTitle', 'Judul Jejak Perjalanan (linimasa)'),
        bi2('aboutValuesTitle', 'Judul Nilai-nilai'), bi2('aboutCertTitle', 'Judul Sertifikasi') ] },
      { title: 'Visi', fields: [ { k: 'vision', t: 'biarea', l: 'Isi Visi', suffix: ['visionId', 'visionEn'] } ] },
      list('aboutPara', 4, 'Id', [{ k: '', t: 'biarea', l: 'Isi paragraf', suffixOnly: true }], 'Paragraf'),
      list('mission', 6, 'Id', [{ k: '', t: 'bi', l: 'Misi', suffixOnly: true }], 'Misi'),
      list('timeline', 8, 'TextId', [{ k: 'Year', t: 'text', l: 'Tahun', h: 'Kosong = tahun berdiri.' }, { k: 'Text', t: 'bi', l: 'Kejadian' }], 'Linimasa'),
      list('value', 8, 'TitleId', [{ k: 'Icon', t: 'icon', l: 'Ikon' }, { k: 'Title', t: 'bi', l: 'Nilai' }, { k: 'Text', t: 'biarea', l: 'Penjelasan' }], 'Nilai perusahaan'),
      list('cert', 8, 'NameId', [{ k: 'Icon', t: 'icon', l: 'Ikon' }, { k: 'Name', t: 'bi', l: 'Nama sertifikat / legalitas' }, { k: 'Detail', t: 'bi', l: 'Keterangan' }], 'Sertifikasi') ] },
    { id: 'texts', icon: '\u270F\uFE0F', title: 'Teks halaman', help: 'Judul bagian, kalimat pengantar, nama menu, tombol, dan formulir. Judul bagian Tentang Kami ada di menu Profil perusahaan. Kosongkan satu bahasa agar memakai bahasa lainnya.', blocks: [
      { title: 'Menu navigasi (atas halaman)', fields: [
        bi2('navAbout', 'Tentang'), bi2('navServices', 'Bidang usaha'), bi2('navProjects', 'Proyek'), bi2('navTeam', 'Tim'),
        bi2('navNews', 'Berita'), bi2('navCareers', 'Karir'), bi2('navFaq', 'FAQ'), bi2('navContact', 'Kontak'),
        bi2('brandSub', 'Teks kecil di bawah nama', 'Boleh memakai {year}. Mis. "Sejak {year}".') ] },
      { title: 'Angka pencapaian', fields: [
        bi2('statsTitle', 'Judul (untuk pembaca layar)'), bi2('statYearsLabel', 'Keterangan "tahun pengalaman"'), bi2('statProjectsLabel', 'Keterangan jumlah proyek'),
        bi2('statClientsLabel', 'Keterangan jumlah klien'), bi2('statStaffLabel', 'Keterangan jumlah karyawan') ] },
      { title: 'Bagian Bidang usaha', fields: [
        bi2('servicesEyebrow', 'Teks kecil di atas judul'), bi2('servicesTitle', 'Judul'), bi2('servicesLead', 'Kalimat pengantar', '', true) ] },
      { title: 'Bagian Proyek dan klien', fields: [
        bi2('projectsEyebrow', 'Teks kecil di atas judul'), bi2('projectsTitle', 'Judul'), bi2('projectsLead', 'Kalimat pengantar', '', true),
        bi2('projectsFilterAll', 'Tombol filter "Semua"'), bi2('projectsShowing', 'Kalimat jumlah proyek', 'Wajib memuat {n}, yaitu tempat angka jumlah proyek.'),
        bi2('projectsEmpty', 'Pesan bila filter kosong'), bi2('projectsClientsTitle', 'Judul daftar klien'), bi2('projectsTestimonialsTitle', 'Judul testimoni'),
        bi2('projectsClientLabel', 'Label "Klien"'), bi2('projectsLocationLabel', 'Label "Lokasi"'), bi2('projectsDialogCta', 'Tombol di jendela rincian proyek') ] },
      { title: 'Bagian Tim', fields: [ bi2('teamEyebrow', 'Teks kecil di atas judul'), bi2('teamTitle', 'Judul'), bi2('teamLead', 'Kalimat pengantar', '', true) ] },
      { title: 'Bagian Berita', fields: [ bi2('newsEyebrow', 'Teks kecil di atas judul'), bi2('newsTitle', 'Judul', 'Boleh memakai {short}.'), bi2('newsLead', 'Kalimat pengantar', '', true), bi2('newsClose', 'Tombol tutup') ] },
      { title: 'Bagian Karir', fields: [
        bi2('careersEyebrow', 'Teks kecil di atas judul'), bi2('careersTitle', 'Judul'), bi2('careersLead', 'Kalimat pengantar', '', true),
        bi2('careersGeneral', 'Kalimat bila tidak ada posisi yang cocok', 'Diikuti alamat email lamaran kerja secara otomatis.'), bi2('careersSubjectPrefix', 'Awalan subjek email lamaran') ] },
      { title: 'Bagian FAQ', fields: [ bi2('faqEyebrow', 'Teks kecil di atas judul'), bi2('faqTitle', 'Judul'), bi2('faqLead', 'Kalimat pengantar', '', true) ] },
      { title: 'Bagian Kontak', fields: [
        bi2('contactEyebrow', 'Teks kecil di atas judul'), bi2('contactTitle', 'Judul'), bi2('contactLead', 'Kalimat pengantar', '', true),
        bi2('contactAddressLabel', 'Label "Alamat"'), bi2('contactPhoneLabel', 'Label "Telepon"'), bi2('contactEmailLabel', 'Label "Email"'),
        bi2('contactWhatsappLabel', 'Label "WhatsApp"'), bi2('contactHoursLabel', 'Label "Jam operasional"'), bi2('contactFollowLabel', 'Label "Ikuti kami"') ] },
      { title: 'Formulir pesan', fields: [
        bi2('formTitle', 'Judul formulir'), bi2('formNameLabel', 'Label nama'), bi2('formEmailLabel', 'Label email'), bi2('formPhoneLabel', 'Label telepon'),
        bi2('formServiceLabel', 'Label pilihan layanan'), bi2('formServiceGeneral', 'Pilihan "umum"'), bi2('formMessageLabel', 'Label pesan'),
        bi2('formSubmit', 'Tombol kirim'), bi2('formSending', 'Teks saat mengirim'), bi2('formSuccess', 'Pesan berhasil terkirim', '', true), bi2('formError', 'Pesan gagal terkirim', '', true),
        { k: 'formShowPhone', t: 'bool', l: 'Tampilkan kolom telepon' }, { k: 'formShowService', t: 'bool', l: 'Tampilkan pilihan layanan' },
        { k: 'formMessageMinLength', t: 'num', l: 'Panjang minimum pesan (huruf)', h: '0 sampai 200.' } ] },
      { title: 'Formulir: teks bantu dan pesan kesalahan', fields: [
        bi2('formNamePlaceholder', 'Contoh isian nama'), bi2('formEmailPlaceholder', 'Contoh isian email'), bi2('formPhonePlaceholder', 'Contoh isian telepon'),
        bi2('formMessagePlaceholder', 'Contoh isian pesan'), bi2('formOptional', 'Tulisan "opsional"'),
        bi2('formErrRequired', 'Galat: kolom wajib diisi'), bi2('formErrEmail', 'Galat: email tidak valid'), bi2('formErrShort', 'Galat: pesan terlalu pendek', 'Boleh memakai {n} untuk jumlah huruf minimum.'),
        bi2('formMailtoNote', 'Catatan bila memakai aplikasi email'), bi2('formMailtoLink', 'Tautan membuka aplikasi email'), bi2('formSubjectPrefix', 'Awalan subjek pesan') ] },
      { title: 'Tujuan formulir', hint: 'Ke mana pesan dikirim. Biarkan "/api/contact" agar pesan masuk ke menu Pesan masuk di admin ini.', fields: [
        { k: 'formEndpoint', t: 'text', l: 'Alamat tujuan formulir', h: '"/api/contact" = server website ini. Atau alamat Web3Forms/Formspree. Kosong = membuka aplikasi email pengunjung.', full: true },
        { k: 'formAccessKey', t: 'text', l: 'Access Key (khusus Web3Forms)' } ] },
      { title: 'Tombol dan tautan', fields: [
        bi2('ctaContact', 'Tombol "Hubungi kami"'), bi2('ctaServices', 'Tombol lihat bidang usaha'), bi2('ctaDownload', 'Tombol unduh company profile'),
        bi2('ctaConsult', 'Tombol konsultasi'), bi2('ctaReadMore', 'Tombol baca selengkapnya'), bi2('ctaApply', 'Tombol lamar'),
        bi2('ctaDirections', 'Tombol petunjuk arah'), bi2('ctaChat', 'Tombol chat WhatsApp'), bi2('ctaViewDetails', 'Tombol lihat rincian'), bi2('ctaToTop', 'Tombol kembali ke atas') ] },
      { title: 'Footer (bagian paling bawah)', fields: [
        bi2('footerQuick', 'Judul tautan cepat'), bi2('footerServices', 'Judul daftar bidang usaha'), bi2('footerContact', 'Judul kontak'),
        bi2('footerRights', 'Kalimat hak cipta', 'Boleh memakai {thisYear} dan {name}.') ] },
      { title: 'Halaman tidak ditemukan (404)', hint: 'Teks di halaman 404 dikirim server, sehingga ikut berubah setelah disimpan.', fields: [
        bi2('notFoundTitle', 'Judul'), bi2('notFoundText', 'Kalimat penjelasan', '', true), bi2('notFoundHome', 'Tombol kembali'), bi2('notFoundContact', 'Tombol hubungi') ] },
      { title: 'Pesan WhatsApp otomatis', fields: [ bi2('whatsappMessage', 'Isi pesan awal saat pengunjung menekan tombol WhatsApp', 'Boleh memakai {name}.', true) ] },
      { title: 'Teks untuk pembaca layar dan navigasi', hint: 'Tidak terlihat di layar, dibacakan alat bantu bagi pengguna tunanetra. Terjemahkan saja bila bahasa diganti.', fields: [
        bi2('skipLink', 'Tautan "lewati ke konten"'), bi2('navLabel', 'Nama menu utama'), bi2('openMenu', 'Tombol buka menu (ponsel)'),
        bi2('closeMenu', 'Tombol tutup menu (ponsel)'), bi2('langLabel', 'Pilihan bahasa'),
        bi2('projectsFilterLabel', 'Saringan proyek'), bi2('projectsRating', 'Penilaian bintang') ] },
    ] },
    { group: 'Tampilan' },
    { id: 'look', icon: '🎨', title: 'Warna dan tampilan', help: 'Warna merek dan pengaturan tampil/sembunyi.', blocks: [
      { title: 'Warna utama', hint: 'Cukup ubah dua warna ini. Sistem menjaga teks tetap terbaca. Warna pendamping memakai bawaan.', fields: [
        { k: 'colorPrimary', t: 'color', l: 'Warna utama (judul, footer)' }, { k: 'colorAccent', t: 'color', l: 'Warna aksen (tombol, ikon)' } ] },
      { title: 'Tampilkan atau sembunyikan bagian', fields: [
        { k: 'showStats', t: 'bool', l: 'Angka pencapaian' }, { k: 'showProjects', t: 'bool', l: 'Proyek, klien, testimoni' }, { k: 'showTeam', t: 'bool', l: 'Tim manajemen' },
        { k: 'showNews', t: 'bool', l: 'Berita' }, { k: 'showCareers', t: 'bool', l: 'Karir' }, { k: 'showFaq', t: 'bool', l: 'FAQ' },
        { k: 'showReadingProgress', t: 'bool', l: 'Bilah progres baca di bawah header' }, { k: 'showLangSwitch', t: 'bool', l: 'Tombol ganti bahasa ID/EN' }, { k: 'showHeroArt', t: 'bool', l: 'Gambar di bagian atas' }, { k: 'sampleNotice', t: 'bool', l: 'Pita "konten contoh"' } ] },
      { title: 'Lainnya', fields: [
        { k: 'defaultLang', t: 'select', l: 'Bahasa awal', opts: [['id', 'Indonesia'], ['en', 'Inggris']] },
        { k: 'allowIndexing', t: 'bool', l: 'Boleh muncul di Google', h: 'Matikan selama website masih dalam pengerjaan.' },
        { k: 'brochureUrl', t: 'image', l: 'Berkas company profile (PDF)', accept: '.pdf' } ] },
      { title: 'Pengaturan untuk mesin pencari', hint: 'Biasanya tidak perlu diubah.', fields: [
        { k: 'sitemapChangefreq', t: 'select', l: 'Seberapa sering isi berubah', opts: [['daily', 'Harian'], ['weekly', 'Mingguan'], ['monthly', 'Bulanan'], ['yearly', 'Tahunan']] },
        { k: 'sitemapPriority', t: 'text', l: 'Prioritas (0.0 sampai 1.0)' } ] },
    ] },
    { group: 'Lainnya' },
    { id: 'messages', icon: '✉️', title: 'Pesan masuk', help: 'Pesan dari formulir kontak di website.', custom: 'messages' },
    { id: 'account', icon: '🔑', title: 'Akun', help: 'Ganti kata sandi admin.', custom: 'account' },
  ];

  /* ---------------- STATE ---------------- */
  let defaults = {}, overrides = {}, work = {}, dirtyKeys = new Set(), current = 'identity';
  const pending = {}; let openAt = null;  // item baru yang baru ditambah dan belum berjudul
  const val = (k) => (k in work ? work[k] : defaults[k]);
  const setVal = (k, v) => { work[k] = v; dirtyKeys.add(k); markDirty(); };
  const markDirty = () => { $('#dirty').hidden = dirtyKeys.size === 0; };

  function toast(msg, kind) {
    const t = $('#toast'); t.textContent = msg; t.className = 'toast show ' + (kind || '');
    clearTimeout(toast._t); toast._t = setTimeout(() => (t.className = 'toast'), 3500);
  }
  async function api(path, opts = {}) {
    const res = await fetch(path, { credentials: 'same-origin', ...opts, headers: { ...(opts.body && !(opts.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}), ...(opts.headers || {}) } });
    if (res.status === 401 && !path.includes('/login')) { showLogin(); throw new Error('Sesi berakhir. Silakan masuk lagi.'); }
    let data = null; try { data = await res.json(); } catch (e) { /* bukan JSON */ }
    if (!res.ok) throw new Error((data && (data.message || data.detail)) || 'Terjadi kesalahan (' + res.status + ')');
    return data;
  }

  /* ---------------- KOLOM ---------------- */
  function keysOf(prefix, n, f) {
    if (f.suffixOnly) return [prefix + n + 'Id', prefix + n + 'En'];
    if (f.t === 'bi' || f.t === 'biarea') return [prefix + n + f.k + 'Id', prefix + n + f.k + 'En'];
    return [prefix + n + f.k];
  }

  function control(f, keys) {
    const wrap = el('div', { class: 'field' + (f.full || f.t === 'biarea' || f.t === 'bi' || f.t === 'image' ? ' full' : '') });
    wrap.append(el('label', { text: f.l }));
    const bindText = (key, area, ph) => {
      const inp = area ? el('textarea') : el('input', { type: f.t === 'num' ? 'number' : f.t === 'date' ? 'date' : 'text' });
      inp.value = val(key) == null ? '' : String(val(key));
      if (ph) inp.placeholder = ph;
      inp.addEventListener('input', () => setVal(key, f.t === 'num' ? (inp.value === '' ? '' : Number(inp.value)) : inp.value));
      inp.dataset.key = key; return inp;
    };
    if (f.t === 'bi' || f.t === 'biarea') {
      const area = f.t === 'biarea';
      const g = el('div', { class: 'langs' });
      g.append(el('div', {}, el('div', { class: 'tag', text: 'INDONESIA' }), bindText(keys[0], area)), el('div', {}, el('div', { class: 'tag', text: 'ENGLISH' }), bindText(keys[1], area)));
      wrap.append(g);
    } else if (f.t === 'bool') {
      const cb = el('input', { type: 'checkbox' }); cb.checked = !!val(keys[0]);
      cb.addEventListener('change', () => setVal(keys[0], cb.checked));
      wrap.className = 'field'; wrap.innerHTML = ''; wrap.append(el('label', { class: 'switch' }, cb, f.l));
    } else if (f.t === 'color') {
      const c = el('input', { type: 'color' }), t = el('input', { type: 'text', maxlength: 7 });
      c.value = t.value = val(keys[0]) || '#000000';
      c.addEventListener('input', () => { t.value = c.value; setVal(keys[0], c.value); });
      t.addEventListener('input', () => { if (/^#[0-9a-fA-F]{6}$/.test(t.value)) { c.value = t.value; setVal(keys[0], t.value); } });
      wrap.append(el('div', { class: 'colorrow' }, c, t));
    } else if (f.t === 'icon') {
      const s = el('select'); s.append(el('option', { value: '', text: '(bawaan)' }));
      ICONS.forEach((i) => s.append(el('option', { value: i, text: i })));
      s.value = val(keys[0]) || ''; s.addEventListener('change', () => setVal(keys[0], s.value)); wrap.append(s);
    } else if (f.t === 'select') {
      const s = el('select'); f.opts.forEach(([v, l]) => s.append(el('option', { value: v, text: l })));
      s.value = val(keys[0]); s.addEventListener('change', () => setVal(keys[0], s.value)); wrap.append(s);
    } else if (f.t === 'image') {
      const inp = bindText(keys[0], false, 'assets/img/nama-berkas.jpg');
      const file = el('input', { type: 'file', accept: f.accept || 'image/*', hidden: true });
      const prev = el('img', { class: 'imgprev', hidden: true });
      const show = () => { const v = inp.value; if (v && /\.(jpe?g|png|webp|gif|svg)$/i.test(v)) { prev.src = '/' + v.replace(/^\//, ''); prev.hidden = false; } else prev.hidden = true; };
      inp.addEventListener('input', show); show();
      const btn = el('button', { class: 'btn small', type: 'button', text: 'Unggah berkas', onclick: () => file.click() });
      file.addEventListener('change', async () => {
        if (!file.files[0]) return; const fd = new FormData(); fd.append('file', file.files[0]);
        try { btn.disabled = true; const r = await api('/api/admin/upload', { method: 'POST', body: fd }); inp.value = r.path; setVal(keys[0], r.path); show(); toast('Berkas terunggah.', 'good'); }
        catch (e) { toast(e.message, 'bad'); } finally { btn.disabled = false; file.value = ''; }
      });
      wrap.append(el('div', { class: 'row' }, inp, btn, file), prev);
    } else {
      wrap.append(bindText(keys[0], f.t === 'area'));
    }
    if (f.h) wrap.append(el('small', { text: f.h }));
    return wrap;
  }

  /* ---------------- DAFTAR ITEM ---------------- */
  function renderList(b) {
    const keysFor = (n) => b.fields.flatMap((f) => keysOf(b.prefix, n, f));
    const titleOf = (n) => { const tk = b.prefix + n + b.titleKey; return String(val(tk) || val(tk.replace(/Id$/, 'En')) || '').trim(); };
    const filled = () => { const a = []; for (let n = 1; n <= b.count; n++) if (titleOf(n)) a.push(n); return a; };
    const clearVal = (k) => (typeof defaults[k] === 'number' ? 0 : '');
    const rowsOf = () => filled().map((n) => keysFor(n).map((k) => val(k)));
    // Tulis ulang semua slot dari urutan baris: item terisi dirapatkan ke atas, sisanya dikosongkan.
    const rewrite = (rows) => {
      for (let n = 1; n <= b.count; n++) {
        keysFor(n).forEach((k, i) => {
          const nv = rows[n - 1] ? (rows[n - 1][i] ?? clearVal(k)) : clearVal(k);
          if ((val(k) ?? '') !== nv) setVal(k, nv);
        });
      }
    };
    const lower = b.label.toLowerCase();
    if (pending[b.prefix] && titleOf(pending[b.prefix])) delete pending[b.prefix];  // item baru sudah berjudul: bukan "baru" lagi
    const rows0 = rowsOf();
    const box = el('div', { class: 'items' });
    let shown = 0;
    for (let n = 1; n <= b.count; n++) {
      const isFilled = titleOf(n) !== '', isPending = pending[b.prefix] === n;
      if (!isFilled && !isPending) continue;
      const pos = isFilled ? filled().indexOf(n) : -1;
      shown++;
      const item = el('div', { class: 'item' });
      const label = el('span', { class: 'item-title' });
      const refresh = () => { const t = titleOf(n); label.textContent = t || '(judul masih kosong — isi agar tampil di website)'; item.classList.toggle('empty', !t); };
      const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
      const up = el('button', { class: 'btn small icon', type: 'button', title: 'Naikkan', 'aria-label': 'Naikkan', text: '\u25B2', disabled: pos <= 0, onclick: stop(() => { const r = rowsOf(); [r[pos - 1], r[pos]] = [r[pos], r[pos - 1]]; rewrite(r); render(); }) });
      const down = el('button', { class: 'btn small icon', type: 'button', title: 'Turunkan', 'aria-label': 'Turunkan', text: '\u25BC', disabled: pos < 0 || pos >= rows0.length - 1, onclick: stop(() => { const r = rowsOf(); [r[pos + 1], r[pos]] = [r[pos], r[pos + 1]]; rewrite(r); render(); }) });
      const head = el('div', { class: 'item-head', onclick: () => item.classList.toggle('open') }, el('span', { class: 'item-no', text: shown }), label, up, down, el('span', { class: 'chev', text: '\u25B6' }));
      const body = el('div', { class: 'item-body' });
      const grid = el('div', { class: 'grid' });
      b.fields.forEach((f) => grid.append(control(f, keysOf(b.prefix, n, f))));
      body.append(grid, el('div', { class: 'item-actions' }, el('button', { class: 'btn small danger', type: 'button', text: 'Hapus item ini', onclick: () => {
        const warn = b.prefix === 'service' ? ' Proyek yang memakai kode bidang usaha ini akan kehilangan filternya.' : '';
        if (!confirm('Hapus ' + lower + ' "' + (titleOf(n) || 'tanpa judul') + '"? Item di bawahnya naik satu nomor, dan item ini hilang dari website setelah Anda menyimpan.' + warn)) return;
        const r = rowsOf(); if (pos >= 0) r.splice(pos, 1);
        delete pending[b.prefix]; rewrite(r); render(); } })));
      let hadTitle = isFilled;
      body.addEventListener('input', () => {
        refresh();
        const has = titleOf(n) !== '';
        if (has === hadTitle) return;
        // Judul berubah dari kosong ke terisi (atau sebaliknya): urutan, penghitung, dan batas harus dihitung ulang.
        // Gambar ulang daftar ini saja, lalu kembalikan fokus ke kolom yang sedang diketik supaya tidak loncat.
        hadTitle = has;
        const active = document.activeElement, key = active && active.dataset ? active.dataset.key : null, pos2 = active && active.selectionStart;
        const open = new Set(); $$('.item.open', box).forEach((it) => open.add($('.item-no', it).textContent));
        const card = box.closest('.card'); const fresh = renderList(b);
        card.replaceWith(fresh);
        $$('.item', fresh).forEach((it) => { if (open.has($('.item-no', it).textContent)) it.classList.add('open'); });
        if (key) { const again = fresh.querySelector('[data-key="' + key + '"]'); if (again) { again.focus({ preventScroll: true }); try { again.setSelectionRange(pos2, pos2); } catch (e) { /* bukan kolom teks */ } } }
      });
      item.append(head, body); refresh(); box.append(item);
      if (openAt && openAt.prefix === b.prefix && openAt.n === n) {
        item.classList.add('open'); openAt = null;
        setTimeout(() => { item.scrollIntoView({ block: 'center', behavior: 'smooth' }); const f = $('input,textarea', body); if (f) f.focus({ preventScroll: true }); }, 0);
      }
    }
    if (!shown) box.append(el('p', { class: 'muted empty-note', text: 'Belum ada ' + lower + '. Tekan tombol Tambah di bawah. Selama kosong, bagian ini tidak tampil di website.' }));
    const full = rows0.length >= b.count;
    const add = el('button', { class: 'btn primary', type: 'button', disabled: full, text: full ? 'Batas ' + b.count + ' tercapai' : '+ Tambah ' + lower, onclick: () => {
      const rows = rowsOf(); if (rows.length >= b.count) return;
      rewrite(rows); pending[b.prefix] = rows.length + 1; openAt = { prefix: b.prefix, n: rows.length + 1 }; render(); } });
    return el('div', { class: 'card' }, el('h3', { text: b.label }),
      el('p', { class: 'hint', text: 'Klik satu baris untuk membuka dan mengubahnya. Tombol \u25B2 \u25BC mengubah urutan. Item dengan judul kosong tidak tampil di website.' }),
      box, el('div', { class: 'item-actions list-foot' }, add, el('span', { class: 'muted', text: rows0.length + ' dari maksimal ' + b.count })));
  }
  /* ---------------- PESAN & AKUN ---------------- */
  async function renderMessages(root) {
    root.append(el('p', { class: 'muted', text: 'Memuat…' }));
    const { messages } = await api('/api/admin/messages'); root.innerHTML = '';
    updateBadge(messages.filter((m) => !m.is_read).length);
    if (!messages.length) { root.append(el('div', { class: 'empty-state', text: 'Belum ada pesan masuk.' })); return; }
    messages.forEach((m) => {
      const card = el('div', { class: 'msg' + (m.is_read ? '' : ' unread') },
        el('div', { class: 'msg-top' }, el('span', { class: 'msg-name', text: m.name }), el('span', { class: 'msg-meta', text: m.created_at })),
        el('div', { class: 'msg-meta', text: [m.email, m.phone, m.service].filter(Boolean).join(' · ') }),
        el('div', { class: 'msg-text', text: m.message }),
        el('div', { class: 'item-actions' },
          el('a', { class: 'btn small', href: 'mailto:' + m.email + '?subject=' + encodeURIComponent('Re: pesan Anda'), text: 'Balas lewat email' }),
          !m.is_read && el('button', { class: 'btn small', text: 'Tandai sudah dibaca', onclick: async () => { await api('/api/admin/messages/' + m.id + '/read', { method: 'POST' }); render(); } }),
          el('button', { class: 'btn small danger', text: 'Hapus', onclick: async () => { if (confirm('Hapus pesan ini selamanya?')) { await api('/api/admin/messages/' + m.id, { method: 'DELETE' }); render(); } } })));
      root.append(card);
    });
  }
  function updateBadge(n) { const b = $('#badge-messages'); if (b) { b.textContent = n; b.hidden = !n; } }

  function usersCard() {
    const list = el('div', { class: 'userlist' }), msg = el('div', { class: 'err' });
    const ne = el('input', { type: 'email', autocomplete: 'off', placeholder: 'nama@perusahaan.com' }), nu = el('input', { autocomplete: 'off', placeholder: 'nama pengguna baru' }), np = el('input', { type: 'password', autocomplete: 'new-password', placeholder: 'kata sandi (min. 8 karakter)' });
    async function refresh() {
      list.innerHTML = '';
      try {
        const d = await api('/api/admin/users');
        d.users.forEach((u) => {
          const mine = u.username === d.me;
          list.append(el('div', { class: 'userrow' },
            el('div', {}, el('b', { text: u.username }), mine ? el('span', { class: 'muted', text: '  (Anda)' }) : null,
              el('div', { class: 'muted', text: (u.email ? u.email + (u.verified ? ' (terverifikasi)' : ' (BELUM diverifikasi: belum bisa dipakai untuk reset)') : 'belum ada email') + ' · dibuat ' + u.created_at })),
            el('div', { class: 'item-actions' },
              el('button', { class: 'btn small', type: 'button', text: u.email ? 'Ubah email' : 'Isi email', onclick: async () => {
                const p = prompt('Alamat email baru untuk "' + u.username + '" (akan dikirimi tautan verifikasi):', u.email || ''); if (p == null) return;
                if (!p.trim()) { toast('Email wajib diisi dan tidak boleh dikosongkan.', 'bad'); return; }
                try { const r = await api('/api/admin/users/' + encodeURIComponent(u.username) + '/email', { method: 'POST', body: JSON.stringify({ email: p.trim() }) }); toast(r.changed ? (r.verification_sent ? 'Email disimpan. Tautan verifikasi dikirim ke ' + p.trim() + '.' : 'Email disimpan, tetapi belum bisa dikirim (SMTP belum aktif).') : 'Email tidak berubah.', 'good'); refresh(); } catch (e) { toast(e.message, 'bad'); } } }),
              (u.email && !u.verified) ? el('button', { class: 'btn small', type: 'button', text: 'Kirim ulang verifikasi', onclick: async () => {
                try { await api('/api/admin/users/' + encodeURIComponent(u.username) + '/verify', { method: 'POST' }); toast('Tautan verifikasi dikirim ke ' + u.email + '.', 'good'); } catch (e) { toast(e.message, 'bad'); } } }) : null,
              el('button', { class: 'btn small', type: 'button', text: 'Atur ulang sandi', onclick: async () => {
                const p = prompt('Kata sandi baru untuk "' + u.username + '" (minimal 8 karakter):'); if (p == null) return;
                if (p.length < 8) { toast('Kata sandi minimal 8 karakter.', 'bad'); return; }
                try { await api('/api/admin/users/' + encodeURIComponent(u.username) + '/password', { method: 'POST', body: JSON.stringify({ password: p }) }); toast('Kata sandi "' + u.username + '" diganti.', 'good'); } catch (e) { toast(e.message, 'bad'); } } }),
              mine ? null : el('button', { class: 'btn small danger', type: 'button', text: 'Hapus', onclick: async () => {
                if (!confirm('Hapus akun "' + u.username + '"? Orang itu tidak bisa masuk lagi.')) return;
                try { await api('/api/admin/users/' + encodeURIComponent(u.username), { method: 'DELETE' }); toast('Akun dihapus.', 'good'); refresh(); } catch (e) { toast(e.message, 'bad'); } } }))));
        });
      } catch (e) { list.append(el('div', { class: 'err', text: e.message })); }
    }
    refresh();
    const add = el('button', { class: 'btn primary', type: 'button', text: 'Tambah admin', onclick: async () => {
      msg.textContent = '';
      if (nu.value.trim().length < 3) { msg.textContent = 'Nama pengguna minimal 3 karakter (huruf, angka, titik, strip, garis bawah).'; return; }
      if (np.value.length < 8) { msg.textContent = 'Kata sandi minimal 8 karakter.'; return; }
      if (!ne.value.trim() || !ne.checkValidity()) { msg.textContent = 'Alamat email wajib diisi dengan benar.'; return; }
      try { await api('/api/admin/users', { method: 'POST', body: JSON.stringify({ username: nu.value.trim(), password: np.value, email: ne.value.trim() }) }); nu.value = np.value = ne.value = ''; toast('Admin ditambahkan.', 'good'); refresh(); } catch (e) { msg.textContent = e.message; } } });
    return el('div', { class: 'card' }, el('h3', { text: 'Kelola admin' }),
      el('p', { class: 'hint', text: 'Satu akun untuk tiap orang. Akun yang dihapus langsung tidak bisa dipakai lagi, termasuk bila orangnya sedang masuk.' }),
      list, el('div', { class: 'grid' }, el('div', { class: 'field' }, el('label', { text: 'Admin baru' }), nu), el('div', { class: 'field' }, el('label', { text: 'Kata sandi' }), np), el('div', { class: 'field full' }, el('label', { text: 'Email' }), ne)), msg, el('div', { class: 'item-actions' }, add));
  }

  function emailCard() {
    const info = el('div', { class: 'hint', text: 'Memuat…' }), msg = el('div', { class: 'err' });
    api('/api/admin/email-status').then((s) => {
      if (!s.enabled) { info.textContent = 'Email BELUM diatur di server ini, jadi pendaftaran akun, verifikasi email, dan "Lupa kata sandi?" belum bisa jalan. Isi PUBLIC_URL dan SMTP_* di berkas .env server, lalu jalankan ulang.'; return; }
      info.textContent = 'Server email: ' + s.host + ':' + s.port + ' (' + s.security + ')' + (s.user ? ', akun ' + s.user : ', tanpa login') + ' · pengirim: ' + s.from + ' · alamat website di tautan: ' + s.public_url
        + (s.local_sink ? ' · PERHATIAN: ini kotak surat uji di server, email tidak sampai ke kotak masuk asli.' : '');
    }).catch(() => { info.textContent = 'Status email tidak bisa dibaca.'; });
    const btn = el('button', { class: 'btn', type: 'button', text: 'Kirim email uji ke saya', onclick: async () => {
      msg.className = 'err'; msg.textContent = '';
      try { const r = await api('/api/admin/email-test', { method: 'POST' }); msg.className = r.local_sink ? 'err' : 'okmsg'; msg.textContent = r.message; toast('Email uji terkirim.', 'good'); }
      catch (e) { msg.className = 'err'; msg.textContent = 'Gagal: ' + e.message; } } });
    return el('div', { class: 'card' }, el('h3', { text: 'Email server' }),
      el('p', { class: 'hint', text: 'Dipakai untuk konfirmasi pendaftaran, verifikasi email, dan tautan "Lupa kata sandi?". Tombol di bawah mengirim email uji ke alamat akun Anda dan menyebut penyebabnya bila gagal.' }),
      info, msg, btn);
  }

  function securityCard() {
    const inp = el('input', { type: 'number', min: '1', max: '20', step: '1', value: '5' });
    const msg = el('div', { class: 'err' });
    api('/api/admin/security').then((r) => { inp.value = r.reset_per_15min; }).catch(() => { /* biarkan bawaan */ });
    const btn = el('button', { class: 'btn primary', type: 'button', text: 'Simpan batas', onclick: async () => {
      msg.textContent = ''; const n = Number(inp.value);
      if (!Number.isInteger(n) || n < 1 || n > 20) { msg.textContent = 'Isi bilangan bulat 1 sampai 20.'; return; }
      try { await api('/api/admin/security', { method: 'POST', body: JSON.stringify({ reset_per_15min: n }) }); toast('Batas disimpan: ' + n + ' permintaan per 15 menit.', 'good'); } catch (e) { msg.textContent = e.message; } } });
    return el('div', { class: 'card' }, el('h3', { text: 'Batas permintaan reset kata sandi' }),
      el('p', { class: 'hint', text: 'Berapa kali "Lupa kata sandi?" boleh diminta dalam 15 menit, per alamat IP dan per akun. Angka kecil lebih aman dari penyalahgunaan; angka besar lebih longgar bila banyak admin. Boleh 1 sampai 20, bawaan 5. Berlaku langsung setelah disimpan.' }),
      el('div', { class: 'grid' }, el('div', { class: 'field' }, el('label', { text: 'Maksimal permintaan per 15 menit' }), inp)), msg, btn);
  }

  function renderAccount(root) {
    const cur = el('input', { type: 'password', autocomplete: 'current-password' }), nw = el('input', { type: 'password', autocomplete: 'new-password' }), nw2 = el('input', { type: 'password', autocomplete: 'new-password' });
    const msg = el('div', { class: 'err' });
    const btn = el('button', { class: 'btn primary', type: 'button', text: 'Ganti kata sandi', onclick: async () => {
      msg.textContent = '';
      if (nw.value.length < 8) { msg.textContent = 'Kata sandi baru minimal 8 karakter.'; return; }
      if (nw.value !== nw2.value) { msg.textContent = 'Pengulangan kata sandi tidak sama.'; return; }
      try { await api('/api/admin/password', { method: 'POST', body: JSON.stringify({ current: cur.value, new: nw.value }) }); cur.value = nw.value = nw2.value = ''; toast('Kata sandi diganti.', 'good'); } catch (e) { msg.textContent = e.message; } } });
    const reset = el('button', { class: 'btn danger', type: 'button', text: 'Kembalikan semua isi ke bawaan', onclick: async () => {
      if (!confirm('Semua perubahan isi website akan dihapus dan kembali ke isi bawaan template. Pesan masuk tidak terhapus. Lanjutkan?')) return;
      try { await api('/api/admin/reset', { method: 'POST' }); toast('Isi dikembalikan ke bawaan.', 'good'); await load(); render(); } catch (e) { toast(e.message, 'bad'); } } });
    root.append(el('div', { class: 'card' }, el('h3', { text: 'Ganti kata sandi' }), el('div', { class: 'grid' },
      el('div', { class: 'field full' }, el('label', { text: 'Kata sandi sekarang' }), cur), el('div', { class: 'field' }, el('label', { text: 'Kata sandi baru (minimal 8 karakter)' }), nw), el('div', { class: 'field' }, el('label', { text: 'Ulangi kata sandi baru' }), nw2)), msg, el('div', { class: 'item-actions' }, btn)),
      usersCard(),
      emailCard(),
      securityCard(),
      el('div', { class: 'card' }, el('h3', { text: 'Cadangkan dan pulihkan isi' }),
        el('p', { class: 'hint', text: 'Unduh seluruh perubahan isi website ke satu berkas, atau pulihkan dari berkas cadangan. Memulihkan akan MENGGANTI semua isi saat ini. Pesan masuk dan akun admin tidak ikut.' }),
        el('div', { class: 'item-actions' },
          el('a', { class: 'btn', href: '/api/admin/export', download: 'pengaturan-website.json', text: 'Unduh cadangan' }),
          (() => {
            const f = el('input', { type: 'file', accept: 'application/json,.json', hidden: true });
            f.addEventListener('change', async () => {
              const file = f.files[0]; if (!file) return;
              if (!confirm('Semua isi saat ini akan diganti dengan isi dari berkas "' + file.name + '". Lanjutkan?')) { f.value = ''; return; }
              try {
                const body = await file.text(); JSON.parse(body);
                const r = await api('/api/admin/import', { method: 'POST', body });
                toast('Dipulihkan: ' + r.imported + ' isian' + (r.skipped ? ' (' + r.skipped + ' dilewati)' : '') + '.', 'good'); await load(); render();
              } catch (e) { toast(e.message || 'Berkas tidak valid.', 'bad'); } finally { f.value = ''; }
            });
            return el('span', {}, f, el('button', { class: 'btn', type: 'button', text: 'Pulihkan dari berkas…', onclick: () => f.click() }));
          })())),
      el('div', { class: 'card' }, el('h3', { text: 'Mulai dari awal' }), el('p', { class: 'hint', text: 'Menghapus semua perubahan yang pernah Anda simpan, sehingga website kembali ke isi bawaan template.' }), reset));
  }

  /* ---------------- RENDER ---------------- */
  function renderNav() {
    const nav = $('#nav'); nav.innerHTML = '';
    SECTIONS.forEach((s) => {
      if (s.group) { nav.append(el('div', { class: 'grp', text: s.group })); return; }
      const b = el('button', { class: s.id === current ? 'on' : '', onclick: () => go(s.id) }, s.icon + ' ' + s.title);
      if (s.id === 'messages') b.append(el('span', { class: 'badge', id: 'badge-messages', hidden: true }));
      nav.append(b);
    });
  }
  async function render() {
    const s = SECTIONS.find((x) => x.id === current); renderNav();
    $('#page-title').textContent = s.title; $('#page-help').textContent = s.help || '';
    $('#btn-save').hidden = !!s.custom; const root = $('#content'); root.innerHTML = '';
    try {
      if (s.custom === 'messages') return await renderMessages(root);
      if (s.custom === 'account') return renderAccount(root);
      s.blocks.forEach((b) => {
        if (b.type === 'list') return root.append(renderList(b));
        const g = el('div', { class: 'grid' }); b.fields.forEach((f) => g.append(control(f, keysOf('', '', f).map((k, i) => (f.suffix ? f.suffix[i] : k)))));
        root.append(el('div', { class: 'card' }, el('h3', { text: b.title }), b.hint && el('p', { class: 'hint', text: b.hint }), g));
      });
    } catch (e) { root.append(el('div', { class: 'err', text: e.message })); }
  }
  function go(id) {
    if (dirtyKeys.size && !confirm('Ada perubahan yang belum disimpan. Pindah menu tanpa menyimpan? (Isian tetap tertahan di halaman ini, tetapi hilang bila halaman ditutup.)')) return;
    current = id; render();
  }

  async function save() {
    if (!dirtyKeys.size) { toast('Tidak ada perubahan untuk disimpan.'); return; }
    const values = {}; dirtyKeys.forEach((k) => { values[k] = work[k]; });
    const btn = $('#btn-save'); btn.disabled = true;
    try {
      const r = await api('/api/admin/settings', { method: 'POST', body: JSON.stringify({ values }) });
      dirtyKeys.clear(); markDirty(); toast('Tersimpan. Muat ulang website untuk melihat hasilnya.', 'good');
      if (r.ignored && r.ignored.length) console.warn('Diabaikan:', r.ignored);
    } catch (e) { toast(friendly(e.message), 'bad'); } finally { btn.disabled = false; }
  }
  // Pesan dari server diawali nama kunci teknis ("linkedin: ..."). Ganti dengan label yang dikenal staf.
  function friendly(msg) {
    const m = /^([A-Za-z0-9]+): (.*)$/.exec(msg || '');
    if (!m) return msg;
    let label = null;
    SECTIONS.forEach((s) => (s.blocks || []).forEach((b) => (b.fields || []).forEach((f) => {
      const ks = f.suffix || [f.k]; if (ks.includes(m[1]) || f.k === m[1]) label = label || f.l;
    })));
    return label ? label + ': ' + m[2] : msg;
  }

  async function load() { const d = await api('/api/admin/defaults'); defaults = d.defaults; overrides = d.overrides; work = { ...overrides }; dirtyKeys.clear(); markDirty(); }
  // Token reset dari tautan email (#reset=...). Dibaca sekali, lalu dihapus dari bilah alamat agar tidak tersisa di riwayat browser.
  let resetToken = '';
  (function grabResetToken() {
    const m = /[#&]reset=([A-Za-z0-9_-]{20,200})/.exec(location.hash || '');
    if (m) { resetToken = m[1]; history.replaceState(null, '', location.pathname + location.search); }
  })();
  // Token verifikasi email dari tautan (#verify=...). Sama: dibaca sekali lalu dihapus dari bilah alamat.
  let confirmToken = '';
  (function grabConfirmToken() {
    const m = /[#&]confirm=([A-Za-z0-9_-]{20,200})/.exec(location.hash || '');
    if (m) { confirmToken = m[1]; history.replaceState(null, '', location.pathname + location.search); }
  })();
  let verifyToken = '';
  (function grabVerifyToken() {
    const m = /[#&]verify=([A-Za-z0-9_-]{20,200})/.exec(location.hash || '');
    if (m) { verifyToken = m[1]; history.replaceState(null, '', location.pathname + location.search); }
  })();
  let recovery = { email: false, key: false };
  const LOGIN_FORMS = ['#login-form', '#setup-form', '#su-done', '#mail-form', '#newpw-form', '#forgot-form'];
  function showOnly(sel) { LOGIN_FORMS.forEach((f) => { $(f).hidden = f !== sel; }); }
  async function showLogin() {
    $('#app-view').hidden = true; $('#login-view').hidden = false;
    let needed = false, needsKey = false;
    try { const s = await (await fetch('/api/admin/setup')).json(); needed = s.needed === true; needsKey = s.needs_key === true; } catch (e) { /* anggap sudah ada akun */ }
    try { const r = await (await fetch('/api/admin/recovery')).json(); recovery = { email: r.email === true, key: r.key === true }; } catch (e) { recovery = { email: false, key: false }; }
    $('#su-key-wrap').hidden = !needsKey;
    $('#go-forgot').hidden = !(recovery.email || recovery.key);
    $('#go-key').hidden = !(recovery.email && recovery.key);
    if (confirmToken) {
      const t = confirmToken; confirmToken = ''; showOnly(needed ? '#setup-form' : '#login-form');
      try { await api('/api/admin/setup/confirm', { method: 'POST', body: JSON.stringify({ token: t }) }); showApp(); return; }
      catch (e) { const box = needed ? $('#su-err') : $('#lg-err'); box.className = 'err'; box.textContent = e.message; return; }
    }
    if (resetToken && !needed) { showOnly('#newpw-form'); $('#np-pass').focus(); return; }
    if (verifyToken && !needed) {
      const t = verifyToken; verifyToken = ''; showOnly('#login-form');
      const box = $('#lg-err');
      try { await api('/api/admin/verify-email', { method: 'POST', body: JSON.stringify({ token: t }) }); box.className = 'okmsg'; box.textContent = 'Email berhasil diverifikasi. Sekarang email ini bisa dipakai untuk "Lupa kata sandi?". Silakan masuk.'; }
      catch (e) { box.className = 'err'; box.textContent = e.message; }
      return;
    }
    showOnly(needed ? '#setup-form' : '#login-form');
    (needed ? $('#su-user') : $('#lg-user')).focus();
  }
  $('#go-forgot').addEventListener('click', () => {
    const id = $('#lg-user').value;
    if (recovery.email) { showOnly('#mail-form'); $('#ml-err').textContent = $('#ml-ok').textContent = ''; $('#ml-id').value = id; $('#ml-id').focus(); }
    else { showOnly('#forgot-form'); $('#fg-err').textContent = ''; $('#fg-user').value = id; $('#fg-user').focus(); }
  });
  $('#go-key').addEventListener('click', () => { showOnly('#forgot-form'); $('#fg-err').textContent = ''; $('#fg-user').value = $('#ml-id').value; $('#fg-user').focus(); });
  $$('.back-login').forEach((b) => b.addEventListener('click', () => { resetToken = ''; showOnly('#login-form'); $('#lg-user').focus(); }));
  // Tombol mata (lihat/sembunyikan) untuk SEMUA kolom sandi di kartu masuk, termasuk kolom "ulangi".
  const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 19c-7 0-11-7-11-7a19.8 19.8 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.9 10.9 0 0 1 12 5c7 0 11 7 11 7a19.9 19.9 0 0 1-3.17 4.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
  $$('.login-card input[type="password"]').forEach((inp) => {
    const wrap = document.createElement('span'); wrap.className = 'pw-wrap';
    inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pw-eye'; b.tabIndex = 0;
    const paint = (show) => { b.innerHTML = show ? EYE_OFF : EYE; b.setAttribute('aria-label', show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'); b.setAttribute('aria-pressed', show ? 'true' : 'false'); b.title = show ? 'Sembunyikan' : 'Tampilkan'; };
    paint(false);
    b.addEventListener('click', () => { const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; paint(show); inp.focus(); });
    wrap.appendChild(b);
  });
  // Jalur 1: minta tautan lewat email. Sistem memeriksa akunnya dan menjawab apa adanya.
  // Sesudah terkirim, kembali ke halaman masuk dengan pesan hijau; tombol terkunci selama mengirim agar tidak terkirim berulang.
  $('#mail-form').addEventListener('submit', async (e) => {
    e.preventDefault(); const err = $('#ml-err'), ok = $('#ml-ok'), go = $('#ml-go'); err.textContent = ok.textContent = '';
    const id = $('#ml-id').value.trim();
    if (!id) { err.textContent = 'Isi nama pengguna atau alamat email Anda.'; $('#ml-id').focus(); return; }
    if (go.disabled) return;
    go.disabled = true; go.textContent = 'Mengirim email…';
    try {
      const r = await api('/api/admin/forgot', { method: 'POST', body: JSON.stringify({ identity: id }) });
      showOnly('#login-form'); $('#lg-user').value = id.includes('@') ? '' : id; $('#lg-pass').value = '';
      const box = $('#lg-err'); box.className = 'okmsg'; box.textContent = r.message; $('#lg-pass').focus();
    } catch (x) { err.textContent = x.message; }
    finally { go.disabled = false; go.textContent = 'Kirim tautan reset'; }
  });
  // Dari tautan email: buat kata sandi baru
  $('#newpw-form').addEventListener('submit', async (e) => {
    e.preventDefault(); const err = $('#np-err'); err.textContent = '';
    if ($('#np-pass').value.length < 8) { err.textContent = 'Kata sandi baru minimal 8 karakter.'; return; }
    if ($('#np-pass').value !== $('#np-pass2').value) { err.textContent = 'Pengulangan kata sandi tidak sama.'; return; }
    try {
      await api('/api/admin/reset-password', { method: 'POST', body: JSON.stringify({ token: resetToken, new: $('#np-pass').value }) });
      resetToken = ''; $('#np-pass').value = $('#np-pass2').value = ''; showApp();
    } catch (x) { err.textContent = x.message; }
  });
  // Jalur 2: kode pemulihan dari .env
  $('#forgot-form').addEventListener('submit', async (e) => {
    e.preventDefault(); const err = $('#fg-err'); err.textContent = '';
    if ($('#fg-pass').value.length < 8) { err.textContent = 'Kata sandi baru minimal 8 karakter.'; return; }
    if ($('#fg-pass').value !== $('#fg-pass2').value) { err.textContent = 'Pengulangan kata sandi tidak sama.'; return; }
    try {
      await api('/api/admin/recover', { method: 'POST', body: JSON.stringify({ username: $('#fg-user').value.trim(), key: $('#fg-key').value, new: $('#fg-pass').value }) });
      $('#fg-key').value = $('#fg-pass').value = $('#fg-pass2').value = ''; showApp();
    } catch (x) { err.textContent = x.message; }
  });
  // Formulir daftar akun pertama. Validasi bawaan browser dimatikan (novalidate) supaya SEMUA kekurangan isian
  // tampil sebagai pesan yang jelas dan kolom yang bermasalah ditandai, bukan gelembung kecil yang mudah terlewat.
  $('#setup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#su-err'), go = $('#su-go'); err.className = 'err'; err.textContent = '';
    const f = { user: $('#su-user'), pass: $('#su-pass'), pass2: $('#su-pass2'), em: $('#su-email'), em2: $('#su-email2') };
    Object.values(f).forEach((x) => x.removeAttribute('aria-invalid'));
    const bad = (field, msg) => { field.setAttribute('aria-invalid', 'true'); err.textContent = msg; field.focus(); };
    const user = f.user.value.trim(), em = f.em.value.trim(), em2 = f.em2.value.trim();
    if (user.length < 3) return bad(f.user, user ? 'Nama pengguna minimal 3 karakter (huruf, angka, titik, strip, garis bawah).' : 'Nama pengguna belum diisi.');
    if (!/^[A-Za-z0-9_.-]+$/.test(user)) return bad(f.user, 'Nama pengguna hanya boleh huruf, angka, titik, strip, dan garis bawah.');
    if (!f.pass.value) return bad(f.pass, 'Kata sandi belum diisi.');
    if (f.pass.value.length < 8) return bad(f.pass, 'Kata sandi minimal 8 karakter.');
    if (f.pass.value !== f.pass2.value) return bad(f.pass2, 'Pengulangan kata sandi tidak sama.');
    if (!em) return bad(f.em, 'Alamat email belum diisi.');
    if (!f.em.checkValidity()) return bad(f.em, 'Alamat email tidak valid. Contoh: nama@perusahaan.com');
    if (em.toLowerCase() !== em2.toLowerCase()) return bad(f.em2, 'Pengulangan alamat email tidak sama.');
    go.disabled = true; go.textContent = 'Mengirim email…';
    try {
      const r = await api('/api/admin/setup', { method: 'POST', body: JSON.stringify({ username: user, password: f.pass.value, key: $('#su-key').value, email: em, email_confirm: em2 }) });
      f.pass.value = f.pass2.value = $('#su-key').value = '';
      $('#su-done-mail').textContent = em; $('#setup-form').hidden = true; $('#su-done').hidden = false;
    } catch (x) { err.textContent = x.message; }
    finally { go.disabled = false; go.textContent = 'Kirim tautan konfirmasi'; }
  });
  $('#su-redo').addEventListener('click', () => { $('#su-done').hidden = true; $('#setup-form').hidden = false; $('#su-user').focus(); });
  async function showApp() { $('#login-view').hidden = true; $('#app-view').hidden = false; await load(); render(); try { const m = await api('/api/admin/messages'); updateBadge(m.messages.filter((x) => !x.is_read).length); } catch (e) { /* abaikan */ } }

  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault(); $('#lg-err').className = 'err'; $('#lg-err').textContent = '';
    try { await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ username: $('#lg-user').value.trim(), password: $('#lg-pass').value }) }); $('#lg-pass').value = ''; showApp(); }
    catch (err) { $('#lg-err').textContent = err.message; }
  });
  $('#btn-logout').addEventListener('click', async () => { try { await api('/api/admin/logout', { method: 'POST' }); } catch (e) { /* abaikan */ } showLogin(); });
  $('#btn-save').addEventListener('click', save);
  window.addEventListener('beforeunload', (e) => { if (dirtyKeys.size) { e.preventDefault(); e.returnValue = ''; } });
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); if (!$('#app-view').hidden) save(); } });

  api('/api/admin/me').then(showApp).catch(showLogin);
})();
