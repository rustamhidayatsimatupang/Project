/* Daftar item (layanan, proyek, berita, dst.): tambah, hapus, ubah urutan. */
import { $$, $, el } from './bantu.js';
import { keysOf, control } from './kolom.js';
import { S, setVal, val } from './state.js';
import { render } from './render.js';

export function renderList(b) {
  const keysFor = (n) => b.fields.flatMap((f) => keysOf(b.prefix, n, f));
  const titleOf = (n) => { const tk = b.prefix + n + b.titleKey; return String(val(tk) || val(tk.replace(/Id$/, 'En')) || '').trim(); };
  const filled = () => { const a = []; for (let n = 1; n <= b.count; n++) if (titleOf(n)) a.push(n); return a; };
  const clearVal = (k) => (typeof S.defaults[k] === 'number' ? 0 : '');
  const rowsOf = () => filled().map((n) => keysFor(n).map((k) => val(k)));
  // Tulis ulang semua slot dari urutan baris: item terisi dirapatkan ke atas, sisanya dikosongkan.
  const rewrite = (rows) => {
    for (let n = 1; n <= b.count; n++) {
      keysFor(n).forEach((k, i) => {
        const nv = rows[n - 1] ? (rows[n - 1][i] ?? clearVal(k)) : clearVal(k);
        if ((val(k) ?? '') !== nv) setVal(k, nv);
      });
    }
  };
  const lower = b.label.toLowerCase();
  if (S.pending[b.prefix] && titleOf(S.pending[b.prefix])) delete S.pending[b.prefix];  // item baru sudah berjudul: bukan "baru" lagi
  const rows0 = rowsOf();
  const box = el('div', { class: 'items' });
  let shown = 0;
  for (let n = 1; n <= b.count; n++) {
    const isFilled = titleOf(n) !== '', isPending = S.pending[b.prefix] === n;
    if (!isFilled && !isPending) continue;
    const pos = isFilled ? filled().indexOf(n) : -1;
    shown++;
    const item = el('div', { class: 'item' });
    const label = el('span', { class: 'item-title' });
    const refresh = () => { const t = titleOf(n); label.textContent = t || '(judul masih kosong — isi agar tampil di website)'; item.classList.toggle('empty', !t); };
    const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
    const up = el('button', { class: 'btn small icon', type: 'button', title: 'Naikkan', 'aria-label': 'Naikkan', text: '\u25B2', disabled: pos <= 0, onclick: stop(() => { const r = rowsOf(); [r[pos - 1], r[pos]] = [r[pos], r[pos - 1]]; rewrite(r); render(); }) });
    const down = el('button', { class: 'btn small icon', type: 'button', title: 'Turunkan', 'aria-label': 'Turunkan', text: '\u25BC', disabled: pos < 0 || pos >= rows0.length - 1, onclick: stop(() => { const r = rowsOf(); [r[pos + 1], r[pos]] = [r[pos], r[pos + 1]]; rewrite(r); render(); }) });
    const head = el('div', { class: 'item-head', onclick: () => item.classList.toggle('open') }, el('span', { class: 'item-no', text: shown }), label, up, down, el('span', { class: 'chev', text: '\u25B6' }));
    const body = el('div', { class: 'item-body' });
    const grid = el('div', { class: 'grid' });
    b.fields.forEach((f) => grid.append(control(f, keysOf(b.prefix, n, f))));
    body.append(grid, el('div', { class: 'item-actions' }, el('button', { class: 'btn small danger', type: 'button', text: 'Hapus item ini', onclick: () => {
      const warn = b.prefix === 'service' ? ' Proyek yang memakai kode bidang usaha ini akan kehilangan filternya.' : '';
      if (!confirm('Hapus ' + lower + ' "' + (titleOf(n) || 'tanpa judul') + '"? Item di bawahnya naik satu nomor, dan item ini hilang dari website setelah Anda menyimpan.' + warn)) return;
      const r = rowsOf(); if (pos >= 0) r.splice(pos, 1);
      delete S.pending[b.prefix]; rewrite(r); render(); } })));
    let hadTitle = isFilled;
    body.addEventListener('input', () => {
      refresh();
      const has = titleOf(n) !== '';
      if (has === hadTitle) return;
      // Judul berubah dari kosong ke terisi (atau sebaliknya): urutan, penghitung, dan batas harus dihitung ulang.
      // Gambar ulang daftar ini saja, lalu kembalikan fokus ke kolom yang sedang diketik supaya tidak loncat.
      hadTitle = has;
      const active = document.activeElement, key = active && active.dataset ? active.dataset.key : null, pos2 = active && active.selectionStart;
      const open = new Set(); $$('.item.open', box).forEach((it) => open.add($('.item-no', it).textContent));
      const card = box.closest('.card'); const fresh = renderList(b);
      card.replaceWith(fresh);
      $$('.item', fresh).forEach((it) => { if (open.has($('.item-no', it).textContent)) it.classList.add('open'); });
      if (key) { const again = fresh.querySelector('[data-key="' + key + '"]'); if (again) { again.focus({ preventScroll: true }); try { again.setSelectionRange(pos2, pos2); } catch (e) { /* bukan kolom teks */ } } }
    });
    item.append(head, body); refresh(); box.append(item);
    if (S.openAt && S.openAt.prefix === b.prefix && S.openAt.n === n) {
      item.classList.add('open'); S.openAt = null;
      setTimeout(() => { item.scrollIntoView({ block: 'center', behavior: 'smooth' }); const f = $('input,textarea', body); if (f) f.focus({ preventScroll: true }); }, 0);
    }
  }
  if (!shown) box.append(el('p', { class: 'muted empty-note', text: 'Belum ada ' + lower + '. Tekan tombol Tambah di bawah. Selama kosong, bagian ini tidak tampil di website.' }));
  const full = rows0.length >= b.count;
  const add = el('button', { class: 'btn primary', type: 'button', disabled: full, text: full ? 'Batas ' + b.count + ' tercapai' : '+ Tambah ' + lower, onclick: () => {
    const rows = rowsOf(); if (rows.length >= b.count) return;
    rewrite(rows); S.pending[b.prefix] = rows.length + 1; S.openAt = { prefix: b.prefix, n: rows.length + 1 }; render(); } });
  return el('div', { class: 'card' }, el('h3', { text: b.label }),
    el('p', { class: 'hint', text: 'Klik satu baris untuk membuka dan mengubahnya. Tombol \u25B2 \u25BC mengubah urutan. Item dengan judul kosong tidak tampil di website.' }),
    box, el('div', { class: 'item-actions list-foot' }, add, el('span', { class: 'muted', text: rows0.length + ' dari maksimal ' + b.count })));
}
