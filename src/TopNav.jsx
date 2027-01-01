import DisplayControls from './Display.jsx';
import { DefaultTrail } from './Breadcrumb.jsx';
import { useLang } from './useLang.js';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

// One source of truth for the site structure. Every page of the app is reachable from here.
export const LABS = [
    ['/lab/inference', 'LLM inference lab', 'P01.03: interactive tokens, attention, sampling, KV cache, batching, cost and capacity'],
    ['/lab/gateway', 'Multi-LLM gateway lab', 'AI01 interactive: routing, fallback, budgets, caching, scale and security'],
    ['/lab/rag', 'Enterprise RAG lab', 'AI02 interactive (Hinglish + English): ingestion, chunking, hybrid search, permissions, scale and evaluation'],
    ['/lab/hallucination', 'Hallucination-resistant assistant lab', 'AI03 interactive (Hinglish + English): evidence gate, claim verification, abstention, streaming and evaluation'],
    ['/lab/mcp', 'MCP security lab', 'MCP.10 interactive: authorisation layers, OAuth, threats, payment timeout, scale and audit'],
    ['/lab/payments', 'Resilient banking payments lab', 'PAY · Ledger recovery, idempotency, outbox, failover and capacity'],
    ['/lab/transactions', 'Distributed transactions lab', 'SD53 interactive (Hinglish + English): Saga, idempotency, outbox, circuit breaker and reconciliation, told as a story'],
    ['/lab/mcp-platform', 'Enterprise MCP platform lab', 'AI04 interactive (Hinglish + English): gateway, registry, discovery, approval, idempotency and capacity for a banking copilot'],
    ['/lab/multi-agent', 'Multi-agent orchestration lab', 'AI05 interactive (Hinglish + English): supervisor, DAG, checkpoints, budgets, approval and cost for a banking copilot'],
    ['/lab/a2a', 'Agent-to-agent delegation lab', 'AI06 interactive (Hinglish + English): Agent Cards, task lifecycle, parallel investigations and token budgets'],
    ['/lab/tool-selection', 'Tool selection and evaluation lab', 'AI07 · Tool discovery, ranking, secure execution, evaluation and cost'],
    ['/lab/memory', 'Conversation memory and context lab', 'AI08 · Memory lifecycle, context budgets, retrieval, recovery and cost'],
    ['/lab/approvals', 'Human-in-the-loop and AI approval workflows lab', 'AI09 · Maker-checker, approval policy, durable workflows, recovery and review capacity'],
    ['/lab/guardrails', 'Enterprise AI guardrails and safety platform lab', 'AI10 · Policy enforcement, safe streaming, detection quality and cost'],
    ['/lab/observability', 'AI observability and LLMOps lab', 'AI11 · Traces, metrics, usage ledger, evaluation, release gates and failure design'],
    ['/lab/bedrock', 'Amazon Bedrock masterclass lab', 'AB01–AB30 · Foundation models, RAG, guardrails, agents, AgentCore, FinOps, security and the full banking copilot design'],
    ['/lab/python', 'Python AI orchestration lab', 'Chapter 43 · PY01–PY25 · Hinglish and English stories, Mermaid flows and interactive simulations'],
    ['/lab/frontend', 'Frontend and AI lab', 'Frontend masterclass interactive (Hinglish + English): 24 topics from JavaScript internals to agentic AI interfaces, each with a story, flow and simulator'],
];

