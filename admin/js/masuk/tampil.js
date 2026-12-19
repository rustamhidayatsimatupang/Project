/* Mengatur formulir mana yang tampil di halaman masuk, membaca token dari tautan email (#reset= #confirm= #verify=), dan berpindah ke aplikasi. */
import { $, api } from '../bantu.js';
import { load } from '../state.js';
import { render } from '../render.js';
import { updateBadge } from '../pesan.js';

// Token dibaca SEKALI lalu dihapus dari bilah alamat agar tidak tersisa di riwayat browser.
export const tautan = { reset: '', confirm: '', verify: '' };
for (const jenis of Object.keys(tautan)) {
  const m = new RegExp('[#&]' + jenis + '=([A-Za-z0-9_-]{20,200})').exec(location.hash || '');
  if (m) { tautan[jenis] = m[1]; history.replaceState(null, '', location.pathname + location.search); }
}

// Cara reset yang aktif di server: lewat email dan/atau kode pemulihan.
export const recovery = { email: false, key: false };

export const LOGIN_FORMS = ['#login-form', '#setup-form', '#su-done', '#mail-form', '#rs-done', '#newpw-form', '#forgot-form'];
export function showOnly(sel) { LOGIN_FORMS.forEach((f) => { $(f).hidden = f !== sel; }); }

export async function showLogin() {
  $('#app-view').hidden = true; $('#login-view').hidden = false;
  let needed = false, needsKey = false;
  try { const s = await (await fetch('/api/admin/setup')).json(); needed = s.needed === true; needsKey = s.needs_key === true; } catch (e) { /* anggap sudah ada akun */ }
  try { const r = await (await fetch('/api/admin/recovery')).json(); Object.assign(recovery, { email: r.email === true, key: r.key === true }); } catch (e) { Object.assign(recovery, { email: false, key: false }); }
  $('#su-key-wrap').hidden = !needsKey;
  $('#go-forgot').hidden = !(recovery.email || recovery.key);
  $('#go-key').hidden = !(recovery.email && recovery.key);
  if (tautan.confirm) {
    const t = tautan.confirm; tautan.confirm = ''; showOnly(needed ? '#setup-form' : '#login-form');
    try { await api('/api/admin/setup/confirm', { method: 'POST', body: JSON.stringify({ token: t }) }); showApp(); return; }
    catch (e) { const box = needed ? $('#su-err') : $('#lg-err'); box.className = 'err'; box.textContent = e.message; return; }
  }
  if (tautan.reset && !needed) { showOnly('#newpw-form'); $('#np-pass').focus(); return; }
  if (tautan.verify && !needed) {
    const t = tautan.verify; tautan.verify = ''; showOnly('#login-form');
    const box = $('#lg-err');
    try { await api('/api/admin/verify-email', { method: 'POST', body: JSON.stringify({ token: t }) }); box.className = 'okmsg'; box.textContent = 'Email berhasil diverifikasi. Sekarang email ini bisa dipakai untuk "Lupa kata sandi?". Silakan masuk.'; }
    catch (e) { box.className = 'err'; box.textContent = e.message; }
    return;
  }
  showOnly(needed ? '#setup-form' : '#login-form');
  (needed ? $('#su-user') : $('#lg-user')).focus();
}

export async function showApp() { $('#login-view').hidden = true; $('#app-view').hidden = false; await load(); render(); try { const m = await api('/api/admin/messages'); updateBadge(m.messages.filter((x) => !x.is_read).length); } catch (e) { /* abaikan */ } }
