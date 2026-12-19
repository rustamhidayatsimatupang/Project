/* Kartu Email server: isi server SMTP, akun, sandi, pengirim, dan alamat website di tautan; lalu kirim email uji.
   Sandi hanya bisa ditulis di sini. Server tidak pernah mengirim sandi kembali ke browser (hanya statusnya). */
import { api, el, toast } from '../bantu.js';

const ASAL = { db: 'diisi di admin', env: 'dari berkas .env' };

export function emailCard() {
  const f = {
    host: el('input', { placeholder: 'smtp.gmail.com', autocomplete: 'off', maxlength: '253' }),
    port: el('input', { type: 'number', min: '1', max: '65535', value: '587' }),
    security: el('select', {}, el('option', { value: 'starttls', text: 'STARTTLS (port 587, paling umum)' }), el('option', { value: 'ssl', text: 'SSL/TLS (port 465)' }), el('option', { value: 'none', text: 'Tanpa pengamanan (hanya server uji)' })),
    user: el('input', { placeholder: 'akun@gmail.com', autocomplete: 'off', maxlength: '200' }),
    password: el('input', { type: 'password', autocomplete: 'new-password', maxlength: '300' }),
    sender: el('input', { placeholder: 'Nama Perusahaan <no-reply@perusahaan.com>', autocomplete: 'off', maxlength: '300' }),
    public_url: el('input', { placeholder: 'https://perusahaan.com', autocomplete: 'off', maxlength: '300' }),
  };
  const status = el('div', { class: 'hint', text: 'Memuat…' }), msg = el('div', { class: 'err' }), passHint = el('small', { text: '' });
  let hapusSandi = false;
  const catat = (s) => {
    f.host.value = s.source.smtp_host === 'db' ? s.host : ''; f.host.placeholder = s.host || 'smtp.gmail.com';
    f.port.value = s.port; f.security.value = s.security;
    f.user.value = s.source.smtp_user === 'db' ? s.user : ''; f.user.placeholder = s.user || 'akun@gmail.com';
    f.sender.value = s.source.smtp_from === 'db' ? s.sender : ''; f.sender.placeholder = s.sender || 'Nama Perusahaan <no-reply@perusahaan.com>';
    f.public_url.value = s.source.public_url === 'db' ? s.public_url : ''; f.public_url.placeholder = s.public_url || 'https://perusahaan.com';
    f.password.value = ''; hapusSandi = false;
    passHint.textContent = { db: 'Sandi tersimpan (terenkripsi). Kosongkan kolom ini bila tidak ingin menggantinya.', env: 'Sandi memakai nilai dari berkas .env. Isi kolom ini bila ingin menggantinya dari admin.', unreadable: 'Sandi tersimpan tidak bisa dibaca lagi (kunci server berubah). Isi sandi baru.', none: 'Belum ada sandi.' }[s.password_state];
    status.textContent = s.enabled
      ? 'Email AKTIF: ' + s.host + ':' + s.port + ' (' + s.security + ')' + (s.user ? ', akun ' + s.user : ', tanpa login') + ' · pengirim: ' + s.sender + ' · alamat di tautan: ' + s.public_url + (s.host === '127.0.0.1' || s.host === 'localhost' ? ' · PERHATIAN: ini kotak surat uji di server, email tidak sampai ke kotak masuk asli.' : '')
      : 'Email BELUM aktif: isi server SMTP, pengirim, dan alamat website di bawah. Selama belum aktif, pendaftaran akun, verifikasi email, dan "Lupa kata sandi?" belum bisa jalan.';
  };
  const muat = () => api('/api/admin/email-settings').then((r) => catat(r.smtp)).catch(() => { status.textContent = 'Pengaturan email tidak bisa dibaca.'; });
  muat();
  const simpan = el('button', { class: 'btn primary', type: 'button', text: 'Simpan pengaturan email', onclick: async () => {
    msg.className = 'err'; msg.textContent = '';
    try {
      const r = await api('/api/admin/email-settings', { method: 'POST', body: JSON.stringify({
        host: f.host.value.trim(), port: Number(f.port.value) || 587, security: f.security.value, user: f.user.value.trim(),
        password: f.password.value || null, clear_password: hapusSandi, sender: f.sender.value.trim(), public_url: f.public_url.value.trim() }) });
      catat(r.smtp); msg.className = 'okmsg'; msg.textContent = 'Tersimpan. Klik "Kirim email uji ke saya" untuk memastikan pengaturannya benar.'; toast('Pengaturan email disimpan.', 'good');
    } catch (e) { msg.className = 'err'; msg.textContent = e.message; } } });
  const hapus = el('button', { class: 'btn small', type: 'button', text: 'Hapus sandi tersimpan', onclick: () => { hapusSandi = true; f.password.value = ''; passHint.textContent = 'Sandi tersimpan akan dihapus saat Anda menekan Simpan.'; } });
  const uji = el('button', { class: 'btn', type: 'button', text: 'Kirim email uji ke saya', onclick: async () => {
    msg.className = 'err'; msg.textContent = '';
    try { const r = await api('/api/admin/email-test', { method: 'POST' }); msg.className = r.local_sink ? 'err' : 'okmsg'; msg.textContent = r.message; toast('Email uji terkirim.', 'good'); }
    catch (e) { msg.className = 'err'; msg.textContent = 'Gagal: ' + e.message; } } });
  const kolom = (label, input, bantu, penuh) => el('div', { class: 'field' + (penuh ? ' full' : '') }, el('label', { text: label }), input, bantu && el('small', { text: bantu }));
  return el('div', { class: 'card' }, el('h3', { text: 'Email server' }),
    el('p', { class: 'hint', text: 'Dipakai untuk konfirmasi pendaftaran, verifikasi email, dan tautan "Lupa kata sandi?". Kolom yang dikosongkan memakai nilai dari berkas .env server. Untuk Gmail: server smtp.gmail.com, port 587, STARTTLS, dan sandi aplikasi (App Password), bukan sandi akun.' }),
    status,
    el('div', { class: 'grid' },
      kolom('Server SMTP', f.host), kolom('Port', f.port), kolom('Pengamanan', f.security), kolom('Akun SMTP (login)', f.user),
      el('div', { class: 'field' }, el('label', { text: 'Sandi SMTP' }), f.password, passHint), kolom('Pengirim yang tampil di email', f.sender),
      kolom('Alamat website di tautan email', f.public_url, 'Dipakai di tautan konfirmasi dan reset. Isi alamat yang bisa dibuka penerima, mis. https://perusahaan.com', true)),
    el('div', { class: 'row', style: 'margin-top:12px;flex-wrap:wrap' }, simpan, hapus, uji), msg);
}
