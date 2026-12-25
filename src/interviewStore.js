// Which interview-bank questions you have marked as studied, and the last one you opened. Kept in this browser only.
const DONE = 'ib-done-v1', LAST = 'ib-last-v1';
const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } window.dispatchEvent(new Event('ib-change')); };
export const readDone = () => rd(DONE, {});                       // { m02: ['0:3', '1:0'] }
export const doneIn = (m, d = readDone()) => (d[m] || []).length;
export const doneTotal = () => Object.values(readDone()).reduce((n, l) => n + l.length, 0);
export function toggleDone(m, key) { const d = readDone(); const l = d[m] || []; d[m] = l.includes(key) ? l.filter(x => x !== key) : [...l, key]; wr(DONE, d); }
export function clearDone() { try { localStorage.removeItem(DONE); localStorage.removeItem(LAST); } catch { /* ignore */ } window.dispatchEvent(new Event('ib-change')); }
export const readLast = () => rd(LAST, null);                     // { m, key, ts }
export function setLast(m, key) { try { localStorage.setItem(LAST, JSON.stringify({ m, key, ts: Date.now() })); } catch { /* ignore */ } }
