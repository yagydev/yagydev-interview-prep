import raw from './principalGuide.md?raw';

// Splits the guide into its top-level blocks (intro, Q01–Q18, extra practice, glossary, 7-day plan, closing).
// Headings are pushed one level down so the page keeps a single h1; fenced code is left untouched.
const shift = md => { let fence = false; return md.split('\n').map(l => { if (/^```/.test(l)) fence = !fence; return !fence && /^#{2,5} /.test(l) ? '#' + l : l; }).join('\n'); };
const kindOf = h => (/english/i.test(h) ? 'en' : /hinglish/i.test(h) ? 'hi' : 'other');

export function parseGuide() {
  const lines = raw.split('\n'); let fence = false; const chunks = []; let cur = null;
  for (const l of lines) {
    if (/^```/.test(l)) fence = !fence;
    if (!fence && /^# /.test(l)) { cur = { title: l.slice(2).trim(), body: [] }; chunks.push(cur); } else if (cur) cur.body.push(l);
  }
  const title = chunks[0].title;
  const blocks = chunks.slice(1).map(c => ({ title: c.title, body: c.body.join('\n') }));
  // the first chunk's body is the introduction (revision line, contents, technique, reference architecture)
  const intro = { title: 'Start here', body: chunks[0].body.join('\n') };
  const all = [intro, ...blocks].map((b, i) => {
    const q = /^(Q\d+)\b/.exec(b.title);
    const id = q ? q[1].toLowerCase() : i === 0 ? 'start' : b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
    // parts: text before the first "##" plus one part per "##"
    const parts = []; let part = { h: '', kind: 'other', md: [] }; let f = false;
    for (const l of b.body.split('\n')) {
      if (/^```/.test(l)) f = !f;
      if (!f && /^## /.test(l)) { parts.push(part); part = { h: l.slice(3).trim(), kind: kindOf(l), md: [l] }; } else part.md.push(l);
    }
    parts.push(part);
    return { id, q: q ? q[1] : '', title: b.title, parts: parts.map(p => ({ ...p, md: shift(p.md.join('\n')).trim() })).filter(p => p.md) };
  });
  return { title, blocks: all };
}
export const guideText = raw;
