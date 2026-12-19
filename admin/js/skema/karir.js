/* Menu Lowongan kerja. */
import { list } from './pembantu.js';

export const karir = { id: 'careers', icon: '💼', title: 'Lowongan kerja', help: 'Tombol "Lamar" membuka email ke alamat yang diatur di menu Kontak.', blocks: [
    list('career', 8, 'TitleId', [
      { k: 'Title', t: 'bi', l: 'Posisi' }, { k: 'Dept', t: 'bi', l: 'Divisi / bidang' }, { k: 'Location', t: 'bi', l: 'Lokasi' }, { k: 'Type', t: 'bi', l: 'Jenis kerja', h: 'Mis. Penuh waktu, Kontrak, Magang' },
      { k: 'Req1', t: 'bi', l: 'Persyaratan 1' }, { k: 'Req2', t: 'bi', l: 'Persyaratan 2' }, { k: 'Req3', t: 'bi', l: 'Persyaratan 3' },
      { k: 'Req4', t: 'bi', l: 'Persyaratan 4' }, { k: 'Req5', t: 'bi', l: 'Persyaratan 5' } ], 'Lowongan') ] };
