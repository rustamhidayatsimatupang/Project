/* Pembantu umum: pemilih elemen, pembuat elemen, pesan kecil (toast), dan pemanggil API. */
// Diisi oleh main.js: dipanggil saat server menjawab 401 (sesi habis).
export const hook = { sesiHabis: () => {} };

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
  }
  kids.flat().forEach((c) => c != null && c !== false && c !== true && n.append(c.nodeType ? c : document.createTextNode(c)));
  return n;
};

export function toast(msg, kind) {
  const t = $('#toast'); t.textContent = msg; t.className = 'toast show ' + (kind || '');
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.className = 'toast'), 3500);
}
export async function api(path, opts = {}) {
  const res = await fetch(path, { credentials: 'same-origin', ...opts, headers: { ...(opts.body && !(opts.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}), ...(opts.headers || {}) } });
  if (res.status === 401 && !path.includes('/login')) { hook.sesiHabis(); throw new Error('Sesi berakhir. Silakan masuk lagi.'); }
  let data = null; try { data = await res.json(); } catch (e) { /* bukan JSON */ }
  if (!res.ok) throw new Error((data && (data.message || data.detail)) || 'Terjadi kesalahan (' + res.status + ')');
  return data;
}
