/* Daftar menu admin dalam urutan tampil. Menambah menu baru: buat berkas di folder ini, lalu daftarkan di sini. */
import { berita } from './berita.js';
import { faq } from './faq.js';
import { identitas } from './identitas.js';
import { karir } from './karir.js';
import { kontak } from './kontak.js';
import { layanan } from './layanan.js';
import { profil } from './profil.js';
import { proyek } from './proyek.js';
import { tampilan } from './tampilan.js';
import { teks } from './teks.js';
import { tim } from './tim.js';

export { ICONS } from './pembantu.js';

export const SECTIONS = [
  { group: 'Umum' }, identitas, kontak,
  { group: 'Isi halaman' }, layanan, proyek, tim, berita, karir, faq, profil, teks,
  { group: 'Tampilan' }, tampilan,
  { group: 'Lainnya' },
  { id: 'messages', icon: '✉️', title: 'Pesan masuk', help: 'Pesan dari formulir kontak di website.', custom: 'messages' },
  { id: 'account', icon: '🔑', title: 'Akun', help: 'Ganti kata sandi admin.', custom: 'account' },
];
