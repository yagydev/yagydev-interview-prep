// Site-wide progress: which pages you have opened, and which one you opened last.
// Stored in this browser only (localStorage). Labs and the jargon list keep their own, finer-grained stores.
const KEY = 'progress-v1';
const rd = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const wr = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage unavailable */ } };
export const readVisits = rd; // { '/book/api-gateway': 1797713000000 }
export function markPage(path) { const v = rd(); v[path] = Date.now(); wr(v); window.dispatchEvent(new Event('progress-change')); }
export function resetPages() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } window.dispatchEvent(new Event('progress-change')); }
// A page counts as "done" once it is a leaf page of one of these sections.
export const LEAF = [
  ['book', /^\/book\/([^/]+)$/], ['story', /^\/story\/([^/]+)$/], ['patterns', /^\/patterns\/(\d+)$/],
  ['sprint', /^\/sprint\/(\d+)$/], ['interview', /^\/masterclass\/interview\/([^/]+)$/],
  ['frontend', /^\/masterclass\/frontend\/([^/]+)$/], ['ai', /^\/ai-architect\/(\d+)$/],
  ['kit', /^\/kit\/([^/]+)$/], ['mc', /^\/masterclass\/([^/]+)$/],
];
export const leafOf = p => { for (const [k, re] of LEAF) { const m = re.exec(p); if (m) return [k, m[1]]; } return null; };
