/* Pembantu untuk menyusun skema formulir admin. */
const ICONS = ['building-2','zap','cpu','truck','package','briefcase','map-pin','phone','mail','clock','calendar','calendar-check','globe','users','target','eye','heart','handshake','lightbulb','leaf','hard-hat','shield-check','award','badge-check','factory','store','layers','hammer','server','network','boxes','ship','warehouse','sun','plug','route','scale','trending-up','folder-check','file-text','graduation-cap','settings','chart-line','star','check','circle-check'];

export { ICONS };
export const list = (prefix, count, titleKey, fields, label) => ({ type: 'list', prefix, count, titleKey, fields, label });
// Kolom dua bahasa dari nama dasar: bi2('navAbout', 'Menu Tentang') -> navAboutId + navAboutEn.
export const bi2 = (k, l, h, area) => ({ k, t: area ? 'biarea' : 'bi', l, suffix: [k + 'Id', k + 'En'], ...(h ? { h } : {}) });
