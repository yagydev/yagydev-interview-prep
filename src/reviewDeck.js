import { jargonModules } from './data/jargon.js';
const rawBank = import.meta.glob('./data/interview-bank/*.json', { eager: true, import: 'default' });

export function buildDeck() {
  const cards = [];
  for (const m of jargonModules) for (const r of m.rows) cards.push({ id: 'j:' + m.n + ':' + r.term, kind: 'Jargon', group: 'Jargon: ' + m.title, front: r.term, backEn: r.en, backHi: r.hi, ex: r.ex });
  for (const mod of Object.values(rawBank).flat()) mod.sections.forEach((s, si) => s.rows.forEach((r, ri) => {
    if (/^Not available/.test(r[1] || '')) return;
    cards.push({ id: 'q:' + mod.id + ':' + si + ':' + ri, kind: 'Interview question', group: 'Interview: ' + mod.title, front: r[0], backEn: r[1], backHi: r[1], ex: '' });
  }));
  return cards;
}

