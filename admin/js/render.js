/* Kerangka halaman admin: menu samping, gambar ulang isi, pindah menu, simpan, dan pesan galat yang ramah.
   Fungsi di sini saling memanggil dengan daftar.js dan akun/ (siklus impor yang aman: dipakai saat dipanggil, bukan saat dimuat). */
import { $, api, el, toast } from './bantu.js';
import { control, keysOf } from './kolom.js';
import { renderList } from './daftar.js';
import { renderMessages } from './pesan.js';
import { renderAccount } from './akun/index.js';
import { SECTIONS } from './skema/index.js';
import { tanya } from './dialog.js';
import { S, buangPerubahan, markDirty } from './state.js';

export function renderNav() {
  const nav = $('#nav'); nav.innerHTML = '';
  SECTIONS.forEach((s) => {
    if (s.group) { nav.append(el('div', { class: 'grp', text: s.group })); return; }
    const b = el('button', { class: s.id === S.current ? 'on' : '', onclick: () => go(s.id) }, s.icon + ' ' + s.title);
    if (s.id === 'messages') b.append(el('span', { class: 'badge', id: 'badge-messages', hidden: true }));
    nav.append(b);
  });
}
export async function render() {
  const s = SECTIONS.find((x) => x.id === S.current); renderNav();
  $('#page-title').textContent = s.title; $('#page-help').textContent = s.help || '';
  $('#btn-save').hidden = !!s.custom; const root = $('#content'); root.innerHTML = '';
  try {
    if (s.custom === 'messages') return await renderMessages(root);
    if (s.custom === 'account') return renderAccount(root);
    s.blocks.forEach((b) => {
      if (b.type === 'list') return root.append(renderList(b));
      const g = el('div', { class: 'grid' }); b.fields.forEach((f) => g.append(control(f, keysOf('', '', f).map((k, i) => (f.suffix ? f.suffix[i] : k)))));
      root.append(el('div', { class: 'card' }, el('h3', { text: b.title }), b.hint && el('p', { class: 'hint', text: b.hint }), g));
    });
  } catch (e) { root.append(el('div', { class: 'err', text: e.message })); }
}
// Pindah menu. Bila ada perubahan yang belum disimpan, tanya dulu: simpan, jangan simpan (perubahan dibuang), atau batal.
export async function go(id) {
  if (id === S.current) return;
  if (S.dirtyKeys.size) {
    const jawab = await tanya({
      judul: 'Simpan perubahan?',
      isi: 'Ada ' + S.dirtyKeys.size + ' isian yang diubah dan belum disimpan. Simpan dulu sebelum pindah menu?',
      tombol: [
        { nilai: 'simpan', teks: 'Simpan perubahan', kelas: 'primary' },
        { nilai: 'buang', teks: 'Jangan simpan', kelas: 'danger' },
        { nilai: 'batal', teks: 'Batal' },
      ],
    });
    if (jawab === 'batal') return;
    if (jawab === 'simpan') { await save(); if (S.dirtyKeys.size) return; }   // gagal menyimpan: tetap di menu ini agar isian tidak hilang
    else buangPerubahan();
  }
  S.current = id; render();
}

export async function save() {
  if (!S.dirtyKeys.size) { toast('Tidak ada perubahan untuk disimpan.'); return; }
  const values = {}; S.dirtyKeys.forEach((k) => { values[k] = S.work[k]; });
  const btn = $('#btn-save'); btn.disabled = true;
  try {
    const r = await api('/api/admin/settings', { method: 'POST', body: JSON.stringify({ values }) });
    Object.assign(S.overrides, values);   // nilai yang baru disimpan menjadi pembanding "berubah atau tidak" berikutnya
    S.dirtyKeys.clear(); markDirty(); toast('Tersimpan. Muat ulang website untuk melihat hasilnya.', 'good');
    if (r.ignored && r.ignored.length) console.warn('Diabaikan:', r.ignored);
  } catch (e) { toast(friendly(e.message), 'bad'); } finally { btn.disabled = false; }
}
// Pesan dari server diawali nama kunci teknis ("linkedin: ..."). Ganti dengan label yang dikenal staf.
export function friendly(msg) {
  const m = /^([A-Za-z0-9]+): (.*)$/.exec(msg || '');
  if (!m) return msg;
  let label = null;
  SECTIONS.forEach((s) => (s.blocks || []).forEach((b) => (b.fields || []).forEach((f) => {
    const ks = f.suffix || [f.k]; if (ks.includes(m[1]) || f.k === m[1]) label = label || f.l;
  })));
  return label ? label + ': ' + m[2] : msg;
}
