/* Menu Proyek dan klien: proyek, klien, testimoni. */
import { list } from './pembantu.js';

export const proyek = { id: 'projects', icon: '📁', title: 'Proyek dan klien', help: 'Portofolio proyek, daftar klien, dan testimoni.', blocks: [
    list('project', 12, 'TitleId', [
      { k: 'Service', t: 'text', l: 'Kode bidang usaha', h: 'Isi dengan "Kode unik" dari menu Bidang usaha, mis. construction.' },
      { k: 'Icon', t: 'icon', l: 'Ikon' }, { k: 'Image', t: 'image', l: 'Foto proyek' },
      { k: 'Title', t: 'bi', l: 'Nama proyek' }, { k: 'Desc', t: 'biarea', l: 'Deskripsi singkat' },
      { k: 'Location', t: 'text', l: 'Lokasi' }, { k: 'Year', t: 'num', l: 'Tahun' }, { k: 'Client', t: 'text', l: 'Klien' },
      { k: 'Detail1', t: 'biarea', l: 'Rincian paragraf 1' }, { k: 'Detail2', t: 'biarea', l: 'Rincian paragraf 2' },
      { k: 'Detail3', t: 'biarea', l: 'Rincian paragraf 3' }, { k: 'Detail4', t: 'biarea', l: 'Rincian paragraf 4' } ], 'Proyek'),
    list('client', 12, '', [{ k: '', t: 'text', l: 'Nama klien' }], 'Klien (dipercaya oleh)'),
    list('testimony', 6, 'Name', [
      { k: 'Quote', t: 'biarea', l: 'Kutipan' }, { k: 'Name', t: 'text', l: 'Nama' }, { k: 'Role', t: 'bi', l: 'Jabatan' }, { k: 'Company', t: 'text', l: 'Perusahaan' } ], 'Testimoni') ] };
