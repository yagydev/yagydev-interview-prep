// Remembers which lab and section you were reading, and which sections you have reached, so the Labs index can offer "Continue".
const SEEN = 'labs-seen-v1', LAST = 'labs-last-v1';
const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };
export const readSeen = () => rd(SEEN, {});   // { '/lab/gateway': ['story', 'req', ...] }
export const readLast = () => rd(LAST, null); // { to, id, ts }
export function markVisit(to, id) {
  const last = readLast();
  if (!last || last.to !== to || (id && last.id !== id)) wr(LAST, { to, id: id || (last && last.to === to ? last.id : ''), ts: Date.now() });
  if (!id) return readSeen();
  const seen = readSeen(); const list = seen[to] || [];
  if (list.includes(id)) return seen;
  const next = { ...seen, [to]: [...list, id] }; wr(SEEN, next); return next;
}
export function resetSeen() { try { localStorage.removeItem(SEEN); localStorage.removeItem(LAST); } catch { /* ignore */ } }
