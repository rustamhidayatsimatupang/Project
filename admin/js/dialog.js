/* Kotak dialog dengan beberapa pilihan tombol (pengganti confirm bawaan browser yang hanya punya OK/Batal).
   tanya({ judul, isi, tombol: [{ nilai, teks, kelas }] }) mengembalikan Promise berisi `nilai` tombol yang ditekan.
   Tombol terakhir dianggap "batal": dipilih juga lewat tombol Esc atau klik di luar kotak. */
import { el } from './bantu.js';

export function tanya({ judul, isi, tombol }) {
  return new Promise((selesai) => {
    const batal = tombol[tombol.length - 1].nilai;
    const pulih = document.activeElement;
    const lapis = el('div', { class: 'dlg-lapis' });
    const tekan = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tutup(batal); } };
    const tutup = (nilai) => {
      document.removeEventListener('keydown', tekan, true); lapis.remove();
      if (pulih && pulih.focus) pulih.focus();
      selesai(nilai);
    };
    const tombolEl = tombol.map((t) => el('button', { class: 'btn ' + (t.kelas || ''), type: 'button', text: t.teks, onclick: () => tutup(t.nilai) }));
    const kotak = el('div', { class: 'dlg', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'dlg-judul' },
      el('h3', { id: 'dlg-judul', text: judul }), el('p', { text: isi }), el('div', { class: 'dlg-aksi' }, tombolEl));
    lapis.addEventListener('mousedown', (e) => { if (e.target === lapis) tutup(batal); });
    lapis.append(kotak); document.body.append(lapis);
    document.addEventListener('keydown', tekan, true);
    tombolEl[0].focus();
  });
}
