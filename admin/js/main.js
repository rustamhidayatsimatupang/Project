/* Titik masuk halaman admin: memasang semua bagian lalu memeriksa apakah sudah login.
   Peta: bantu.js (pembantu) · state.js (keadaan) · skema/ (isi menu) · kolom.js, daftar.js (formulir)
         render.js (kerangka) · pesan.js · akun/ (kartu akun) · masuk/ (login, lupa sandi, daftar). */
import { $, api, hook } from './bantu.js';
import { S } from './state.js';
import { save } from './render.js';
import { pasangDaftar } from './masuk/daftar.js';
import { pasangLogin } from './masuk/login.js';
import { pasangLupaSandi } from './masuk/lupa-sandi.js';
import { pasangMata } from './masuk/mata.js';
import { showApp, showLogin } from './masuk/tampil.js';

hook.sesiHabis = showLogin;
pasangMata();
pasangLupaSandi();
pasangDaftar();
pasangLogin();

$('#btn-logout').addEventListener('click', async () => { try { await api('/api/admin/logout', { method: 'POST' }); } catch (e) { /* abaikan */ } showLogin(); });
$('#btn-save').addEventListener('click', save);
window.addEventListener('beforeunload', (e) => { if (S.dirtyKeys.size) { e.preventDefault(); e.returnValue = ''; } });
document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); if (!$('#app-view').hidden) save(); } });

api('/api/admin/me').then(showApp).catch(showLogin);
