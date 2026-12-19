/* Kartu Templat email: ubah kata-kata email konfirmasi pendaftaran, reset kata sandi, dan verifikasi email.
   Penanda {nama}, {tautan}, {berlaku}, {website} diganti server saat email dikirim. {tautan} wajib ada di isi. */
import { api, el, toast } from '../bantu.js';

export function templatCard() {
  const isi = el('div', { text: 'Memuat…', class: 'hint' });
  const gambar = (data) => {
    isi.innerHTML = '';
    const penanda = Object.entries(data.placeholders).map(([k, v]) => '{' + k + '} = ' + v).join(' · ');
    isi.append(el('p', { class: 'hint', text: 'Penanda yang bisa dipakai: ' + penanda + '. Isi wajib memuat {tautan}.' }));
    Object.entries(data.templates).forEach(([kind, t]) => {
      const judul = el('input', { value: t.subject, maxlength: String(data.limits.subject) });
      const badan = el('textarea', { rows: '9', maxlength: String(data.limits.body), style: 'min-height:170px;font-family:inherit' }); badan.value = t.body;
      const pesan = el('div', { class: 'err' });
      const simpan = el('button', { class: 'btn primary small', type: 'button', text: 'Simpan templat', onclick: async () => {
        pesan.className = 'err'; pesan.textContent = '';
        try { const r = await api('/api/admin/email-templates', { method: 'POST', body: JSON.stringify({ kind, subject: judul.value, body: badan.value }) }); toast('Templat disimpan.', 'good'); gambar(r); }
        catch (e) { pesan.textContent = e.message; } } });
      const kembali = el('button', { class: 'btn small', type: 'button', text: 'Kembalikan ke bawaan', onclick: async () => {
        if (!confirm('Kembalikan templat "' + t.label + '" ke kata-kata bawaan?')) return;
        try { const r = await api('/api/admin/email-templates/reset', { method: 'POST', body: JSON.stringify({ kind }) }); toast('Templat dikembalikan ke bawaan.', 'good'); gambar(r); }
        catch (e) { pesan.textContent = e.message; } } });
      isi.append(el('div', { class: 'tpl', 'data-kind': kind },
        el('h4', { text: t.label + (t.custom ? ' (diubah)' : ' (bawaan)') }),
        el('div', { class: 'field' }, el('label', { text: 'Judul email' }), judul),
        el('div', { class: 'field' }, el('label', { text: 'Isi email' }), badan),
        pesan, el('div', { class: 'row', style: 'flex-wrap:wrap' }, simpan, kembali)));
    });
  };
  api('/api/admin/email-settings').then(gambar).catch((e) => { isi.textContent = 'Templat tidak bisa dibaca: ' + e.message; });
  return el('div', { class: 'card' }, el('h3', { text: 'Templat email' }),
    el('p', { class: 'hint', text: 'Atur kata-kata email yang dikirim ke pengguna dan admin: konfirmasi pendaftaran, reset kata sandi, dan verifikasi email.' }), isi);
}
