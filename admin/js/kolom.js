/* Satu kolom isian (teks, dua bahasa, ikon, gambar, warna, dst.) dan penyusun nama kuncinya. */
import { api, el } from './bantu.js';
import { ICONS } from './skema/index.js';
import { setVal, val } from './state.js';
import { toast } from './bantu.js';

export function keysOf(prefix, n, f) {
  if (f.suffixOnly) return [prefix + n + 'Id', prefix + n + 'En'];
  if (f.t === 'bi' || f.t === 'biarea') return [prefix + n + f.k + 'Id', prefix + n + f.k + 'En'];
  return [prefix + n + f.k];
}

export function control(f, keys) {
  const wrap = el('div', { class: 'field' + (f.full || f.t === 'biarea' || f.t === 'bi' || f.t === 'image' ? ' full' : '') });
  wrap.append(el('label', { text: f.l }));
  const bindText = (key, area, ph) => {
    const inp = area ? el('textarea') : el('input', { type: f.t === 'num' ? 'number' : f.t === 'date' ? 'date' : 'text' });
    inp.value = val(key) == null ? '' : String(val(key));
    if (ph) inp.placeholder = ph;
    inp.addEventListener('input', () => setVal(key, f.t === 'num' ? (inp.value === '' ? '' : Number(inp.value)) : inp.value));
    inp.dataset.key = key; return inp;
  };
  if (f.t === 'bi' || f.t === 'biarea') {
    const area = f.t === 'biarea';
    const g = el('div', { class: 'langs' });
    g.append(el('div', {}, el('div', { class: 'tag', text: 'INDONESIA' }), bindText(keys[0], area)), el('div', {}, el('div', { class: 'tag', text: 'ENGLISH' }), bindText(keys[1], area)));
    wrap.append(g);
  } else if (f.t === 'bool') {
    const cb = el('input', { type: 'checkbox' }); cb.checked = !!val(keys[0]);
    cb.addEventListener('change', () => setVal(keys[0], cb.checked));
    wrap.className = 'field'; wrap.innerHTML = ''; wrap.append(el('label', { class: 'switch' }, cb, f.l));
  } else if (f.t === 'color') {
    const c = el('input', { type: 'color' }), t = el('input', { type: 'text', maxlength: 7 });
    c.value = t.value = val(keys[0]) || '#000000';
    c.addEventListener('input', () => { t.value = c.value; setVal(keys[0], c.value); });
    t.addEventListener('input', () => { if (/^#[0-9a-fA-F]{6}$/.test(t.value)) { c.value = t.value; setVal(keys[0], t.value); } });
    wrap.append(el('div', { class: 'colorrow' }, c, t));
  } else if (f.t === 'icon') {
    const s = el('select'); s.append(el('option', { value: '', text: '(bawaan)' }));
    ICONS.forEach((i) => s.append(el('option', { value: i, text: i })));
    s.value = val(keys[0]) || ''; s.addEventListener('change', () => setVal(keys[0], s.value)); wrap.append(s);
  } else if (f.t === 'select') {
    const s = el('select'); f.opts.forEach(([v, l]) => s.append(el('option', { value: v, text: l })));
    s.value = val(keys[0]); s.addEventListener('change', () => setVal(keys[0], s.value)); wrap.append(s);
  } else if (f.t === 'image') {
    const inp = bindText(keys[0], false, 'assets/img/nama-berkas.jpg');
    const file = el('input', { type: 'file', accept: f.accept || 'image/*', hidden: true });
    const prev = el('img', { class: 'imgprev', hidden: true });
    const show = () => { const v = inp.value; if (v && /\.(jpe?g|png|webp|gif|svg)$/i.test(v)) { prev.src = '/' + v.replace(/^\//, ''); prev.hidden = false; } else prev.hidden = true; };
    inp.addEventListener('input', show); show();
    const btn = el('button', { class: 'btn small', type: 'button', text: 'Unggah berkas', onclick: () => file.click() });
    file.addEventListener('change', async () => {
      if (!file.files[0]) return; const fd = new FormData(); fd.append('file', file.files[0]);
      try { btn.disabled = true; const r = await api('/api/admin/upload', { method: 'POST', body: fd }); inp.value = r.path; setVal(keys[0], r.path); show(); toast('Berkas terunggah.', 'good'); }
      catch (e) { toast(e.message, 'bad'); } finally { btn.disabled = false; file.value = ''; }
    });
    wrap.append(el('div', { class: 'row' }, inp, btn, file), prev);
  } else {
    wrap.append(bindText(keys[0], f.t === 'area'));
  }
  if (f.h) wrap.append(el('small', { text: f.h }));
  return wrap;
}
