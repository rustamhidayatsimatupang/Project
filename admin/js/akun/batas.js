/* Kartu batas permintaan reset kata sandi (1 sampai 20 per 15 menit). */
import { api, el, toast } from '../bantu.js';

export function securityCard() {
  const inp = el('input', { type: 'number', min: '1', max: '20', step: '1', value: '5' });
  const msg = el('div', { class: 'err' });
  api('/api/admin/security').then((r) => { inp.value = r.reset_per_15min; }).catch(() => { /* biarkan bawaan */ });
  const btn = el('button', { class: 'btn primary', type: 'button', text: 'Simpan batas', onclick: async () => {
    msg.textContent = ''; const n = Number(inp.value);
    if (!Number.isInteger(n) || n < 1 || n > 20) { msg.textContent = 'Isi bilangan bulat 1 sampai 20.'; return; }
    try { await api('/api/admin/security', { method: 'POST', body: JSON.stringify({ reset_per_15min: n }) }); toast('Batas disimpan: ' + n + ' permintaan per 15 menit.', 'good'); } catch (e) { msg.textContent = e.message; } } });
  return el('div', { class: 'card' }, el('h3', { text: 'Batas permintaan reset kata sandi' }),
    el('p', { class: 'hint', text: 'Berapa kali "Lupa kata sandi?" boleh diminta dalam 15 menit, per alamat IP dan per akun. Angka kecil lebih aman dari penyalahgunaan; angka besar lebih longgar bila banyak admin. Boleh 1 sampai 20, bawaan 5. Berlaku langsung setelah disimpan.' }),
    el('div', { class: 'grid' }, el('div', { class: 'field' }, el('label', { text: 'Maksimal permintaan per 15 menit' }), inp)), msg, btn);
}
