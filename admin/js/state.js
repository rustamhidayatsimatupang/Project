/* Keadaan bersama halaman admin (satu objek S) dan pembacaan/penulisan nilai isian. */
import { $, api } from './bantu.js';

export const S = { defaults: {}, overrides: {}, work: {}, dirtyKeys: new Set(), current: 'identity', pending: {}, openAt: null };
// pending: item baru yang baru ditambah dan belum berjudul. openAt: item yang harus dibuka dan difokuskan.
export const val = (k) => (k in S.work ? S.work[k] : S.defaults[k]);
export const markDirty = () => { $('#dirty').hidden = S.dirtyKeys.size === 0; };
export const setVal = (k, v) => { S.work[k] = v; S.dirtyKeys.add(k); markDirty(); };

export async function load() { const d = await api('/api/admin/defaults'); S.defaults = d.defaults; S.overrides = d.overrides; S.work = { ...S.overrides }; S.dirtyKeys.clear(); markDirty(); }
