/* Keadaan bersama halaman admin (satu objek S) dan pembacaan/penulisan nilai isian. */
import { $, api } from './bantu.js';

export const S = { defaults: {}, overrides: {}, work: {}, dirtyKeys: new Set(), current: 'identity', pending: {}, openAt: null };
// pending: item baru yang baru ditambah dan belum berjudul. openAt: item yang harus dibuka dan difokuskan.
// overrides: nilai yang SUDAH tersimpan di server. work: nilai yang sedang diedit. dirtyKeys: kunci yang berbeda dari yang tersimpan.
export const val = (k) => (k in S.work ? S.work[k] : S.defaults[k]);
export const saved = (k) => (k in S.overrides ? S.overrides[k] : S.defaults[k]);
export const markDirty = () => { $('#dirty').hidden = S.dirtyKeys.size === 0; };
// Isian yang dikembalikan ke nilai tersimpan tidak lagi dihitung "berubah".
export const setVal = (k, v) => {
  S.work[k] = v;
  if ((v ?? '') === (saved(k) ?? '')) S.dirtyKeys.delete(k); else S.dirtyKeys.add(k);
  markDirty();
};
// Membuang semua perubahan yang belum disimpan: isian kembali ke nilai tersimpan dan tanda "belum disimpan" hilang.
export function buangPerubahan() { S.work = { ...S.overrides }; S.dirtyKeys.clear(); S.pending = {}; S.openAt = null; markDirty(); }

export async function load() { const d = await api('/api/admin/defaults'); S.defaults = d.defaults; S.overrides = d.overrides; S.work = { ...S.overrides }; S.dirtyKeys.clear(); markDirty(); }
