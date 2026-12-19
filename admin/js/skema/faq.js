/* Menu Pertanyaan umum (FAQ). */
import { list } from './pembantu.js';

export const faq = { id: 'faq', icon: '❓', title: 'Pertanyaan umum (FAQ)', help: 'Pertanyaan yang sering diajukan. Tambah, hapus, dan ubah urutannya di sini.', blocks: [
    list('faq', 10, 'QId', [{ k: 'Q', t: 'bi', l: 'Pertanyaan' }, { k: 'A', t: 'biarea', l: 'Jawaban' }], 'Pertanyaan') ] };
