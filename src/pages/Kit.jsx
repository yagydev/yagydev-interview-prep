import VisualIndex from './VisualIndex.jsx';
import { Breadcrumb } from '../Breadcrumb.jsx';
import Guide,{guides} from './McpGuide.jsx';
import {Lab,hasLab} from './McpTrack.jsx';
import {ClassHome,ClassPanel,Foundations,lessons} from './Masterclass.jsx';
import McpLifecycle from './McpLifecycle.jsx';
import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import KitBody, { countQs } from '../KitBody.jsx';
import AiPictures from './AiPictures.jsx';
import { ChapterDeepButton } from '../FrameworksPanel.jsx';
import { KIT_REFS } from '../data/kitRefs.js';
import { kit, kitGroups } from '../dataKit.js';
import Llm140 from './Llm140.jsx';
import { LearningPathsLink, PathwayHint } from './LearningPaths.jsx';

const LKEY = 'learned-kit';
const readL = () => { try { return JSON.parse(localStorage.getItem(LKEY) || '[]'); } catch { return []; } };
export function useLearnedKit() {
  const [l, setL] = useState(readL);
  useEffect(() => { const f = () => setL(readL()); window.addEventListener('learned-kit', f); return () => window.removeEventListener('learned-kit', f); }, []);
  const [error,setError]=useState(false);
  const save=n=>{
    setL(n);
    try {
      localStorage.setItem(LKEY,JSON.stringify(n));
      setError(false);
      window.dispatchEvent(new Event('learned-kit'));
    } catch { setError(true); }
  };
  const toggle=id=>save(l.includes(id)?l.filter(x=>x!==id):[...l,id]);
  return [l,toggle,save,error];
}
const qn = {}; const qCount = k => (qn[k.id] ??= countQs(k.md));
const PIC = { id: 'ai-in-18-pictures', title: 'AI in 18 pictures: zero to agents', summary: 'One-page visual revision: a sketch, a story and a line to say for each step from “what is AI” to multi-agent systems.' };

function Refs({ id }) {
  const r = KIT_REFS[id]; if (!r?.refs?.length) return null;
  return <aside className="refs" aria-label="Further reading"><h4>Further reading</h4><ul>{r.refs.map(x => <li key={x.url}><a href={x.url} target="_blank" rel="noreferrer">{x.title}</a> <small>{x.src}</small></li>)}</ul></aside>;
}

const GICON = { 'FDE interview (Microsoft style)': '🎯', 'Case studies and role plays': '🧩', 'Your project stories': '📖', 'Hands-on projects': '🛠', 'Question bank': '❓', 'LLM and Transformer (topic-wise)': '🧠', 'Core .NET, cloud and architecture (Q&A)': '🧱', 'Study plans': '🗓' };
const short = t => t.replace(/^Q&A:\s*/, '').replace(/^"|"$/g, '');
const OKEY = 'kit-side-open';
const readOpen = () => { try { return JSON.parse(localStorage.getItem(OKEY) || 'null'); } catch { return null; } };

function Hl({ s, t }) {
  if (!t) return s; const i = s.toLowerCase().indexOf(t); if (i < 0) return s;
  return <>{s.slice(0, i)}<mark>{s.slice(i, i + t.length)}</mark>{s.slice(i + t.length)}</>;
}

