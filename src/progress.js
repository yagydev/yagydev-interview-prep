// Site-wide progress: which pages you have opened, and which one you opened last.
// Stored in this browser only (localStorage). Labs and the jargon list keep their own, finer-grained stores.
const KEY = 'progress-v1';
const rd = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const wr = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage unavailable */ } };
export const readVisits = rd; // { '/book/api-gateway': 1797713000000 }
export function markPage(path) { const v = rd(); v[path] = Date.now(); wr(v); markDay(); window.dispatchEvent(new Event('progress-change')); }
export function resetPages() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } window.dispatchEvent(new Event('progress-change')); }
// A page counts as "done" once it is a leaf page of one of these sections.
export const LEAF = [
  ['book', /^\/book\/([^/]+)$/], ['story', /^\/story\/([^/]+)$/], ['patterns', /^\/patterns\/(\d+)$/],
  ['sprint', /^\/sprint\/(\d+)$/], ['pguide', /^\/masterclass\/interview\/principal-guide#(q\d+)$/], ['interview', /^\/masterclass\/interview\/(?!principal-guide)([^/]+)$/],
  ['frontend', /^\/masterclass\/frontend\/([^/]+)$/], ['ai', /^\/ai-architect\/(\d+)$/],
  ['kit', /^\/kit\/([^/]+)$/], ['mc', /^\/masterclass\/([^/]+)$/],
];
export const leafOf = p => { for (const [k, re] of LEAF) { const m = re.exec(p); if (m) return [k, m[1]]; } return null; };

// Days on which you studied (a page counted), used for the streak.
const DAYS = 'ud-days-v1';
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export function markDay() { try { const l = JSON.parse(localStorage.getItem(DAYS)) || []; const k = dayKey(new Date()); if (!l.includes(k)) { l.push(k); localStorage.setItem(DAYS, JSON.stringify(l.slice(-400))); } } catch { /* ignore */ } }
export function streak() {
  try { const l = new Set(JSON.parse(localStorage.getItem(DAYS)) || []); const d = new Date(); if (!l.has(dayKey(d))) d.setDate(d.getDate() - 1); let n = 0; while (l.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); } return n; } catch { return 0; }
}
