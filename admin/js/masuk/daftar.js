/* Formulir daftar akun admin pertama. Validasi bawaan browser dimatikan (novalidate) agar semua kekurangan isian tampil sebagai pesan jelas. */
import { $, api } from '../bantu.js';

export function pasangDaftar() {
  // Formulir daftar akun pertama. Validasi bawaan browser dimatikan (novalidate) supaya SEMUA kekurangan isian
  // tampil sebagai pesan yang jelas dan kolom yang bermasalah ditandai, bukan gelembung kecil yang mudah terlewat.
  $('#setup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#su-err'), go = $('#su-go'); err.className = 'err'; err.textContent = '';
    const f = { user: $('#su-user'), pass: $('#su-pass'), pass2: $('#su-pass2'), em: $('#su-email'), em2: $('#su-email2') };
    Object.values(f).forEach((x) => x.removeAttribute('aria-invalid'));
    const bad = (field, msg) => { field.setAttribute('aria-invalid', 'true'); err.textContent = msg; field.focus(); };
    const user = f.user.value.trim(), em = f.em.value.trim(), em2 = f.em2.value.trim();
    if (user.length < 3) return bad(f.user, user ? 'Nama pengguna minimal 3 karakter (huruf, angka, titik, strip, garis bawah).' : 'Nama pengguna belum diisi.');
    if (!/^[A-Za-z0-9_.-]+$/.test(user)) return bad(f.user, 'Nama pengguna hanya boleh huruf, angka, titik, strip, dan garis bawah.');
    if (!f.pass.value) return bad(f.pass, 'Kata sandi belum diisi.');
    if (f.pass.value.length < 8) return bad(f.pass, 'Kata sandi minimal 8 karakter.');
    if (f.pass.value !== f.pass2.value) return bad(f.pass2, 'Pengulangan kata sandi tidak sama.');
    if (!em) return bad(f.em, 'Alamat email belum diisi.');
    if (!f.em.checkValidity()) return bad(f.em, 'Alamat email tidak valid. Contoh: nama@perusahaan.com');
    if (em.toLowerCase() !== em2.toLowerCase()) return bad(f.em2, 'Pengulangan alamat email tidak sama.');
    go.disabled = true; go.textContent = 'Mengirim email…';
    try {
      await api('/api/admin/setup', { method: 'POST', body: JSON.stringify({ username: user, password: f.pass.value, key: $('#su-key').value, email: em, email_confirm: em2 }) });
      f.pass.value = f.pass2.value = $('#su-key').value = '';
      $('#su-done-mail').textContent = em; $('#setup-form').hidden = true; $('#su-done').hidden = false;
    } catch (x) { err.textContent = x.message; }
    finally { go.disabled = false; go.textContent = 'Kirim tautan konfirmasi'; }
  });
  $('#su-redo').addEventListener('click', () => { $('#su-done').hidden = true; $('#setup-form').hidden = false; $('#su-user').focus(); });
}
