/* Menu Berita. */
import { list } from './pembantu.js';

export const berita = { id: 'news', icon: '📰', title: 'Berita', help: 'Kabar terbaru perusahaan. Urutan tampil mengikuti urutan di sini.', blocks: [
    list('news', 6, 'TitleId', [
      { k: 'Code', t: 'text', l: 'Kode unik (huruf kecil)' }, { k: 'Date', t: 'date', l: 'Tanggal' }, { k: 'Icon', t: 'icon', l: 'Ikon' },
      { k: 'Category', t: 'bi', l: 'Kategori' }, { k: 'Title', t: 'bi', l: 'Judul' }, { k: 'Excerpt', t: 'biarea', l: 'Ringkasan' },
      { k: 'Body1', t: 'biarea', l: 'Paragraf 1' }, { k: 'Body2', t: 'biarea', l: 'Paragraf 2' }, { k: 'Body3', t: 'biarea', l: 'Paragraf 3' },
      { k: 'Body4', t: 'biarea', l: 'Paragraf 4' }, { k: 'Body5', t: 'biarea', l: 'Paragraf 5' } ], 'Berita') ] };
