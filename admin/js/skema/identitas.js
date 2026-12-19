/* Menu Identitas perusahaan: nama, logo, slogan, bagian atas halaman, angka pencapaian. */
import { bi2 } from './pembantu.js';

export const identitas = { id: 'identity', icon: '🏢', title: 'Identitas perusahaan', help: 'Nama, slogan, dan deskripsi yang tampil di bagian atas website.', blocks: [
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
  ] };
