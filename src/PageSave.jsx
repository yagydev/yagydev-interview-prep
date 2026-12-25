import AskDrawer from './AskDrawer.jsx';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getSaved, setSaved, useUserData } from './userData.js';

const HIDE = /^\/($|saved|review|search|lab\/?$|masterclass\/interview\/?$)/;
const clean = t => (t || '').replace(/\s·\sInterview Prep$/, '');

// A small floating button on every content page: save the page and keep a private note.
export default function PageSave() {
  const { pathname: raw } = useLocation();
  const path = raw.replace(/\/$/, '') || '/';
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  useUserData();
  const rec = getSaved()[path];
  useEffect(() => { setOpen(false); setNote((getSaved()[path] || {}).note || ''); }, [path]);
  const showNotes = !HIDE.test(path) && path !== '/';
  const title = () => clean(document.title) || path;
  const toggle = () => rec ? setSaved(path, { remove: true }) : setSaved(path, { t: title() });
  const commit = () => { if (note.trim() || rec) setSaved(path, { t: (rec && rec.t) || title(), note }); };
  return (
    <div className={'ps' + (open ? ' is-open' : '')}>
      {showNotes && open && (
        <div className="ps-panel" role="dialog" aria-label="Save this page">
          <b>{clean(document.title)}</b>
          <label>Your note (private, stays in this browser)
            <textarea rows="4" value={note} onChange={e => setNote(e.target.value)} onBlur={commit} placeholder="A reminder, a doubt, an example from your own project…" />
          </label>
          <div className="ps-row">
            <button type="button" onClick={() => { commit(); setOpen(false); }}>Done</button>
            <button type="button" onClick={() => window.print()}>Print</button>
            <Link to="/saved">All saved</Link>
          </div>
        </div>
      )}
      {showNotes && <>
      <button type="button" className={'ps-star' + (rec ? ' on' : '')} aria-pressed={!!rec} aria-label={rec ? 'Remove from saved' : 'Save this page'} title={rec ? 'Saved. Click to remove' : 'Save this page'} onClick={toggle}>{rec ? '★' : '☆'}</button>
      <button type="button" className="ps-note" aria-expanded={open} aria-label="Notes for this page" onClick={() => { if (open) commit(); setOpen(o => !o); }}>{rec && rec.note ? 'Note ✎' : 'Note'}</button>
      </>}
      {path !== '/ask' && <AskDrawer onOpen={() => setOpen(false)} />}
    </div>
  );
}