function KitSide() {
  const { id } = useParams();
  const [f, setF] = useState('');
  const [learned] = useLearnedKit();
  const [mob, setMob] = useState(false);
  useEffect(() => { setMob(false); }, [id]);
  useEffect(() => { document.body.classList.toggle('panel-open', mob); return () => document.body.classList.remove('panel-open'); }, [mob]);
  const cur = kit.find(k => k.id === id);
  const [open, setOpen] = useState(() => readOpen() || (cur ? [cur.group] : [kitGroups[0].name]));
  useEffect(() => { if (cur && !open.includes(cur.group)) setOpen(o => [...o, cur.group]); }, [id]);
  useEffect(() => { try { localStorage.setItem(OKEY, JSON.stringify(open)); } catch {} }, [open]);
  useEffect(() => { requestAnimationFrame(() => document.querySelector('.kside a.active')?.scrollIntoView({ block: 'nearest' })); }, [id]);
  const t = f.trim().toLowerCase();
  const toggle = g => setOpen(o => o.includes(g) ? o.filter(x => x !== g) : [...o, g]);
  const all = open.length === kitGroups.length;
  const groups = kitGroups.map((g, gi) => ({ ...g, icon: GICON[g.name] || '📚', list: g.items.filter(k => !t || (k.title + ' ' + (k.summary || '')).toLowerCase().includes(t)) }));
  const hits = groups.reduce((n, g) => n + g.list.length, 0);
  return (<>
    <button type="button" className="ks-mobbtn" onClick={() => setMob(true)} aria-expanded={mob}>☰ <b>Kit pages</b><span>{cur ? short(cur.title) : 'Browse all ' + kit.length}</span><em>{learned.length}/{kit.length}</em></button>
    {mob && <div className="ks-scrim" onClick={() => setMob(false)} aria-hidden="true" />}
    <aside className={'side kside' + (mob ? ' open' : '')} aria-label="Interview kit pages">
      {mob && <button type="button" className="ks-close" onClick={() => setMob(false)} aria-label="Close pages">✕</button>}
      <div className="ks-head">
        <div className="ks-prog"><b>{learned.length}<small>/{kit.length}</small></b><div><div className="progress"><span style={{ width: (100 * learned.length / kit.length) + '%' }} /></div><small>pages done</small></div></div>
        <div className="ks-search"><input type="search" placeholder="Find a page or topic…" value={f} onChange={e => setF(e.target.value)} aria-label="Find a page" />{t && <small>{hits} match{hits === 1 ? '' : 'es'}</small>}</div>
        {!t && <button type="button" className="ks-all" onClick={() => setOpen(all ? (cur ? [cur.group] : []) : kitGroups.map(g => g.name))}>{all ? 'Collapse all' : 'Expand all'}</button>}
      </div>
      <nav className="ks-body">
        <NavLink to="/kit" end className="ks-home">🏠 Kit overview</NavLink>
        <NavLink to={'/kit/' + PIC.id} className="ks-feat">🖼 <span>AI in 18 pictures</span><em>visual</em></NavLink>
        {groups.map(g => {
          if (t && !g.list.length) return null;
          const isOpen = !!t || open.includes(g.name); const done = g.items.filter(k => learned.includes(k.id)).length; const here = cur?.group === g.name;
          return (
            <section key={g.name} className={'ks-g' + (here ? ' here' : '')}>
              <button type="button" className="ks-gh" aria-expanded={isOpen} onClick={() => !t && toggle(g.name)}>
                <span className="ks-i" aria-hidden="true">{g.icon}</span><span className="ks-gn">{g.name}</span>
                <span className={'ks-gc' + (done === g.items.length ? ' full' : '')}>{done}/{g.items.length}</span><span className="ks-car" aria-hidden="true">▸</span>
              </button>
              {isOpen && <ul>{g.list.map(k => { const n = qCount(k); const d = learned.includes(k.id); return (
                <li key={k.id}><NavLink to={'/kit/' + k.id} title={k.title}>
                  <span className={'ks-dot' + (d ? ' d' : '')} aria-label={d ? 'done' : 'not done'}>{d ? '✓' : ''}</span>
                  <span className="ks-t"><Hl s={short(k.title)} t={t} /></span>
                  {n >= 8 && <span className="ks-q">{n}</span>}
                </NavLink></li>); })}</ul>}
            </section>
          );
        })}
        {t && !hits && <p className="ks-none">No page matches “{f}”. Try the <Link to={'/search?q=' + encodeURIComponent(f)}>full search</Link>.</p>}
      </nav>
    </aside>
  </>);
}
function MobilePick({ value }) {
  const nav = useNavigate();
  return <label className="mobilepick"><select value={value || ''} onChange={e => nav('/kit/' + e.target.value)} aria-label="Choose a page">
    <option value="" disabled>Choose a page…</option>
    {kit.map(k => <option key={k.id} value={k.id}>{k.title}</option>)}</select></label>;
}

export function KitIndex() {
  const [learned] = useLearnedKit(); const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const all = kitGroups.reduce((n, g) => n + g.items.length, 0); const alld = kitGroups.reduce((n, g) => n + g.items.filter(k => learned.includes(k.id)).length, 0);
  const groups = kitGroups.map(g => ({ ...g, its: g.items.filter(k => !needle || (k.title + ' ' + (k.summary || '')).toLowerCase().includes(needle)) })).filter(g => g.its.length);
  return (
    <div className="wrap two"><KitSide /><main>
      <h1 className="page">Interview kit</h1>
      <p className="lead">Interview-day material beside the book: the FDE loop and answer frameworks, banking and retail case studies and role plays, your project stories, hands-on builds you can demo, question banks, 20 core .NET, cloud and architecture Q&A sets, and a study plan. Q&A pages have a Read and a Practice mode, a filter, and progress you can tick off.</p>
      <div className="idx-bar">
        <input className="idx-filter" type="search" placeholder="Filter the kit by topic" aria-label="Filter the kit by topic" value={q} onChange={e => setQ(e.target.value)} />
        <div className="idx-prog" role="status"><span>{alld} of {all} pages marked as done</span><i style={{ width: (all ? Math.round(100 * alld / all) : 0) + '%' }} /></div>
      </div>
      {!needle && <><LearningPathsLink>Choose a canonical topic page, then follow its practice links.</LearningPathsLink>
      <Link to={'/kit/' + PIC.id} className="pic-banner"><b>🖼 {PIC.title}</b><span>{PIC.summary}</span><em>Open the visual revision sheet ⟩</em></Link></>}
      {groups.map(g => { const done = g.items.filter(k => learned.includes(k.id)).length; return <section key={g.name}>
        <h2 className="sec">{g.name} <small className="kq-c">{done}/{g.items.length} done</small></h2>
        <div className="cards kcards">{g.its.map(k => { const n = qCount(k); return <Link key={k.id} to={'/kit/' + k.id} className={learned.includes(k.id) ? 'done' : ''}>
          <b>{k.title}</b><span>{k.summary}</span>
          <em>{n >= 8 ? n + ' questions' : 'Guide'}{KIT_REFS[k.id]?.deep ? ' · deep dive' : ''}{learned.includes(k.id) ? ' · ✓ done' : ''}</em></Link>; })}</div></section>; })}
      {needle && !groups.length && <p className="lead">No kit page matches "{q}".</p>}
    </main></div>
  );
}

