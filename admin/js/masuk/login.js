/* Formulir masuk dan tombol keluar. */
import { $, api } from '../bantu.js';
import { showApp, showLogin } from './tampil.js';

export function pasangLogin() {
  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault(); $('#lg-err').className = 'err'; $('#lg-err').textContent = '';
    try { await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ username: $('#lg-user').value.trim(), password: $('#lg-pass').value }) }); $('#lg-pass').value = ''; showApp(); }
    catch (err) { $('#lg-err').textContent = err.message; }
  });
  $('#btn-logout').addEventListener('click', async () => { try { await api('/api/admin/logout', { method: 'POST' }); } catch (e) { /* abaikan */ } showLogin(); });
}
