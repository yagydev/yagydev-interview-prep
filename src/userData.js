// Your own data, kept in this browser: saved pages with notes, spaced-repetition cards and the interview date.
import { useEffect, useState } from 'react';
import { inBackup } from './backupKeys.js';
const SAVED = 'ud-saved-v1', SRS = 'ud-srs-v1', DATE = 'ud-date-v1';
const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } window.dispatchEvent(new Event('ud-change')); };

export const getSaved = () => rd(SAVED, {});            // { '/book/x': { t: title, note: '', ts } }
export function setSaved(path, patch) {
  const all = getSaved(); const cur = all[path] || { t: patch.t || path, note: '', ts: Date.now() };
  const next = { ...cur, ...patch };
  if (patch.remove) delete all[path]; else all[path] = next;
  wr(SAVED, all);
}
export const getSrs = () => rd(SRS, {});                // { 'j:12:term': { box, due } }
export function rate(id, grade) {                        // grade: 0 missed, 1 shaky, 2 knew
  const all = getSrs(); const cur = all[id] || { box: 0 };
  const gaps = [0, 1, 3, 7, 16, 35];                     // days until next look, by box
  const box = grade === 0 ? 0 : grade === 1 ? Math.max(1, cur.box) : Math.min(gaps.length - 1, cur.box + 1);
  const due = grade === 0 ? Date.now() + 10 * 60 * 1000 : Date.now() + gaps[box] * 86400000;
  all[id] = { box, due, last: grade }; wr(SRS, all);
}
export const getDate = () => rd(DATE, '');               // 'YYYY-MM-DD'
export const setDate = v => wr(DATE, v);
export const daysLeft = (d = getDate()) => { if (!d) return null; const t = new Date(d + 'T00:00:00'); const n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((t - n) / 86400000); };
export const dueCount = () => Object.values(getSrs()).filter(c => c.due <= Date.now()).length;

export function useUserData() {
  const [, bump] = useState(0);
  useEffect(() => { const f = () => bump(n => n + 1); window.addEventListener('ud-change', f); window.addEventListener('storage', f); return () => { window.removeEventListener('ud-change', f); window.removeEventListener('storage', f); }; }, []);
}

// Backup of the learning data in this browser (progress, labs, notes, cards, language). Never the Ask AI access code or chats.
export function exportAll() {
  const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (inBackup(k)) data[k] = localStorage.getItem(k); }
  return JSON.stringify({ app: 'interview-prep', version: 1, saved: new Date().toISOString(), data }, null, 1);
}
export function importAll(text) {
  const j = JSON.parse(text);
  if (!j || j.app !== 'interview-prep' || !j.data || typeof j.data !== 'object') throw new Error('This is not a backup file from this site.');
  let n = 0; for (const [k, v] of Object.entries(j.data)) { if (typeof v === 'string' && inBackup(k)) { localStorage.setItem(k, v); n++; } }
  window.dispatchEvent(new Event('ud-change')); window.dispatchEvent(new Event('progress-change')); return n;
}
