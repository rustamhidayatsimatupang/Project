/* Kartu Email server: status SMTP dan tombol kirim email uji. */
import { api, el, toast } from '../bantu.js';

export function emailCard() {
  const info = el('div', { class: 'hint', text: 'Memuat…' }), msg = el('div', { class: 'err' });
  api('/api/admin/email-status').then((s) => {
    if (!s.enabled) { info.textContent = 'Email BELUM diatur di server ini, jadi pendaftaran akun, verifikasi email, dan "Lupa kata sandi?" belum bisa jalan. Isi PUBLIC_URL dan SMTP_* di berkas .env server, lalu jalankan ulang.'; return; }
    info.textContent = 'Server email: ' + s.host + ':' + s.port + ' (' + s.security + ')' + (s.user ? ', akun ' + s.user : ', tanpa login') + ' · pengirim: ' + s.from + ' · alamat website di tautan: ' + s.public_url
      + (s.local_sink ? ' · PERHATIAN: ini kotak surat uji di server, email tidak sampai ke kotak masuk asli.' : '');
  }).catch(() => { info.textContent = 'Status email tidak bisa dibaca.'; });
  const btn = el('button', { class: 'btn', type: 'button', text: 'Kirim email uji ke saya', onclick: async () => {
    msg.className = 'err'; msg.textContent = '';
    try { const r = await api('/api/admin/email-test', { method: 'POST' }); msg.className = r.local_sink ? 'err' : 'okmsg'; msg.textContent = r.message; toast('Email uji terkirim.', 'good'); }
    catch (e) { msg.className = 'err'; msg.textContent = 'Gagal: ' + e.message; } } });
  return el('div', { class: 'card' }, el('h3', { text: 'Email server' }),
    el('p', { class: 'hint', text: 'Dipakai untuk konfirmasi pendaftaran, verifikasi email, dan tautan "Lupa kata sandi?". Tombol di bawah mengirim email uji ke alamat akun Anda dan menyebut penyebabnya bila gagal.' }),
    info, msg, btn);
}
