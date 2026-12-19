/* Menu Pesan masuk dan penanda jumlah pesan belum dibaca. */
import { $, api, el } from './bantu.js';
import { render } from './render.js';

export async function renderMessages(root) {
  root.append(el('p', { class: 'muted', text: 'Memuat…' }));
  const { messages } = await api('/api/admin/messages'); root.innerHTML = '';
  updateBadge(messages.filter((m) => !m.is_read).length);
  if (!messages.length) { root.append(el('div', { class: 'empty-state', text: 'Belum ada pesan masuk.' })); return; }
  messages.forEach((m) => {
    const card = el('div', { class: 'msg' + (m.is_read ? '' : ' unread') },
      el('div', { class: 'msg-top' }, el('span', { class: 'msg-name', text: m.name }), el('span', { class: 'msg-meta', text: m.created_at })),
      el('div', { class: 'msg-meta', text: [m.email, m.phone, m.service].filter(Boolean).join(' · ') }),
      el('div', { class: 'msg-text', text: m.message }),
      el('div', { class: 'item-actions' },
        el('a', { class: 'btn small', href: 'mailto:' + m.email + '?subject=' + encodeURIComponent('Re: pesan Anda'), text: 'Balas lewat email' }),
        !m.is_read && el('button', { class: 'btn small', text: 'Tandai sudah dibaca', onclick: async () => { await api('/api/admin/messages/' + m.id + '/read', { method: 'POST' }); render(); } }),
        el('button', { class: 'btn small danger', text: 'Hapus', onclick: async () => { if (confirm('Hapus pesan ini selamanya?')) { await api('/api/admin/messages/' + m.id, { method: 'DELETE' }); render(); } } })));
    root.append(card);
  });
}
export function updateBadge(n) { const b = $('#badge-messages'); if (b) { b.textContent = n; b.hidden = !n; } }