export function KitPage({masterclass=false}) {
  const { id } = useParams(); const [learned, toggle, save, error] = useLearnedKit();
  if (masterclass && !id) return <ClassHome learned={learned} toggle={toggle} save={save} error={error}/>;
  if (id === PIC.id) return (
    <div className="wrap two"><KitSide /><main>
      <Breadcrumb><Link to="/kit">Interview kit</Link> › Visual revision</Breadcrumb>
      <h1 className="page">{PIC.title}</h1>
      <AiPictures />
    </main></div>
  );
  const i = kit.findIndex(k => k.id === id); const k = kit[i];
  if (!k) return <div className="wrap"><h1 className="page">Page not found</h1><Link to="/kit">Interview kit</Link></div>;
  const pos=lessons.findIndex(x=>x.id===id);
  const inClass=pos>=0;
  const prev=inClass?lessons[pos-1]:kit[i-1],next=inClass?lessons[pos+1]:kit[i+1];
  const base=inClass?'/masterclass/':'/kit/';
  const guide=id.startsWith('mcp-')?guides[id.slice(4,6)]:null;
  const extraWords=guide?.notes.filter(n=>n.kind==='#').reduce((sum,n)=>sum+n.body[0].split(/\s+/).length,0)??0;
  const mins=Math.max(1, Math.round((k.md.split(/\s+/).length+extraWords)/200));
  const n=qCount(k), isL=learned.includes(id);
  const deep = KIT_REFS[k.id]?.deep;
  return (
    <div className={inClass?'mc-layout':'wrap two'}>{inClass?<ClassPanel id={id} learned={learned}/>:<KitSide />}<main key={id}>
      <Breadcrumb>{inClass?<Link to="/masterclass">Masterclass</Link>:<Link to="/kit">Interview kit</Link>} › {k.group}</Breadcrumb>
      <h1 className="page">{k.title}</h1>
      <div className="meta">{n >= 8 ? n + ' questions · ' : ''}{mins} min read
        <button type="button" className={'learn' + (isL ? ' on' : '')} aria-pressed={isL} onClick={() => toggle(k.id)}>{isL ? '✓ Done' : 'Mark as done'}</button></div>
      {k.summary && <p className="oneline" style={{ marginTop: 12 }}>{k.summary}</p>}
      {guide&&<p className="guide-jump"><a href="#flows">Explore {guide.flows.length} sequence diagrams ↓</a><a href="#decisions">Decision flowchart ↓</a><a href="#deep-notes">Detailed notes ↓</a></p>}
      {k.id==='mcp-01-foundations' &&<Foundations/>}
      {k.id==='mcp-02-lifecycle'&&<McpLifecycle/>}
      {['10-project-bugflow-mcp','13-qb-agents-and-mcp'].includes(k.id)&&<p><Link to="/masterclass">MCP Masterclass</Link> · <Link to="/masterclass/mcp-01-foundations">01 Foundations</Link> · <Link to="/masterclass/mcp-02-lifecycle">02 Lifecycle and Capability Negotiation</Link></p>}
      {k.group === 'Visual guides' && <VisualIndex md={k.md} />}
      <PathwayHint href={'/kit/' + k.id} />
      {['52-ai-architect-complete-preparation','54-ai-architect-study-guide'].includes(k.id) && <p><Link to="/ai-architect">Open the interactive AI Architect course →</Link></p>}
      <div className="kit-top">{deep && <ChapterDeepButton id={deep} />}<Refs id={k.id} /></div>
      {(/^(mcp-01-|mcp-02-)/.test(id))&&<Guide id={id}/>}
      {hasLab(id)?<Lab lesson={k}/>:k.id === '17-llm-transformer-140-answers' ? <Llm140 k={k} /> : <KitBody k={k} />}
      {k.group==='MCP Masterclass'&&<label className="mc-check"><input type="checkbox" checked={isL} onChange={()=>toggle(id)}/>{isL?'Completed · '+id.slice(0,6).toUpperCase().replace('-','.'):'Mark this module complete'}</label>}
      {error&&<p role="alert">Browser storage unavailable. Changes only last on this page.</p>}
      <nav className="pager">
        {prev ? <Link to={base + prev.id}><small>Previous</small>{prev.title}</Link> : <span />}
        {next ? <Link to={base + next.id}><small>Next</small>{next.title}</Link> : <span />}
      </nav>
    </main></div>
  );
}
