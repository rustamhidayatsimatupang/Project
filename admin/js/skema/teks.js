/* Menu Teks halaman: judul bagian, menu, tombol, formulir, footer, dan teks 404. */
import { bi2 } from './pembantu.js';

export const teks = { id: 'texts', icon: '\u270F\uFE0F', title: 'Teks halaman', help: 'Judul bagian, kalimat pengantar, nama menu, tombol, dan formulir. Judul bagian Tentang Kami ada di menu Profil perusahaan. Kosongkan satu bahasa agar memakai bahasa lainnya.', blocks: [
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
  ] };
