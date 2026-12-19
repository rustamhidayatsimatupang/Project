/* Menu Profil perusahaan: Tentang Kami, visi, misi, linimasa, nilai, sertifikasi. */
import { bi2, list } from './pembantu.js';

export const profil = { id: 'about', icon: '🏛️', title: 'Profil perusahaan', help: 'Seluruh bagian "Tentang Kami": judul, paragraf, visi, misi, jejak perjalanan, nilai, dan sertifikasi.', blocks: [
    { title: 'Judul bagian Tentang Kami', hint: 'Mis. "Berakar di {city}, Bekerja untuk Seluruh Negeri". Boleh memakai {city}, {name}, {short}, {year}.', fields: [
      bi2('aboutEyebrow', 'Teks kecil di atas judul'), bi2('aboutTitle', 'Judul utama') ] },
    { title: 'Judul sub-bagian', hint: 'Judul kecil di atas Visi, Misi, linimasa, nilai, dan sertifikasi.', fields: [
      bi2('aboutVisionTitle', 'Judul Visi'), bi2('aboutMissionTitle', 'Judul Misi'), bi2('aboutTimelineTitle', 'Judul Jejak Perjalanan (linimasa)'),
      bi2('aboutValuesTitle', 'Judul Nilai-nilai'), bi2('aboutCertTitle', 'Judul Sertifikasi') ] },
    { title: 'Visi', fields: [ { k: 'vision', t: 'biarea', l: 'Isi Visi', suffix: ['visionId', 'visionEn'] } ] },
    list('aboutPara', 4, 'Id', [{ k: '', t: 'biarea', l: 'Isi paragraf', suffixOnly: true }], 'Paragraf'),
    list('mission', 6, 'Id', [{ k: '', t: 'bi', l: 'Misi', suffixOnly: true }], 'Misi'),
    list('timeline', 8, 'TextId', [{ k: 'Year', t: 'text', l: 'Tahun', h: 'Kosong = tahun berdiri.' }, { k: 'Text', t: 'bi', l: 'Kejadian' }], 'Linimasa'),
    list('value', 8, 'TitleId', [{ k: 'Icon', t: 'icon', l: 'Ikon' }, { k: 'Title', t: 'bi', l: 'Nilai' }, { k: 'Text', t: 'biarea', l: 'Penjelasan' }], 'Nilai perusahaan'),
    list('cert', 8, 'NameId', [{ k: 'Icon', t: 'icon', l: 'Ikon' }, { k: 'Name', t: 'bi', l: 'Nama sertifikat / legalitas' }, { k: 'Detail', t: 'bi', l: 'Keterangan' }], 'Sertifikasi') ] };
