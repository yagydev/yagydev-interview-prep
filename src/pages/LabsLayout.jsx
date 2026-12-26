import { Fragment, Suspense, useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LAB_NAV } from '../data/labsNav.js';
import { markVisit, readSeen } from '../labProgress.js';

const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export default function LabsLayout() {
  return <SectionLayout groups={LAB_NAV} title="Labs" picker="Lab" sectionPicker="Jump to section" storageKey="labs-side"><Suspense fallback={<div className="wrap" role="status"><p className="il-mute">Loading…</p></div>}><Outlet /></Suspense></SectionLayout>;
}

export function SectionLayout({ groups, title, picker, sectionPicker, storageKey, children }) {
  const navigate = useNavigate();
  const { pathname: rawPath } = useLocation();
  const pathname = rawPath.replace(/\/$/, '');
  const [collapsed, setCollapsed] = useState(() => rd(storageKey + '-collapsed', false));
  const [open, setOpen] = useState(() => rd(storageKey + '-open', {}));
  const [cur, setCur] = useState('');
  const track = storageKey === 'labs-side';
  const { hash } = useLocation();
  // Long pages show one section at a time; the reader can switch back to the whole page.
  const [whole, setWhole] = useState(() => rd('labs-whole-page', false));
  const own = groups.find(l => l.to === pathname && !l.secs[0]?.[2]);
  const ids = own ? own.secs.map(x => x[0]) : [];
  const wanted = decodeURIComponent(hash.slice(1));
  const active = !own || whole ? '' : ids.includes(wanted) ? wanted : ids[0];
  const at = ids.indexOf(active);
  const main = useRef(null);
  useEffect(() => {
    const root = main.current;
    if (!root) return;
    const apply = () => {
      // if the wanted section is not on the page, hide nothing
      const ready = active && document.getElementById(active);
      for (const id of ids) document.getElementById(id)?.toggleAttribute('data-sec-off', Boolean(ready) && id !== active);
    };
    apply();
    // lazy pages mount their sections later
    const watch = new MutationObserver(apply);
    watch.observe(root, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, [pathname, active, groups]);
  const show = id => navigate(pathname + '#' + id);
  const setView = v => { wr('labs-whole-page', v); setWhole(v); };
  const [seen, setSeen] = useState(() => (track ? readSeen() : {}));
  const toggleSide = () => setCollapsed(c => { wr(storageKey + '-collapsed', !c); return !c; });
  const toggle = to => setOpen(o => { const n = { ...o, [to]: !o[to] }; wr(storageKey + '-open', n); return n; });
  const allOpen = groups.every(l => open[l.to]);
  const setAll = v => { const n = Object.fromEntries(groups.map(l => [l.to, v])); wr(storageKey + '-open', n); setOpen(n); };
  // the lab you are reading is always expanded
  useEffect(() => { const g = groups.find(l => l.to === pathname || l.secs.some(x => x[2] === pathname)); const k = g ? g.to : pathname; setOpen(o => o[k] ? o : { ...o, [k]: true }); }, [pathname, groups]);
  // remember where you are in the current lab (used by the Labs index and the "seen" dots in the sidebar)
  const here = active || cur;
  useEffect(() => { if (!track || !groups.some(g => g.to === pathname)) return; setSeen(markVisit(pathname, here)); }, [track, pathname, here, groups]);
  // scroll spy for the section links of the current lab
  useEffect(() => {
    const lab = groups.find(l => l.to === pathname && !l.secs[0]?.[2]); if (!lab || !whole) return;
    // Throttled instead of per-frame: at most ~7 measurements a second, plus one when scrolling stops, all reads batched in one pass.
    const ids = lab.secs.map(x => x[0]);
    let last = 0, timer = 0;
    const measure = () => { timer = 0; last = performance.now(); let id = ''; for (const sid of ids) { const el = document.getElementById(sid); if (el && el.getBoundingClientRect().top < 220) id = sid; } setCur(id); };
    const on = () => { if (timer) return; const wait = Math.max(0, 140 - (performance.now() - last)); timer = window.setTimeout(measure, wait); };
    window.addEventListener('scroll', on, { passive: true }); on();
    // sections of lazy pages appear a moment after the route changes
    const late = window.setTimeout(on, 600);
    return () => { window.removeEventListener('scroll', on); clearTimeout(timer); clearTimeout(late); };
  }, [pathname, groups, whole]);
  const jump = (e, to, id) => {
    if (pathname === to && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); navigate(to + '#' + id, { replace: true }); }
  };
  return <div className={'labs-shell' + (collapsed ? ' is-collapsed' : '')}>
    <label className="labs-picker">{picker}
      <select value={(groups.find(l => l.to === pathname || l.secs.some(x => x[2] === pathname)) || {}).to || pathname} onChange={e => navigate(e.target.value)}>
        {groups.map(lab => <option key={lab.to} value={lab.to}>{lab.tag} · {lab.name}</option>)}
      </select>
    </label>
    {sectionPicker && !groups.find(g => g.to === pathname)?.secs[0]?.[2] && <label className="labs-picker">{sectionPicker}
      <select value={here} onChange={e => navigate(pathname + '#' + e.target.value)}>
        <option value="" disabled>—</option>
        {groups.find(g => g.to === pathname)?.secs.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>}
    <aside className="side labs-side" aria-label={title}>
      <div className="labs-bar">
        {!collapsed && <strong>{title}</strong>}
        {!collapsed && <button type="button" className="labs-all" onClick={() => setAll(!allOpen)}>{allOpen ? 'Collapse all' : 'Expand all'}</button>}
        <button type="button" className="labs-hide" aria-expanded={!collapsed} aria-label={collapsed ? 'Expand the ' + title + ' sidebar' : 'Collapse the ' + title + ' sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={toggleSide}>{collapsed ? '»' : '«'}</button>
      </div>
      {!collapsed && groups.map((l, gi) => { const on = pathname === l.to || l.secs.some(x => x[2] === pathname), isOpen = !!open[l.to]; return <Fragment key={l.to}>{l.heading && l.heading !== groups[gi - 1]?.heading && <h2 className="labs-top">{l.heading}</h2>}<section className="labs-grp">
        <div className={'labs-gh' + (on ? ' on' : '')}>
          <button type="button" className="labs-chev" aria-expanded={isOpen} aria-label={(isOpen ? 'Collapse ' : 'Expand ') + l.name} onClick={() => toggle(l.to)}>{isOpen ? '▾' : '▸'}</button>
          <Link to={l.to} aria-current={on ? 'page' : undefined}><span>{l.tag}</span>{l.name}</Link>{l.secs.length > 0 && <small>{l.secs.length}</small>}
        </div>
        {isOpen && <ul className="labs-secs">{l.secs.map(([id, t, href], i) => <li key={id}><Link to={href || l.to + '#' + id} onClick={href ? undefined : e => jump(e, l.to, id)} className={((href ? pathname === href : on && here === id) ? 'active' : '') + ((seen[l.to] || []).includes(id) ? ' seen' : '')} aria-current={(href ? pathname === href : on && here === id) ? 'location' : undefined}><span>{i + 1}</span>{t}</Link></li>)}</ul>}
      </section></Fragment>; })}
    </aside>
    <div className="labs-main" ref={main}>
      {own && ids.length > 0 && <div className="sec-view">
        <span>{whole ? ids.length + ' sections on one page' : 'Section ' + (at + 1) + ' of ' + ids.length}</span>
        <button type="button" aria-pressed={whole} onClick={() => setView(!whole)}>{whole ? 'One section at a time' : 'Show whole page'}</button>
      </div>}
      {children}
      {active && <nav className="sec-step" aria-label="Sections">
        {at > 0 ? <button type="button" onClick={() => show(ids[at - 1])}>← {own.secs[at - 1][1]}</button> : <span />}
        {at < ids.length - 1 && <button type="button" className="next" onClick={() => show(ids[at + 1])}>{own.secs[at + 1][1]} →</button>}
      </nav>}
    </div>
  </div>;
}