export const MENU = [
  { id: 'learn', label: 'Learn', items: [
    ['/ai-architect', 'AI Architect course', '17 interactive lessons with diagrams and interview answers'],
    ['/book', 'The Poster Book', '43 chapters: 42 poster chapters plus Python AI orchestration'],
    ['/posters', 'Posters', 'All 42 one-page cheat sheets'],
    ['/masterclass/frontend', 'Frontend and AI masterclass', '24 topics from JavaScript internals to agentic AI frontends, in English and Hinglish'],
    ['/masterclass', 'MCP Masterclass', 'MCP foundations, lifecycle and capability negotiation, and distributed transactions'],
    ['/paths', 'Learning paths', 'Recommended routes from a concept to practice'],
    ['/paths/role-map', 'Role map', '15 technical areas of an AI Solution Architect role, with where to learn, practise and answer each skill'],
    ['/glossary', 'Glossary', 'Every technical term in plain words'],
  ] },
  { id: 'design', label: 'Design', sections: [
    ['Build and break', 'Hands-on', ['/lab', '/agent-flows', '/simulator']],
    ['Enterprise AI Platform', 'Start here, then read the versions', ['/problem', '/problem/overview', '/problem/evolution']],
    ['Go deeper by version', 'One page per layer', ['/problem/control-plane', '/problem/cell-execution', '/problem/gateway-routing', '/problem/federated-rag', '/problem/knowledge-ingestion']],
    ['Think like an architect', 'Method and study plan', ['/problem/mindset', '/problem/roadmap', '/problem/guides', '/problem/notes']],
    ['Patterns and stories', 'The same ideas, told differently', ['/patterns', '/trail', '/story']],
  ], items: [
    ['/agent-flows', 'Animated agent flows', 'Trace a banking workflow, agent delegation, MCP calls and a data pipeline'],
    ['/simulator', 'Architecture simulator', 'Trace enterprise AI and distributed systems, inject failures and practice timed interviews'],
    ['/lab', 'Interactive labs', '18 design problems with simulators and failure cases'],
    ['/problem', 'Enterprise AI Platform: the problem and the top topics', 'Start here: the most-asked topics, six versions and where to read each'],
    ['/problem/overview', 'Enterprise AI Platform V3', 'Banking Copilot architecture design'],
    ['/problem/evolution', 'V3 to V5.06 in one view', 'What changed in each version and why, architecture map and the most-asked topics'],
    ['/problem/roadmap', 'Study roadmap', 'Twelve weeks and 128 modules to principal AI solution architect: assignments, deliverables, capstones and mock interviews'],
    ['/problem/mindset', 'Architecture mindset', 'Fifteen architect thinking habits, twelve pillars with evidence, a five-department case and decision tools'],
    ['/problem/guides', 'Decision guides', 'Decision guides on regulation, vendors, AI tool approval, models, operating model, technical strategy, evaluation, security testing, drift, ROI, data, prompts, responsible AI, templates and cloud mapping'],
    ['/problem/notes', 'Architecture notes', 'Cheat sheet, patterns, failure playbook, interview answers and master notes on security, resiliency and GenAI'],
    ['/problem/knowledge-ingestion', 'V5.06 Knowledge ingestion and document lifecycle', 'Source connectors, OCR, versioning, indexing and revocation'],
    ['/problem/federated-rag', 'V5.05 Enterprise federated RAG', 'Knowledge bases, ingestion, hybrid retrieval and evaluation'],
    ['/problem/gateway-routing', 'V5.04 API gateway, BFF and intelligent routing', 'Admission control, routing, streaming and capacity'],
    ['/problem/cell-execution', 'V5.03 Enterprise cell-based execution', 'Isolation, routing, capacity and disaster recovery'],
    ['/problem/control-plane', 'V5.02 Centralized AI control plane', 'Registries, policy, signed config, quota leases and failure modes'],
    ['/patterns', 'Design patterns', '47 architecture patterns plus the object-oriented patterns'],
    ['/trail', 'Story trail', 'All 47 patterns as one connected journey'],
    ['/story', 'The KisaanMela story', 'Every topic told as one product growing up'],
  ] },
  { id: 'practise', label: 'Practise', items: [
    ['/masterclass/interview', 'Interview question bank', '247 real questions with architect answers, stories and use cases'],
    ['/masterclass/interview/principal-guide', 'Principal Engineer guide', '18 questions with English answers and Hinglish deep dives, code and a 7-day plan'],
    ['/kit/visual-1-inference', 'LLM inference speed', 'Five optimizations for memory, throughput and latency'],
    ['/kit/visual-2-frameworks', 'AI agent frameworks', 'Compare twelve frameworks on one support case'],
    ['/kit/visual-3-caching', 'LLM caching', 'KV, prefix, managed prompt and semantic response caches'],
    ['/kit', 'Interview kit', 'FDE loop, role plays, question banks and hands-on builds'],
    ['/ask', 'Ask AI', 'Private assistant, needs an access code'],
    ['/project', 'My project', 'Your project stories and architecture'],
  ] },
  { id: 'plan', label: 'My plan', items: [
    ['/sprint', '15-day plan', 'A day-by-day study plan'],
    ['/review', 'Review today', 'Spaced-repetition cards from the jargon list and interview bank'],
    ['/weak', 'Weak areas', 'Topics where your review cards are shaky, and the sections you opened least'],
    ['/saved', 'My saved', 'Starred pages, notes, interview date and backup'],
  ] },
];
export const DIRECT = [];

