/* Lupa kata sandi: minta tautan lewat email, buat sandi baru dari tautan, atau pakai kode pemulihan dari .env. */
import { $, $$, api } from '../bantu.js';
import { recovery, showApp, showOnly, tautan } from './tampil.js';

export function pasangLupaSandi() {
  $('#go-forgot').addEventListener('click', () => {
    const id = $('#lg-user').value;
    if (recovery.email) { showOnly('#mail-form'); $('#ml-err').textContent = $('#ml-ok').textContent = ''; $('#ml-id').value = id; $('#ml-id').focus(); }
    else { showOnly('#forgot-form'); $('#fg-err').textContent = ''; $('#fg-user').value = id; $('#fg-user').focus(); }
  });
  $('#go-key').addEventListener('click', () => { showOnly('#forgot-form'); $('#fg-err').textContent = ''; $('#fg-user').value = $('#ml-id').value; $('#fg-user').focus(); });
  $$('.back-login').forEach((b) => b.addEventListener('click', () => { tautan.reset = ''; showOnly('#login-form'); $('#lg-user').focus(); }));
  $('#rs-back').addEventListener('click', () => { showOnly('#login-form'); $('#lg-user').focus(); });
  // Jalur 1: minta tautan lewat email. Sistem memeriksa akunnya dan menjawab apa adanya.
  // Sesudah terkirim, yang tampil hanya kartu berhasil (tanda centang + pesan server) dengan tombol kembali ke halaman masuk.
  // Tombol kirim terkunci selama mengirim agar email tidak terkirim berulang.
  $('#mail-form').addEventListener('submit', async (e) => {
    e.preventDefault(); const err = $('#ml-err'), ok = $('#ml-ok'), go = $('#ml-go'); err.textContent = ok.textContent = '';
    const id = $('#ml-id').value.trim();
    if (!id) { err.textContent = 'Isi nama pengguna atau alamat email Anda.'; $('#ml-id').focus(); return; }
    if (go.disabled) return;
    go.disabled = true; go.textContent = 'Mengirim email…';
    try {
      const r = await api('/api/admin/forgot', { method: 'POST', body: JSON.stringify({ identity: id }) });
      $('#lg-user').value = id.includes('@') ? '' : id; $('#lg-pass').value = ''; $('#lg-err').textContent = '';
      $('#rs-done-msg').textContent = r.message; showOnly('#rs-done'); $('#rs-back').focus();
    } catch (x) { err.textContent = x.message; }
    finally { go.disabled = false; go.textContent = 'Kirim tautan reset'; }
  });
  // Dari tautan email: buat kata sandi baru
  $('#newpw-form').addEventListener('submit', async (e) => {
    e.preventDefault(); const err = $('#np-err'); err.textContent = '';
    if ($('#np-pass').value.length < 8) { err.textContent = 'Kata sandi baru minimal 8 karakter.'; return; }
    if ($('#np-pass').value !== $('#np-pass2').value) { err.textContent = 'Pengulangan kata sandi tidak sama.'; return; }
    try {
      await api('/api/admin/reset-password', { method: 'POST', body: JSON.stringify({ token: tautan.reset, new: $('#np-pass').value }) });
      tautan.reset = ''; $('#np-pass').value = $('#np-pass2').value = ''; showApp();
    } catch (x) { err.textContent = x.message; }
  });
  // Jalur 2: kode pemulihan dari .env
  $('#forgot-form').addEventListener('submit', async (e) => {
    e.preventDefault(); const err = $('#fg-err'); err.textContent = '';
    if ($('#fg-pass').value.length < 8) { err.textContent = 'Kata sandi baru minimal 8 karakter.'; return; }
    if ($('#fg-pass').value !== $('#fg-pass2').value) { err.textContent = 'Pengulangan kata sandi tidak sama.'; return; }
    try {
      await api('/api/admin/recover', { method: 'POST', body: JSON.stringify({ username: $('#fg-user').value.trim(), key: $('#fg-key').value, new: $('#fg-pass').value }) });
      $('#fg-key').value = $('#fg-pass').value = $('#fg-pass2').value = ''; showApp();
    } catch (x) { err.textContent = x.message; }
  });
}
