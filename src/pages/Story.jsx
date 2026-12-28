import { Breadcrumb } from '../Breadcrumb.jsx';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import Markdown from '../Markdown.jsx';
import { story } from '../dataCore.js';
import { tabForHash } from '../data/storyTabs.js';
import { ACTS, STORY_ARCH } from '../data/storyArch.js';
import { LearningPathsLink, PathwayHint } from './LearningPaths.jsx';

const KEY = 'story-read';
const readSet = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
function useRead() {
  const [r, setR] = useState(readSet);
  useEffect(() => { const f = () => setR(readSet()); window.addEventListener('story-read', f); return () => window.removeEventListener('story-read', f); }, []);
  const toggle = id => { const n = r.includes(id) ? r.filter(x => x !== id) : [...r, id]; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} setR(n); window.dispatchEvent(new Event('story-read')); };
  return [r, toggle];
}
const actOf = num => ACTS.find(a => a.ids.includes(num));
const mins = md => Math.max(2, Math.round(md.split(/\s+/).length / 200));

// split chapter markdown into its ### sections
function sections(md) {
  const out = {}; const extra = [];
  ('\n' + md).split(/\n### /).slice(1).forEach(p => {
    const i = p.indexOf('\n'); const h = p.slice(0, i).trim(); const body = p.slice(i + 1).trim();
    if (/^the story/i.test(h)) out.story = body;
    else if (/^crisis/i.test(h)) out.table = body;
    else if (/playbook/i.test(h)) { out.table = body; out.labels = ['Phase', 'What you do', 'Artefact']; out.tabLabel = '⚡ FDE playbook'; }
    else if (/^recall hooks/i.test(h)) out.hooks = body;
    else if (/^say it/i.test(h)) out.say = body;
    else extra.push({ h, body });
  });
  return { ...out, extra };
}
const rows = t => (t || '').split('\n').filter(l => l.startsWith('|')).slice(2).map(l => l.split('|').slice(1, -1).map(x => x.trim()));
const hooks = t => (t || '').split('\n').filter(l => l.startsWith('- ')).map(l => { const m = l.match(/^- \*\*(.+?)\*\*\s*=\s*(.+)$/); return m ? { k: m[1], v: m[2] } : { k: l.slice(2).replace(/\*\*/g, ''), v: '' }; });
const quotes = t => (t || '').split(/\n\n+/).filter(b => b.startsWith('>')).map(b => b.replace(/^>\s?/gm, '').trim());

function Side({ read }) {
  return (
    <aside className="side st-side"><h4>The KisaanMela story</h4>
      {story.map(c => { const a = STORY_ARCH[c.num];
        return <NavLink key={c.id} to={'/story/' + c.id}>{c.num ? <span>{c.num}</span> : <span>📖</span>}{a && <i aria-hidden="true">{a.icon}</i>}{c.title}{read.includes(c.id) && <em aria-label="read">✓</em>}</NavLink>; })}
    </aside>
  );
}

export function StoryIndex() {
  const [read] = useRead();
  const chapters = story.filter(c => c.num); const guides = story.filter(c => !c.num);
  const done = chapters.filter(c => read.includes(c.id)).length;
  const next = chapters.find(c => !read.includes(c.id));
  return (
    <div className="wrap two"><Side read={read} /><main className="st">
      <header className="st-hero">
        <div>
          <h1 className="page">The KisaanMela story</h1>
          <p className="lead">One product, every interview topic. A farmer marketplace grows from one server to a national AI platform, and each concept appears only when a real problem forces it: <b className="c1">crisis</b> → <b className="c2">fix</b> → <b className="c3">cost</b>, and the cost becomes the next crisis.</p>
        </div>
        <div className="st-prog"><div className="pst-ring" style={{ '--p': done / chapters.length }}><b>{done}</b><small>/ {chapters.length}</small></div>
          <div><b>chapters read</b>{next && <Link className="ghost" to={'/story/' + next.id}>{done ? 'Continue' : 'Start'}: {next.num}. {next.title} →</Link>}</div></div>
      </header>

      <LearningPathsLink>Use the story alongside a canonical topic page and interview practice.</LearningPathsLink>

      <div className="st-guides">{guides.map(c => <Link key={c.id} to={'/story/' + c.id}><span aria-hidden="true">{/interview/i.test(c.title) ? '🎤' : /recall/i.test(c.title) ? '🧠' : '🧭'}</span><b>{c.title}</b><small>{mins(c.md)} min</small></Link>)}</div>

      {ACTS.map(a => (
        <section key={a.name} className="st-act" style={{ '--ac': a.color }}>
          <h2>{a.name}</h2>
          <ol className="st-road">{a.ids.map(n => { const c = chapters.find(x => x.num === n); const s = STORY_ARCH[n]; if (!c) return null; const isR = read.includes(c.id);
            return (
              <li key={n} className={isR ? 'done' : ''}>
                <Link to={'/story/' + c.id}>
                  <span className="st-dot">{isR ? '✓' : n}</span>
                  <div className="st-stop">
                    <div className="st-top"><span className="st-ic" aria-hidden="true">{s.icon}</span><b>{c.title}</b><small>{s.scale}</small></div>
                    <p><span className="c1">Crisis:</span> {s.crisis}</p>
                    <p className="st-room">🏛️ {s.room} · {mins(c.md)} min read</p>
                  </div>
                </Link>
              </li>);
          })}</ol>
        </section>
      ))}
    </main></div>
  );
}