// Pages with no Hinglish text yet. The language switch says so before the reader tries it.
const ENGLISH_ONLY = /^\/($|(agent-flows|book|posters|saved|weak|trail)$|(simulator|kit|sprint|story|project|paths)(\/|$)|problem$|problem\/(story|evolution|notes|mindset|roadmap|guides)(\/|$)|masterclass$|masterclass\/53-|lab\/bedrock$)/;

const isOn = (path, to) => {
  if (to === '/masterclass') return (path === '/masterclass' || path.startsWith('/masterclass/')) && !path.startsWith('/masterclass/interview') && !path.startsWith('/masterclass/frontend');
  return path === to || path.startsWith(to + '/');
};
const groupOn = (path, g) => g.items.some(([to]) => isOn(path, to));

export function TopBar({ trailRef }) {
  const [lang, setLang] = useLang();
  const hi = lang === 'hi';
  const label = group => hi ? ({ learn: 'Seekho', practise: 'Practice karo', plan: 'Mera plan' }[group.id] || group.label) : group.label;
  const search = hi ? 'Kuch bhi dhoondho' : 'Search everything';
  const nav = useNavigate(); const loc = useLocation();
  const [q, setQ] = useState(new URLSearchParams(loc.search).get('q') || '');
  const [open, setOpen] = useState(null);
  const ref = useRef(null);
  const searchRef = useRef(null);
  useEffect(() => {
    const header = ref.current;
    const measure = () => {
      // On phones the breadcrumb row scrolls away; only the first row stays stuck, so --site-header is the visible height.
      const tools = header.querySelector('.page-tools');
      const th = window.matchMedia('(max-width:700px)').matches && tools ? tools.offsetHeight : 0;
      const root = document.documentElement.style;
      root.setProperty('--tools-h', th + 'px');
      root.setProperty('--site-header', (header.offsetHeight - th) + 'px');
    };
    measure();
    window.addEventListener('resize', measure);
    if (typeof ResizeObserver === 'undefined') return () => window.removeEventListener('resize', measure);
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
  }, []);
  useEffect(() => { if (!loc.pathname.startsWith('/search')) setQ(''); setOpen(null); }, [loc.pathname]);
  useEffect(() => {
    const down = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(null); };
    const key = e => { if (e.key === 'Escape') setOpen(null); };
    document.addEventListener('mousedown', down); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key); };
  }, []);
  const row = ([to, t, d]) => <li key={to}><Link to={to} className={isOn(loc.pathname, to) ? 'cur' : ''} aria-current={isOn(loc.pathname, to) ? 'page' : undefined}><b>{t}</b><span>{d}</span></Link></li>;
  const directLink = g => <NavLink key={g.id} to={g.to} onClick={() => setOpen(null)}
    className={({ isActive }) => isActive ? 'active cur' : ''}>{label(g)}</NavLink>;
  const langToggle = (labelText, cls = '') => (
    <div className={'langtog app-language' + cls} role="group" aria-label={labelText}>
      {['en', 'hi'].map(code => <button type="button" key={code}
        className={lang === code ? 'on' : ''} aria-pressed={lang === code}
        onClick={() => setLang(code)}>{code === 'en' ? 'English' : 'Hinglish'}</button>)}
    </div>
  );
  const list = g => {
    if (!g.sections) return <ul>{g.items.map(row)}</ul>;
    const by = new Map(g.items.map(i => [i[0], i]));
    return <div className="dd-cols">{g.sections.map(([h, hint, paths]) => (
      <div key={h} className={'dd-sec' + (paths.length > 4 ? ' compact' : '')}>
        <h4>{h}<small>{hint}</small></h4>
        <ul>{paths.map(p => by.get(p)).filter(Boolean).map(row)}</ul>
      </div>))}</div>;
  };
  return (
    <header className={'top' + (open === 'all' ? ' menu-open' : '')} ref={ref}><div className="in">
      <Link to="/" className="brand"><i />Interview Prep</Link>
      <button type="button" className="search-btn" aria-label={search} onClick={() => { setOpen('all'); setTimeout(() => searchRef.current && searchRef.current.focus(), 60); }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
      </button>
      <button type="button" className="menu-btn" aria-expanded={open === 'all'} aria-controls="mnav" onClick={() => setOpen(open === 'all' ? null : 'all')}>{open === 'all' ? 'Close' : 'Menu'}</button>
      <nav className="nav" aria-label="Main">
        {MENU.map(g => g.to ? directLink(g) : <div className="grp-wrap" key={g.id}>
          <button type="button" className={'grp' + (groupOn(loc.pathname, g) ? ' active' : '')} aria-expanded={open === g.id} aria-controls={'dd-' + g.id} onClick={() => setOpen(open === g.id ? null : g.id)}>{label(g)} <span aria-hidden="true">▾</span></button>
          {open === g.id && <div className={'dd' + (g.sections ? ' dd-wide' : '')} id={'dd-' + g.id}>{list(g)}</div>}
        </div>)}
        {DIRECT.map(([to, t]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>{t}</NavLink>)}
      </nav>
      <form role="search" onSubmit={e => { e.preventDefault(); if (q.trim()) nav('/search?q=' + encodeURIComponent(q.trim())); }}>
        <input ref={searchRef} className="search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={search} aria-label={search} />
      </form>
      {open === 'all' && <div className="mnav" id="mnav">
        {MENU.map(g => g.to ? directLink(g) : <section key={g.id}><h3>{label(g)}</h3>{list(g)}</section>)}
        <section className="mnav-lang"><h3>{hi ? 'Bhasha' : 'Language'}</h3>{langToggle('Language (menu)', ' in-menu')}</section>
      </div>}
    </div>
    <div className="page-tools">
      <div className="crumb">
        <span ref={trailRef} />
        <span className="default-trail"><DefaultTrail /></span>
      </div>
      <div className={'lang-wrap' + (ENGLISH_ONLY.test(loc.pathname) ? ' en-only' : '')}>
        {langToggle('Language')}
        {ENGLISH_ONLY.test(loc.pathname) && <small className="lang-note en-badge" title={hi ? 'Yeh page sirf English mein hai' : 'This page is English only. Hinglish is on the labs, patterns, book and most of the course.'}><span aria-hidden="true">EN only</span><span className="sr-only">{hi ? 'Yeh page sirf English mein hai' : 'This page is English only'}</span></small>}
      </div>
    </div></header>
  );
}

const FOOT_TIER = { learn: 'Start here', design: 'Deep dives' };
// A footer column that is open on wide screens and folded on phones, so the bottom of the page is not a wall of links.
function FooterCol({ title, count, children }) {
  const [open, setOpen] = useState(() => typeof window === 'undefined' || !window.matchMedia('(max-width:700px)').matches);
  return <details className="sm-col" open={open} onToggle={e => setOpen(e.currentTarget.open)}>
    <summary><h4>{title} <small>{count}</small></h4></summary>
    <div>{children}</div>
  </details>;
}

export function SiteFooter() {
  return (
    <footer className="sitemap">
      <div className="sm-grid">
        {MENU.map(g => <FooterCol key={g.id} title={FOOT_TIER[g.id] ? FOOT_TIER[g.id] + ' · ' + g.label : g.label} count={g.items.length}>{g.items.map(([to, t]) => <Link key={to} to={to}>{t}</Link>)}</FooterCol>)}
        <FooterCol title="Hands-on labs" count={LABS.length}>{LABS.map(([to, t]) => <Link key={to} to={to}>{t}</Link>)}<Link to="/">Home</Link></FooterCol>
      </div>
      <DisplayControls />
      <p>Interview Prep · AI Architect, Solution Architect, FDE · yagydev.com · <button type="button" className="cp-hint" onClick={() => window.dispatchEvent(new Event('open-palette'))}>Quick jump (Ctrl/⌘ K)</button></p>
    </footer>
  );
}
