/* Menu Bidang usaha (daftar layanan). */
import { list } from './pembantu.js';

export const layanan = { id: 'services', icon: '🛠️', title: 'Bidang usaha', help: 'Layanan atau lini bisnis perusahaan. Tambah, hapus, dan ubah urutannya di sini.', blocks: [
    list('service', 8, 'TitleId', [
      { k: 'Code', t: 'text', l: 'Kode unik (huruf kecil, tanpa spasi)', h: 'Dipakai tombol filter proyek. Jangan diubah bila sudah dipakai proyek.' },
      { k: 'Icon', t: 'icon', l: 'Ikon' },
      { k: 'Title', t: 'bi', l: 'Judul' }, { k: 'Short', t: 'bi', l: 'Nama pendek (tombol filter)' },
      { k: 'Desc', t: 'biarea', l: 'Deskripsi' },
      { k: 'Item1', t: 'bi', l: 'Butir layanan 1' }, { k: 'Item2', t: 'bi', l: 'Butir layanan 2' }, { k: 'Item3', t: 'bi', l: 'Butir layanan 3' },
      { k: 'Item4', t: 'bi', l: 'Butir layanan 4' }, { k: 'Item5', t: 'bi', l: 'Butir layanan 5' } ], 'Bidang usaha') ] };
