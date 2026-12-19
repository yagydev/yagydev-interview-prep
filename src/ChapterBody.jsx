import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Markdown from './Markdown.jsx';
import { slug } from './dataCore.js';
import { BOOK_LONG } from './data/bookLong.js';

/* Turns a chapter's markdown into scannable pieces:
   "**Label:** a → b → c"  -> a numbered flow
   "**Label:** x (..); y (..); z" -> a card with a bullet list
   interview question + quote -> a practice card that hides the answer */

const Inline = ({ md }) => <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ p: ({ children }) => <>{children}</> }}>{md}</ReactMarkdown>;

// split at sep only outside (), [] and `code`
function splitTop(s, sep) {
  const out = []; let depth = 0, code = false, cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '`') code = !code;
    if (!code) { if ('(['.includes(ch)) depth++; else if (')]'.includes(ch)) depth = Math.max(0, depth - 1); }
    if (!code && depth === 0 && s.startsWith(sep, i)) { out.push(cur); cur = ''; i += sep.length - 1; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map(x => x.trim()).filter(Boolean);
}

function Item({ text }) {
  const m = text.match(/^([^()`*]{1,42}?) \((.+)\)\.?$/s);
  if (m) return <li><b>{m[1]}</b><span className="desc"><Inline md={m[2]} /></span></li>;
  return <li><Inline md={text.replace(/\.$/, '')} /></li>;
}

function Body({ text }) {
  if (!text) return null;
  const steps = splitTop(text, ' → ');
  if (steps.length >= 3) {
    return <ol className="flow">{steps.map((s, i) => <li key={i}><Inline md={s.replace(/\.$/, '')} /></li>)}</ol>;
  }
  let items = splitTop(text, '; ');
  if (items.length >= 3 && !items.slice(0, -1).some(x => /\. [A-Z]/.test(x))) {
    let note = '';
    const last = items[items.length - 1];
    const k = last.search(/\. [A-Z]/);
    if (k > 0) { items[items.length - 1] = last.slice(0, k); note = last.slice(k + 2); }
    return <><ul className="items">{items.map((s, i) => <Item key={i} text={s} />)}</ul>{note && <p className="note"><Inline md={note} /></p>}</>;
  }
  return <p><Inline md={text} /></p>;
}

const isWide = ({ body, extra }) => !!extra || body.length > 320 || splitTop(body, ' → ').length >= 3;
function Card({ label, body, extra, wide }) {
  return (
    <div className={'ccard' + (wide ? ' wide' : '')}>
      <h4><Inline md={label.replace(/^(\d+)\. /, '$1\\. ')} /></h4>
      <Body text={body} />
      {extra && <Markdown md={extra} />}
    </div>
  );
}

function Timer() {
  const [t, setT] = useState(0); const [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const h = setInterval(() => setT(x => { if (x <= 1) { setRun(false); return 0; } return x - 1; }), 1000); return () => clearInterval(h); }, [run]);
  return <button type="button" className={'sp-timer' + (run ? ' on' : '')} onClick={e => { e.preventDefault(); if (run) { setRun(false); setT(0); } else { setT(75); setRun(true); } }}>{run ? `⏱ ${t}s · stop` : '🎙 Practise: 75 s'}</button>;
}

function QA({ q, a, open }) {
  const long = BOOK_LONG[q]; const [tab, setTab] = useState(long ? 'long' : 'short');
  const words = long ? long.split(/\s+/).length : 0;
  return (
    <details className="qa" open={open || undefined} key={String(open)}>
      <summary><span className="qmark">Q</span><span><Inline md={q} /></span><em>Try it, then tap to see the answer</em></summary>
      <div className="qa-body">
        {long && <div className="qa-bar"><div className="seg" role="group" aria-label="Answer length"><button type="button" className={tab === 'long' ? 'on' : ''} onClick={() => setTab('long')}>Full answer (1 min+)</button><button type="button" className={tab === 'short' ? 'on' : ''} onClick={() => setTab('short')}>Short version</button></div><Timer /></div>}
        {tab === 'long' && long ? <><blockquote className="qa-long">“{long}”</blockquote><p className="sp-wc">{words} words · about {Math.round(words / 2.6)} seconds spoken at a calm pace</p></> : <Markdown md={a} />}
      </div>
    </details>
  );
}

const LEAD = /^\*\*(.+?[:.?])\*\*\s*([\s\S]*)$/;

function parse(md) {
  // blocks, keeping fenced code whole
  const raw = md.split(/\n{2,}/); const blocks = [];
  for (const b of raw) {
    const prev = blocks[blocks.length - 1];
    if (prev && (prev.match(/```/g) || []).length % 2) blocks[blocks.length - 1] = prev + '\n\n' + b; else blocks.push(b);
  }
  const sections = [{ head: '', items: [] }];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]; const sec = sections[sections.length - 1];
    const h = b.match(/^### (.+)$/);
    if (h) { sections.push({ head: h[1].trim(), items: [] }); continue; }
    const q = b.match(/^\*\*(“[^*]+”)\*\*$/);
    if (q && blocks[i + 1]?.startsWith('>')) { sec.items.push({ t: 'qa', q: q[1], a: blocks[++i] }); continue; }
    const m = !b.includes('\n') || /^\*\*[^\n]+\n?$/.test(b) ? b.match(LEAD) : null;
    if (m && !m[1].startsWith('“')) {
      let body = m[2].trim(), extra = '';
      const nx = blocks[i + 1];
      if ((!body || body.endsWith(':')) && nx && /^(\||- |\* |\d+\. |>)/.test(nx)) { extra = nx; i++; }
      sec.items.push({ t: 'card', label: m[1].replace(/:$/, ''), body, extra });
      continue;
    }
    const last = sec.items[sec.items.length - 1];
    if (last?.t === 'md') last.md += '\n\n' + b; else sec.items.push({ t: 'md', md: b });
  }
  return sections;
}

