/* Menu Akun: ganti sandi, kartu-kartu akun, cadangkan dan pulihkan isi, kembalikan ke bawaan. */
import { api, el, toast } from '../bantu.js';
import { load } from '../state.js';
import { render } from '../render.js';
import { securityCard } from './batas.js';
import { emailCard } from './email.js';
import { templatCard } from './templat-email.js';
import { usersCard } from './kelola-admin.js';

export function renderAccount(root) {
  const cur = el('input', { type: 'password', autocomplete: 'current-password' }), nw = el('input', { type: 'password', autocomplete: 'new-password' }), nw2 = el('input', { type: 'password', autocomplete: 'new-password' });
  const msg = el('div', { class: 'err' });
  const btn = el('button', { class: 'btn primary', type: 'button', text: 'Ganti kata sandi', onclick: async () => {
    msg.textContent = '';
    if (nw.value.length < 8) { msg.textContent = 'Kata sandi baru minimal 8 karakter.'; return; }
    if (nw.value !== nw2.value) { msg.textContent = 'Pengulangan kata sandi tidak sama.'; return; }
    try { await api('/api/admin/password', { method: 'POST', body: JSON.stringify({ current: cur.value, new: nw.value }) }); cur.value = nw.value = nw2.value = ''; toast('Kata sandi diganti.', 'good'); } catch (e) { msg.textContent = e.message; } } });
  const reset = el('button', { class: 'btn danger', type: 'button', text: 'Kembalikan semua isi ke bawaan', onclick: async () => {
    if (!confirm('Semua perubahan isi website akan dihapus dan kembali ke isi bawaan template. Pesan masuk tidak terhapus. Lanjutkan?')) return;
    try { await api('/api/admin/reset', { method: 'POST' }); toast('Isi dikembalikan ke bawaan.', 'good'); await load(); render(); } catch (e) { toast(e.message, 'bad'); } } });
  root.append(el('div', { class: 'card' }, el('h3', { text: 'Ganti kata sandi' }), el('div', { class: 'grid' },
    el('div', { class: 'field full' }, el('label', { text: 'Kata sandi sekarang' }), cur), el('div', { class: 'field' }, el('label', { text: 'Kata sandi baru (minimal 8 karakter)' }), nw), el('div', { class: 'field' }, el('label', { text: 'Ulangi kata sandi baru' }), nw2)), msg, el('div', { class: 'item-actions' }, btn)),
    usersCard(),
    emailCard(),
    templatCard(),
    securityCard(),
    el('div', { class: 'card' }, el('h3', { text: 'Cadangkan dan pulihkan isi' }),
      el('p', { class: 'hint', text: 'Unduh seluruh perubahan isi website ke satu berkas, atau pulihkan dari berkas cadangan. Memulihkan akan MENGGANTI semua isi saat ini. Pesan masuk dan akun admin tidak ikut.' }),
      el('div', { class: 'item-actions' },
        el('a', { class: 'btn', href: '/api/admin/export', download: 'pengaturan-website.json', text: 'Unduh cadangan' }),
        (() => {
          const f = el('input', { type: 'file', accept: 'application/json,.json', hidden: true });
          f.addEventListener('change', async () => {
            const file = f.files[0]; if (!file) return;
            if (!confirm('Semua isi saat ini akan diganti dengan isi dari berkas "' + file.name + '". Lanjutkan?')) { f.value = ''; return; }
            try {
              const body = await file.text(); JSON.parse(body);
              const r = await api('/api/admin/import', { method: 'POST', body });
              toast('Dipulihkan: ' + r.imported + ' isian' + (r.skipped ? ' (' + r.skipped + ' dilewati)' : '') + '.', 'good'); await load(); render();
            } catch (e) { toast(e.message || 'Berkas tidak valid.', 'bad'); } finally { f.value = ''; }
          });
          return el('span', {}, f, el('button', { class: 'btn', type: 'button', text: 'Pulihkan dari berkas…', onclick: () => f.click() }));
        })())),
    el('div', { class: 'card' }, el('h3', { text: 'Mulai dari awal' }), el('p', { class: 'hint', text: 'Menghapus semua perubahan yang pernah Anda simpan, sehingga website kembali ke isi bawaan template.' }), reset));
}
