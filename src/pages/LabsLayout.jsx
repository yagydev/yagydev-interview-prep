import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { LABS } from '../TopNav.jsx';

const TAG = { '/lab/inference': 'P01.03', '/lab/gateway': 'AI01', '/lab/rag': 'AI02', '/lab/hallucination': 'AI03', '/lab/mcp': 'MCP.10' };

export default function LabsLayout() {
  const { pathname } = useLocation();
  const labs = LABS;
  const [secs, setSecs] = useState([]);
  useEffect(() => {
    setSecs([]);
    const t = setTimeout(() => setSecs([...document.querySelectorAll('.labs-main section[id]')].map(s => [s.id, (s.querySelector('h2')?.innerText || s.id)])), 400);
    return () => clearTimeout(t);
  }, [pathname]);
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return <div className="labs-shell">
    <aside className="side labs-side" aria-label="Labs">
      <h4>Labs</h4>
      {labs.map(([to, t]) => { const on = pathname === to; return <div key={to}>
        <Link to={to} className={on ? 'active' : ''} aria-current={on ? 'page' : undefined}><span>{TAG[to]}</span>{t.replace(/ lab$/, '')}</Link>
        {on && secs.length > 0 && <ul className="labs-secs">{secs.map(([id, h]) => <li key={id}><button type="button" onClick={() => go(id)}>{h}</button></li>)}</ul>}
      </div>; })}
    </aside>
    <div className="labs-main"><Outlet /></div>
  </div>;
}
