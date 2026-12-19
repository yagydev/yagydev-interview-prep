import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MENU, DIRECT, LABS } from './TopNav.jsx';

const PAGES = [
  ...MENU.flatMap(g => g.items.map(([to, label, d]) => ({ to, label, sub: g.label, d }))),
  ...DIRECT.map(([to, label]) => ({ to, label, sub: 'Reference' })),
  { to: '/lab', label: 'All labs', sub: 'Labs' }, { to: '/saved', label: 'My saved, interview date, backup', sub: 'You' },
  { to: '/review', label: 'Review today (flashcards)', sub: 'You' }, { to: '/weak', label: 'Weak areas', sub: 'You' }, { to: '/', label: 'Home', sub: 'Site' },
];
const seen = new Set(); const PAGE_LIST = PAGES.filter(p => !seen.has(p.to) && seen.add(p.to));

// Cmd/Ctrl+K (or "/" outside a text field) opens a quick jump box over every page, lab section and glossary term.
export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [extra, setExtra] = useState(null);       // { labNav, search } loaded on first open
  const inputRef = useRef(null); const prev = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    const on = e => {
      const t = e.target; const typing = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(o => !o); }
      else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) { e.preventDefault(); setOpen(true); }
    };
    const ext = () => setOpen(true);
    window.addEventListener('keydown', on); window.addEventListener('open-palette', ext);
    return () => { window.removeEventListener('keydown', on); window.removeEventListener('open-palette', ext); };
  }, []);
  useEffect(() => {
    if (!open) { prev.current && prev.current.focus && prev.current.focus(); return; }
    prev.current = document.activeElement; setQ(''); setSel(0); setTimeout(() => inputRef.current && inputRef.current.focus(), 30);
    if (!extra) Promise.all([import('./data/labsNav.js'), import('./dataSearch.js')]).then(([a, b]) => setExtra({ labNav: a.LAB_NAV, search: b.search }));
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const items = useMemo(() => {
    const t = q.trim().toLowerCase(); const out = [];
    const has = s => s.toLowerCase().includes(t);
    for (const p of PAGE_LIST) if (!t || has(p.label) || has(p.sub) || (p.d && has(p.d))) out.push({ k: 'p' + p.to, to: p.to, label: p.label, kind: p.sub });
    if (t.length >= 2 && extra) {
      for (const l of extra.labNav) for (const [id, name, href] of l.secs) if (has(name) || has(l.name)) { if (has(name)) out.push({ k: 'l' + l.to + id, to: href || l.to + '#' + id, label: name, kind: l.tag + ' · ' + l.name }); if (out.length > 40) break; }
      for (const h of extra.search(t).slice(0, 12)) out.push({ k: 's' + h.href + h.title, to: h.href, label: h.title, kind: h.kind });
    }
    return out.slice(0, 30);
  }, [q, extra]);
  if (!open) return null;
  const go = it => { setOpen(false); navigate(it.to); };
  const key = e => {
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(items.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(0, s - 1)); }
    else if (e.key === 'Enter' && items[sel]) { e.preventDefault(); go(items[sel]); }
  };
  return (
    <div className="cp-back" onMouseDown={e => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="cp" role="dialog" aria-modal="true" aria-label="Quick jump">
        <input ref={inputRef} value={q} onChange={e => { setQ(e.target.value); setSel(0); }} onKeyDown={key} placeholder="Jump to a page, lab section or term…" role="combobox" aria-expanded="true" aria-controls="cp-list" aria-activedescendant={items[sel] ? 'cp-' + sel : undefined} />
        <ul id="cp-list" role="listbox">
          {items.map((it, i) => <li id={'cp-' + i} key={it.k} role="option" aria-selected={i === sel} className={i === sel ? 'on' : ''} onMouseEnter={() => setSel(i)} onMouseDown={e => { e.preventDefault(); go(it); }}><span>{it.label}</span><small>{it.kind}</small></li>)}
          {!items.length && <li className="none">{q.length < 2 ? 'Keep typing…' : extra ? 'Nothing found' : 'Searching…'}</li>}
        </ul>
        <p>↑ ↓ to move · Enter to open · Esc to close</p>
      </div>
    </div>
  );
}