function Chain({ t, labels = ['Crisis', 'Fix', 'Cost / next problem'] }) {
  const [quiz, setQuiz] = useState(false); const [shown, setShown] = useState([]);
  const list = rows(t); if (!list.length) return null;
  return (
    <>
      <div className="st-tools"><p>{labels[0] === 'Crisis' ? 'Each fix has a cost; the cost is the next crisis.' : 'How the engagement ran, phase by phase.'}</p>
        <button type="button" className={'ghost' + (quiz ? ' on' : '')} aria-pressed={quiz} onClick={() => { setQuiz(q => !q); setShown([]); }}>{quiz ? '✓ Quiz mode: tap a card to reveal' : '🧩 Quiz me: hide the fixes'}</button></div>
      <ol className="st-chain">{list.map((r, i) => { const hide = quiz && !shown.includes(i);
        return (
          <li key={i} onClick={() => quiz && setShown(s => [...s, i])} className={hide ? 'hid' : ''}>
            <div className="k1"><small>{labels[0]}</small><Markdown md={r[0]} /></div>
            <div className="k2"><small>{labels[1]}</small>{hide ? <p className="q">What would you do? Tap to reveal</p> : <Markdown md={r[1]} />}</div>
            <div className="k3"><small>{labels[2]}</small>{hide ? <p className="q">…</p> : <Markdown md={r[2] || ''} />}</div>
          </li>);
      })}</ol>
    </>
  );
}

