import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LAB_NAV as ALL_NAV } from '../data/labsNav.js';

const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export default function LabsLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // the design-patterns page has its own sidebar with only its topics; the labs sidebar leaves it out
  const dp = pathname === '/design-patterns';
  const LAB_NAV = ALL_NAV.filter(l => (l.to === '/design-patterns') === dp);
  const [collapsed, setCollapsed] = useState(() => rd('labs-side-collapsed', false));
  const [open, setOpen] = useState(() => rd('labs-side-open', {}));
  const [cur, setCur] = useState('');
  const toggleSide = () => setCollapsed(c => { wr('labs-side-collapsed', !c); return !c; });
  const toggle = to => setOpen(o => { const n = { ...o, [to]: !o[to] }; wr('labs-side-open', n); return n; });
  const allOpen = LAB_NAV.every(l => open[l.to]);
  const setAll = v => { const n = Object.fromEntries(LAB_NAV.map(l => [l.to, v])); wr('labs-side-open', n); setOpen(n); };
  // the lab you are reading is always expanded
  useEffect(() => { setOpen(o => o[pathname] ? o : { ...o, [pathname]: true }); }, [pathname]);
  // scroll spy for the section links of the current lab
  useEffect(() => {
    const lab = LAB_NAV.find(l => l.to === pathname); if (!lab) return;
    let raf = 0;
    const spy = () => { raf = 0; let id = ''; for (const [sid] of lab.secs) { const el = document.getElementById(sid); if (el && el.getBoundingClientRect().top < 220) id = sid; } setCur(id); };
    const on = () => { if (!raf) raf = requestAnimationFrame(spy); };
    window.addEventListener('scroll', on, { passive: true }); on();
    return () => { window.removeEventListener('scroll', on); if (raf) cancelAnimationFrame(raf); };
  }, [pathname]);
  const jump = (e, to, id) => {
    if (pathname === to) { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); history.replaceState(null, '', to + '#' + id); }
  };
  return <div className={'labs-shell' + (collapsed ? ' is-collapsed' : '')}>
    <label className="labs-picker">{dp ? 'Topic' : 'Lab'}
      {dp ? <select value="" onChange={e => document.getElementById(e.target.value)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
        <option value="" disabled>Jump to a topic</option>
        {LAB_NAV[0].secs.map(([id, t]) => <option key={id} value={id}>{t}</option>)}
      </select> : <select value={pathname} onChange={e => navigate(e.target.value)}>
        {LAB_NAV.map(lab => <option key={lab.to} value={lab.to}>{lab.tag} · {lab.name}</option>)}
      </select>}
    </label>
    <aside className="side labs-side" aria-label={dp ? 'Design patterns' : 'Labs'}>
      <div className="labs-bar">
        {!collapsed && <strong>{dp ? 'Design patterns' : 'Labs'}</strong>}
        {!collapsed && <button type="button" className="labs-all" onClick={() => setAll(!allOpen)}>{allOpen ? 'Collapse all' : 'Expand all'}</button>}
        <button type="button" className="labs-hide" aria-expanded={!collapsed} aria-label={collapsed ? 'Expand the labs sidebar' : 'Collapse the labs sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={toggleSide}>{collapsed ? '»' : '«'}</button>
      </div>
      {!collapsed && LAB_NAV.map(l => { const on = pathname === l.to, isOpen = !!open[l.to]; return <section key={l.to} className="labs-grp">
        <div className={'labs-gh' + (on ? ' on' : '')}>
          <button type="button" className="labs-chev" aria-expanded={isOpen} aria-label={(isOpen ? 'Collapse ' : 'Expand ') + l.name} onClick={() => toggle(l.to)}>{isOpen ? '▾' : '▸'}</button>
          <Link to={l.to} aria-current={on ? 'page' : undefined}><span>{l.tag}</span>{l.name}</Link><small>{l.secs.length}</small>
        </div>
        {isOpen && <ul className="labs-secs">{l.secs.map(([id, t], i) => <li key={id}><Link to={l.to + '#' + id} onClick={e => jump(e, l.to, id)} className={on && cur === id ? 'active' : ''} aria-current={on && cur === id ? 'location' : undefined}><span>{i + 1}</span>{t}</Link></li>)}</ul>}
      </section>; })}
    </aside>
    <div className="labs-main"><Outlet /></div>
  </div>;
}
