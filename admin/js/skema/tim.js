/* Menu Tim manajemen. */
import { list } from './pembantu.js';

export const tim = { id: 'team', icon: '👥', title: 'Tim manajemen', help: 'Kartu pimpinan. Tambah, hapus, dan ubah urutannya di sini.', blocks: [
    list('member', 8, 'Name', [
      { k: 'Name', t: 'text', l: 'Nama' }, { k: 'Initials', t: 'text', l: 'Inisial', h: 'Dipakai bila tidak ada foto.' },
      { k: 'Photo', t: 'image', l: 'Foto' }, { k: 'Role', t: 'bi', l: 'Jabatan' }, { k: 'Bio', t: 'biarea', l: 'Profil singkat' } ], 'Anggota tim') ] };
