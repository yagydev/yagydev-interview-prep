import platform from './data/platformV3.json';
import architectRounds from './data/architectRounds.json';
import book from './data/book.json';
import story from './data/story.json';
import parts from './data/patterns.json';
import glossary from './data/glossary.json';
import trail from './data/trail.json';

export { book, story, parts, glossary, trail };
export const IMG = import.meta.env.BASE_URL + 'img/';
import usecases from './data/usecases.json';
export const useCase = id => usecases[id];
export const POSTER = import.meta.env.BASE_URL + 'posters/';
export const posterFile = num => (num ? String(num).padStart(2, '0') + '.webp' : null);
for (const g of parts) for (const p of g.pats) p.img = p.img.replace(/^\/img\//, IMG);
export const patterns = parts.flatMap(p => p.pats);
export const byN = n => patterns[n - 1];
const btRaw = import.meta.glob('./data/book-topics/*.json', { eager: true, import: 'default' }); export const bookTopics = Object.assign({}, ...Object.values(btRaw));
const bxRaw = import.meta.glob('./data/book-extra/*.json', { eager: true, import: 'default' });
export const bookX = Object.assign({}, ...Object.values(bxRaw));
const pexRaw = import.meta.glob('./data/pattern-extra/*.json', { eager: true, import: 'default' });
const pex = Object.assign({}, ...Object.values(pexRaw));
for (const p of patterns) p.x = pex[p.n] || null;
export const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const termId = t => 'g-' + slug(t);

export const bookGroups = [
  { name: 'Start here', ids: book.filter(c => !c.num).map(c => c.id) },
  { name: 'Cloud, RAG and AI foundations', ids: book.filter(c => +c.num >= 1 && +c.num <= 13).map(c => c.id) },
  { name: 'Engineering and architecture', ids: book.filter(c => +c.num >= 14 && +c.num <= 31).map(c => c.id) },
  { name: 'GenAI engineering and agents', ids: book.filter(c => +c.num >= 32).map(c => c.id) },
];

const mcRaw = import.meta.glob('./data/masterclass/*.json', { eager: true, import: 'default' });
export const masterclass = Object.assign({}, ...Object.values(mcRaw));
const bestRaw = import.meta.glob('./data/masterclass-best/*.json', { eager: true, import: 'default' });
export const mcBest = Object.assign({}, ...Object.values(bestRaw));
const ibRaw = import.meta.glob('./data/interview-bank/*.json', { eager: true, import: 'default' });
const ibExtraRaw = import.meta.glob('./data/interview-extra/*.json', { eager: true, import: 'default' });
const ibExtra = Object.assign({}, ...Object.values(ibExtraRaw));
const ibHiRaw = import.meta.glob('./data/interview-hi/*.json', { eager: true, import: 'default' });
const ibHi = Object.assign({}, ...Object.values(ibHiRaw));
export const ibModules = Object.entries(ibRaw).sort(([a], [b]) => a.localeCompare(b)).flatMap(([, v]) => v).map((m, i) => {
  let k = 0; const h = ibHi[m.id];
  const sections = m.sections.map((s, si) => ({ ...s, hh: h && h.s[si], rows: s.rows.map(r => { const j = k++; const x = (ibExtra[m.id] || [])[j]; const row = [...r]; row.x = x && x.length === 3 ? x : null; row.hi = h && h.r[j]; const hx = h && h.x[j]; row.hx = hx && hx.length === 3 ? hx : null; return row; }) }));
  return { ...m, round: architectRounds[m.id], sections, hi: h ? { t: h.t, b: h.b } : null, num: String(i + 1).padStart(2, '0') };
});
const flowRaw = import.meta.glob('./data/masterclass-flows/*.json', { eager: true, import: 'default' });
export const mcFlows = Object.assign({}, ...Object.values(flowRaw));
const deepRaw = import.meta.glob('./data/masterclass-deep/*.json', { eager: true, import: 'default' });
export const mcDeep = Object.assign({}, ...Object.values(deepRaw));
export const mcTopics = Object.entries(masterclass).sort(([a], [b]) => a.localeCompare(b)).map(([n, t]) => ({ ...t, n, deep: mcDeep[n], fx: mcFlows[n], best: mcBest[n], id: n.toLowerCase() + '-' + t.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }));
export const mcGroups = [...new Set(mcTopics.map(t => t.group))].map(name => ({ name, items: mcTopics.filter(t => t.group === name) }));
const kitRaw = import.meta.glob('./data/kit/*.md', { query: '?raw', import: 'default', eager: true });
const kitOrder = ['FDE interview (Microsoft style)', 'Case studies and role plays', 'Your project stories', 'Hands-on projects', 'Question bank', 'LLM and Transformer (topic-wise)', 'Core .NET, cloud and architecture (Q&A)', 'Study plans'];
const gi = g => { const i = kitOrder.indexOf(g); return i < 0 ? kitOrder.length : i; };
export const kit = Object.entries(kitRaw).sort(([a], [b]) => a.localeCompare(b)).map(([path, raw]) => {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = {}; (m ? m[1] : '').split('\n').forEach(l => { const i = l.indexOf(':'); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
  return { id: path.split('/').pop().replace(/\.md$/, ''), title: (meta.title || '').replace(/^"|"$/g, ''), group: meta.group, summary: meta.summary, md: m ? m[2] : raw };
}).sort((a, b) => gi(a.group) - gi(b.group));
export const kitGroups = [...new Set(kit.map(k => k.group))].map(name => ({ name, items: kit.filter(k => k.group === name) }));

const strip = md => md.replace(/[*_`>#|]/g, ' ').replace(/\s+/g, ' ').trim();
function sections(md) {
  const out = []; const parts = ('\n' + md).split(/\n### /);
  out.push({ head: '', text: strip(parts[0]) });
  for (const p of parts.slice(1)) { const i = p.indexOf('\n'); out.push({ head: p.slice(0, i).trim(), text: strip(p.slice(i)) }); }
  return out;
}
export const index = [
  ...platform.map((section, i) => ({
    kind: 'Problem', title: 'Enterprise AI Platform V3 · ' + section.title,
    href: i ? '/problem/' + i : '/problem',
    text: section.blocks.flatMap(block => Object.values(block).flat(2)).join(' '),
  })),
  ...ibModules.map(m => ({ kind: 'Masterclass', title: 'Interview bank ' + m.num + ' · ' + m.title, href: '/masterclass/interview/' + m.id, text: [m.blurb, ...Object.values(m.round).flatMap(round => Object.values(round)), m.hi ? m.hi.t + ' ' + m.hi.b : '', ...m.sections.flatMap(x => x.rows.map(r => r[0] + ' ' + r[1] + ' ' + (r.x ? r.x.join(' ') : '') + ' ' + (r.hi ? r.hi.join(' ') : '') + ' ' + (r.hx ? r.hx.join(' ') : '')))].join(' ') })),
  ...book.flatMap(c => sections(c.md).map(s => ({ kind: 'Book', title: (c.num ? c.num + ' · ' : '') + c.title + (s.head ? ' › ' + s.head : ''), href: '/book/' + c.id + (s.head ? '#' + slug(s.head) : ''), text: s.text }))),
  ...story.flatMap(c => sections(c.md).map(s => ({ kind: 'Story', title: (c.num ? 'Chapter ' + c.num + ' · ' : '') + c.title + (s.head ? ' › ' + s.head : ''), href: '/story/' + c.id + (s.head ? '#' + slug(s.head) : ''), text: s.text }))),
  ...kit.flatMap(c => sections(c.md).map(s => ({ kind: 'Kit', title: c.title + (s.head ? ' › ' + s.head : ''), href: '/kit/' + c.id + (s.head ? '#' + slug(s.head) : ''), text: s.text }))),
  ...mcTopics.map(t => ({ kind: 'Masterclass', title: t.n + ' · ' + t.title, href: '/masterclass/frontend/' + t.id, text: [t.sum, t.hsum, ...['en', 'hi'].flatMap(l => [...(t.best && t.best[l] ? [t.best[l].say, t.best[l].tq, t.best[l].ta, ...t.best[l].pit, t.best[l].ai, t.best[l].take] : []), t[l].story, t[l].ai, t[l].ex, ...t[l].concepts.map(c => c.join(' ')), ...((t.deep && t.deep[l]) || []).map(d => [d.x, d.e, d.a].join(' ')), ...t[l].qa.map(q => q.join(' '))])].join(' ') })),
  ...patterns.map(p => ({ kind: 'Pattern', title: p.n + '. ' + p.name, href: '/patterns/' + p.n, text: [p.what, p.simple, p.story, p.prob, p.how, p.when, p.trade, p.ex].join(' ') })),
  ...glossary.map(([t, d]) => ({ kind: 'Term', title: t, href: '/glossary#' + termId(t), text: d })),
];
export function search(q) {
  const t = q.trim().toLowerCase(); if (t.length < 2) return [];
  const words = t.split(/\s+/);
  return index.map(e => {
    const T = e.title.toLowerCase(), X = e.text.toLowerCase();
    if (!words.every(w => T.includes(w) || X.includes(w))) return null;
    const score = words.reduce((s, w) => s + (T.includes(w) ? 5 : 0) + (X.split(w).length - 1), 0) + (e.kind === 'Term' && T === t ? 50 : 0);
    const i = X.indexOf(words[0]); const snip = (i > 60 ? '…' : '') + e.text.slice(Math.max(0, i - 60), i + 160) + '…';
    return { ...e, score, snip };
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 60);
}
