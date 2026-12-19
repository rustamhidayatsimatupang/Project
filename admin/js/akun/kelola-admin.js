/* Kartu Kelola admin: daftar akun, tambah admin, ubah email, kirim ulang verifikasi, atur ulang sandi, hapus. */
import { api, el, toast } from '../bantu.js';

export function usersCard() {
  const list = el('div', { class: 'userlist' }), msg = el('div', { class: 'err' });
  const ne = el('input', { type: 'email', autocomplete: 'off', placeholder: 'nama@perusahaan.com' }), nu = el('input', { autocomplete: 'off', placeholder: 'nama pengguna baru' }), np = el('input', { type: 'password', autocomplete: 'new-password', placeholder: 'kata sandi (min. 8 karakter)' });
  async function refresh() {
    list.innerHTML = '';
    try {
      const d = await api('/api/admin/users');
      d.users.forEach((u) => {
        const mine = u.username === d.me;
        list.append(el('div', { class: 'userrow' },
          el('div', {}, el('b', { text: u.username }), mine ? el('span', { class: 'muted', text: '  (Anda)' }) : null,
            el('div', { class: 'muted', text: (u.email ? u.email + (u.verified ? ' (terverifikasi)' : ' (BELUM diverifikasi: belum bisa dipakai untuk reset)') : 'belum ada email') + ' · dibuat ' + u.created_at })),
          el('div', { class: 'item-actions' },
            el('button', { class: 'btn small', type: 'button', text: u.email ? 'Ubah email' : 'Isi email', onclick: async () => {
              const p = prompt('Alamat email baru untuk "' + u.username + '" (akan dikirimi tautan verifikasi):', u.email || ''); if (p == null) return;
              if (!p.trim()) { toast('Email wajib diisi dan tidak boleh dikosongkan.', 'bad'); return; }
              try { const r = await api('/api/admin/users/' + encodeURIComponent(u.username) + '/email', { method: 'POST', body: JSON.stringify({ email: p.trim() }) }); toast(r.changed ? (r.verification_sent ? 'Email disimpan. Tautan verifikasi dikirim ke ' + p.trim() + '.' : 'Email disimpan, tetapi belum bisa dikirim (SMTP belum aktif).') : 'Email tidak berubah.', 'good'); refresh(); } catch (e) { toast(e.message, 'bad'); } } }),
            (u.email && !u.verified) ? el('button', { class: 'btn small', type: 'button', text: 'Kirim ulang verifikasi', onclick: async () => {
              try { await api('/api/admin/users/' + encodeURIComponent(u.username) + '/verify', { method: 'POST' }); toast('Tautan verifikasi dikirim ke ' + u.email + '.', 'good'); } catch (e) { toast(e.message, 'bad'); } } }) : null,
            el('button', { class: 'btn small', type: 'button', text: 'Atur ulang sandi', onclick: async () => {
              const p = prompt('Kata sandi baru untuk "' + u.username + '" (minimal 8 karakter):'); if (p == null) return;
              if (p.length < 8) { toast('Kata sandi minimal 8 karakter.', 'bad'); return; }
              try { await api('/api/admin/users/' + encodeURIComponent(u.username) + '/password', { method: 'POST', body: JSON.stringify({ password: p }) }); toast('Kata sandi "' + u.username + '" diganti.', 'good'); } catch (e) { toast(e.message, 'bad'); } } }),
            mine ? null : el('button', { class: 'btn small danger', type: 'button', text: 'Hapus', onclick: async () => {
              if (!confirm('Hapus akun "' + u.username + '"? Orang itu tidak bisa masuk lagi.')) return;
              try { await api('/api/admin/users/' + encodeURIComponent(u.username), { method: 'DELETE' }); toast('Akun dihapus.', 'good'); refresh(); } catch (e) { toast(e.message, 'bad'); } } }))));
      });
    } catch (e) { list.append(el('div', { class: 'err', text: e.message })); }
  }
  refresh();
  const add = el('button', { class: 'btn primary', type: 'button', text: 'Tambah admin', onclick: async () => {
    msg.textContent = '';
    if (nu.value.trim().length < 3) { msg.textContent = 'Nama pengguna minimal 3 karakter (huruf, angka, titik, strip, garis bawah).'; return; }
    if (np.value.length < 8) { msg.textContent = 'Kata sandi minimal 8 karakter.'; return; }
    if (!ne.value.trim() || !ne.checkValidity()) { msg.textContent = 'Alamat email wajib diisi dengan benar.'; return; }
    try { await api('/api/admin/users', { method: 'POST', body: JSON.stringify({ username: nu.value.trim(), password: np.value, email: ne.value.trim() }) }); nu.value = np.value = ne.value = ''; toast('Admin ditambahkan.', 'good'); refresh(); } catch (e) { msg.textContent = e.message; } } });
  return el('div', { class: 'card' }, el('h3', { text: 'Kelola admin' }),
    el('p', { class: 'hint', text: 'Satu akun untuk tiap orang. Akun yang dihapus langsung tidak bisa dipakai lagi, termasuk bila orangnya sedang masuk.' }),
    list, el('div', { class: 'grid' }, el('div', { class: 'field' }, el('label', { text: 'Admin baru' }), nu), el('div', { class: 'field' }, el('label', { text: 'Kata sandi' }), np), el('div', { class: 'field full' }, el('label', { text: 'Email' }), ne)), msg, el('div', { class: 'item-actions' }, add));
}