function Hooks({ t }) {
  const list = hooks(t); const [flip, setFlip] = useState([]);
  if (!list.length) return null;
  return <div className="st-hooks">{list.map((h, i) => (
    <button key={i} type="button" className={'st-hook' + (flip.includes(i) ? ' on' : '')} onClick={() => setFlip(f => f.includes(i) ? f.filter(x => x !== i) : [...f, i])}>
      <span className="f">{h.k.replace(/[“”"]/g, '')}</span>
      {h.v && <span className="b">{flip.includes(i) ? h.v : 'Tap to recall what it means'}</span>}
    </button>))}</div>;
}

function Say({ t }) {
  const qs = quotes(t); const [hide, setHide] = useState(false); const [sec, setSec] = useState(0); const [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const h = setInterval(() => setSec(s => { if (s <= 1) { setRun(false); setHide(false); return 0; } return s - 1; }), 1000); return () => clearInterval(h); }, [run]);
  if (!qs.length) return <Markdown md={t || ''} />;
  return (
    <>
      <div className="st-tools"><p>Say it aloud in under a minute, then compare.</p>
        <button type="button" className={'sp-timer' + (run ? ' on' : '')} onClick={() => { if (run) { setRun(false); setSec(0); setHide(false); } else { setHide(true); setSec(60); setRun(true); } }}>{run ? `⏱ ${sec}s · stop` : '🎙 Practise: hide and start 60 s'}</button></div>
      {qs.map((q, i) => <blockquote key={i} className={'st-say' + (hide ? ' blur' : '')}><Markdown md={q} /></blockquote>)}
    </>
  );
}

const TABS = [['story', '📖 Story'], ['chain', '⚡ Crisis → fix → cost'], ['arch', '🏛️ Architect’s view'], ['hooks', '🧠 Recall hooks'], ['say', '🎤 Say it']];

export function StoryChapter() {
  const { id } = useParams(); const [read, toggle] = useRead();
  const i = story.findIndex(c => c.id === id); const c = story[i];
  const { hash } = useLocation();
  const [tab, setTab] = useState('story');
  useEffect(() => {
    const t = c ? tabForHash(hash, c.md) : 'story';
    setTab(t);
    if (t === 'story') window.scrollTo(0, 0);
    else setTimeout(() => document.querySelector('.st-tabs')?.scrollIntoView({ block: 'start' }), 80);
  }, [id, hash]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!c) return <div className="wrap"><h1 className="page">Chapter not found</h1><Link to="/story">All chapters</Link></div>;
  const prev = story[i - 1], next = story[i + 1];
  const s = STORY_ARCH[c.num]; const act = actOf(c.num); const sec = sections(c.md); const isR = read.includes(c.id);
  const go = t => { setTab(t); document.querySelector('.st-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  return (
    <div className="wrap two"><Side read={read} /><main className="st" style={{ '--ac': act?.color || 'var(--y)' }}>
      <Breadcrumb><Link to="/story">KisaanMela story</Link> › {c.num ? 'Chapter ' + c.num : c.title}</Breadcrumb>
      <header className="st-head">
        <div>
          {act && <p className="st-act-l">{act.name}</p>}
          <h1 className="page">{c.num && <span className="st-n">{c.num}</span>}{c.title}</h1>
          <p className="st-meta">{s && <><span>{s.icon} {s.room}</span><span>📈 {s.scale}</span></>}<span>⏱ {mins(c.md)} min</span></p>
        </div>
        <button type="button" className={'learn' + (isR ? ' on' : '')} aria-pressed={isR} onClick={() => toggle(c.id)}>{isR ? '✓ Read' : 'Mark as read'}</button>
      </header>
      <PathwayHint href={'/story/' + c.id} />

      {s ? <>
        <section className="st-brief">
          <div className="b1"><small>The crisis</small><p>{s.crisis}</p></div>
          <div className="b2"><small>The architect’s move</small><p>{s.takeaway}</p></div>
        </section>

        <div className="st-tabs" role="tablist">{TABS.map(([k, l]) => [k, k === 'chain' && sec.tabLabel ? sec.tabLabel : l]).map(([k, l]) => <button key={k} role="tab" type="button" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>

        <div className="st-panel">
          {tab === 'story' && <>
            <Markdown md={sec.story || ''} />
            {sec.extra.map(x => <div key={x.h} className="st-extra"><h3>{x.h}</h3><Markdown md={x.body} /></div>)}
          </>}
          {tab === 'chain' && <Chain t={sec.table} labels={sec.labels} />}
          {tab === 'arch' && <div className="st-arch">
            <h3>Constraints that shaped the design</h3>
            <ul className="st-nfr">{s.nfr.map(x => <li key={x}>{x}</li>)}</ul>
            <h3>Key decisions</h3>
            <div className="st-adr">{s.decisions.map((d, k) => (
              <article key={k}><b><span>ADR {k + 1}</span>{d.d}</b>
                <dl><dt>Instead of</dt><dd>{d.alt}</dd><dt>Because</dt><dd>{d.why}</dd><dt>Revisit when</dt><dd>{d.revisit}</dd></dl></article>))}</div>
            <h3>How you prove it works</h3>
            <ul className="st-met">{s.metrics.map(x => <li key={x}>📊 {x}</li>)}</ul>
            <h3>Follow-up questions to expect</h3>
            {s.followups.map(f => <details key={f.q} className="chk-q"><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>}
          {tab === 'hooks' && <Hooks t={sec.hooks} />}
          {tab === 'say' && <Say t={sec.say} />}
        </div>

        <div className="st-step">{TABS.findIndex(x => x[0] === tab) < TABS.length - 1
          ? <button type="button" className="ghost" onClick={() => go(TABS[TABS.findIndex(x => x[0] === tab) + 1][0])}>Next: {TABS[TABS.findIndex(x => x[0] === tab) + 1][1]} →</button>
          : !isR && <button type="button" className="learn" onClick={() => toggle(c.id)}>Mark chapter as read ✓</button>}</div>
      </> : <Markdown md={c.md} />}

      <nav className="pager st-pager">
        {prev ? <Link to={'/story/' + prev.id}><small>← Previous</small>{prev.num ? prev.num + '. ' : ''}{prev.title}</Link> : <span />}
        {next ? <Link to={'/story/' + next.id}><small>Next →</small>{next.num ? next.num + '. ' : ''}{next.title}{STORY_ARCH[next.num] && <em>Next crisis: {STORY_ARCH[next.num].crisis}</em>}</Link> : <span />}
      </nav>
    </main></div>
  );
}
