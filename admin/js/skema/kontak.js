/* Menu Kontak dan alamat: telepon, email, alamat, media sosial, jam operasional. */
import { bi2, list } from './pembantu.js';

export const kontak = { id: 'contact', icon: '📞', title: 'Kontak dan alamat', help: 'Telepon, email, alamat kantor, dan media sosial.', blocks: [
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
  ] };
