import architectRounds from './data/architectRounds.json';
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
