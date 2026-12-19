import { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Markdown from './Markdown.jsx';
import ChapterBody from './ChapterBody.jsx';
import { slug } from './dataCore.js';

const Inline = ({ md }) => <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ p: ({ children }) => <>{children}</> }}>{md}</ReactMarkdown>;

// "**Q. What is X?**", "**What is X?**", "**1. Tell me about yourself.**", answer on the same or following lines
const QRE = /^\*\*(?:Q\d*\.\s*)?([^*\n]{3,300}?)\*\*[ \t]*\n?([\s\S]*)$/;
const isQ = b => { const m = b.match(QRE); if (!m) return null; const q = m[1].trim(); return (/\?$/.test(q) || /^\d+\.\s/.test(q) || /^(Q\d*\.)/.test(b.slice(2))) ? [q.replace(/^\d+\.\s*/, ''), m[2].trim()] : null; };

export function parseKit(md) {
  const raw = md.split(/\n{2,}/); const blocks = [];
  for (const b of raw) { const p = blocks[blocks.length - 1]; if (p && (p.match(/```/g) || []).length % 2) blocks[blocks.length - 1] = p + '\n\n' + b; else blocks.push(b); }
  const secs = [{ head: '', intro: [], qs: [] }]; let cur = null;
  for (const b of blocks) {
    const h = b.match(/^### (.+)$/);
    if (h) { secs.push({ head: h[1].trim(), intro: [], qs: [] }); cur = null; continue; }
    const s = secs[secs.length - 1]; const q = isQ(b);
    if (q) { cur = { q: q[0], a: q[1] ? [q[1]] : [] }; s.qs.push(cur); continue; }
    if (cur) cur.a.push(b); else s.intro.push(b);
  }
  return secs;
}
export const countQs = md => parseKit(md).reduce((n, s) => n + s.qs.length, 0);

const KEY = 'kit-known';
const readKnown = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };

function QCard({ id, q, a, open, known, onKnown, n }) {
  return (
    <details className={'kq' + (known ? ' known' : '')} open={open || undefined} key={id + String(open)}>
      <summary><span className="kq-n">{n}</span><span className="kq-q"><Inline md={q} /></span></summary>
      <div className="kq-a"><Markdown md={a.join('\n\n') || '_No answer written yet._'} />
        <button type="button" className={'kq-k' + (known ? ' on' : '')} onClick={onKnown} aria-pressed={known}>{known ? '✓ I know this' : 'Mark as known'}</button>
      </div>
    </details>
  );
}

export default function KitBody({ k }) {
  const secs = useMemo(() => parseKit(k.md), [k.md]);
  const total = secs.reduce((n, s) => n + s.qs.length, 0);
  const [mode, setMode] = useState('read');
  const [f, setF] = useState('');
  const [known, setKnown] = useState(readKnown);
  if (total < 8) return <ChapterBody md={k.md} />;

  const mine = known[k.id] || [];
  const toggle = qid => {
    const list = mine.includes(qid) ? mine.filter(x => x !== qid) : [...mine, qid];
    const next = { ...known, [k.id]: list }; setKnown(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };
  const t = f.trim().toLowerCase();
  let n = 0;
  return (
    <div className="kitq">
      <div className="kq-bar">
        <input type="search" placeholder={'Filter ' + total + ' questions'} value={f} onChange={e => setF(e.target.value)} aria-label="Filter questions" />
        <div className="seg" role="group" aria-label="Mode">
          <button type="button" className={mode === 'read' ? 'on' : ''} onClick={() => setMode('read')}>Read</button>
          <button type="button" className={mode === 'practice' ? 'on' : ''} onClick={() => setMode('practice')}>Practice</button>
        </div>
        <div className="kq-prog" title="Questions you marked as known"><i style={{ width: (100 * mine.length / total) + '%' }} /><span>{mine.length} / {total} known</span></div>
      </div>
      {mode === 'practice' && <p className="rp-note">Practice mode hides every answer. Say yours out loud, open the card, then mark it known.</p>}
      {secs.map((s, si) => {
        const qs = s.qs.map((x, qi) => ({ ...x, qid: si + '.' + qi })).filter(x => !t || (x.q + ' ' + x.a.join(' ')).toLowerCase().includes(t));
        if (t && !qs.length) return null;
        const done = s.qs.filter((_, qi) => mine.includes(si + '.' + qi)).length;
        return (
          <section key={si} className="kq-sec" id={s.head ? slug(s.head) : undefined}>
            {s.head && <div className="csec-h"><h3>{s.head}</h3>{s.qs.length > 0 && <small className="kq-c">{done}/{s.qs.length} known</small>}</div>}
            {!t && s.intro.length > 0 && <ChapterBody md={s.intro.join('\n\n')} />}
            {qs.map(x => { n++; return <QCard key={x.qid} id={x.qid} n={n} q={x.q} a={x.a} open={mode === 'read'} known={mine.includes(x.qid)} onKnown={() => toggle(x.qid)} />; })}
          </section>
        );
      })}
    </div>
  );
}