const kind = h => /watch out|trap|fail/i.test(h) ? 'trap' : /real example/i.test(h) ? 'ex' : /interview|say it/i.test(h) ? 'iv' : /architect/i.test(h) ? 'arch' : '';

// keep reading order; a half-width card left alone on its row becomes full width
function layout(cards) {
  const out = cards.map(c => ({ ...c, wide: isWide(c) })); let col = 0;
  out.forEach((c, i) => {
    if (c.wide) { col = 0; return; }
    if (col === 0 && (i === out.length - 1 || out[i + 1].wide)) { c.wide = true; return; }
    col = col ? 0 : 1;
  });
  return out;
}

function Section({ s, idPrefix = '' }) {
  const [all, setAll] = useState(false);
  const qas = s.items.filter(x => x.t === 'qa').length;
  // group consecutive cards into a grid
  const groups = [];
  for (const it of s.items) {
    const g = groups[groups.length - 1];
    if (it.t === 'card' && g?.t === 'grid') g.cards.push(it);
    else groups.push(it.t === 'card' ? { t: 'grid', cards: [it] } : it);
  }
  const k = kind(s.head);
  return (
    <section className={'csec ' + k} id={s.head ? `${idPrefix}${slug(s.head)}` : undefined}>
      {s.head && <div className="csec-h"><h3>{s.head}</h3>{qas > 0 && <button type="button" className="ghost" onClick={() => setAll(v => !v)}>{all ? 'Hide answers' : 'Show all answers'}</button>}</div>}
      {groups.map((g, i) =>
        g.t === 'grid' ? <div className="cgrid" key={i}>{layout(g.cards).map((c, j) => <Card key={j} {...c} />)}</div>
        : g.t === 'qa' ? <QA key={i} q={g.q} a={g.a} open={all} />
        : <Markdown key={i} md={g.md} />)}
    </section>
  );
}

export const heads = md => [...md.matchAll(/^### (.+)$/gm)].map(m => m[1].trim());

export default function ChapterBody({ md, idPrefix = '' }) {
  const sections = parse(md);
  return <div className="cbody">{sections.map((s, i) => (s.head || s.items.length) ? <Section key={i} s={s} idPrefix={idPrefix} /> : null)}</div>;
}
