import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import DisplayControls from '../Display.jsx';
import { getSaved, setSaved, getDate, setDate, daysLeft, exportAll, importAll, useUserData, dueCount } from '../userData.js';

export default function Saved() {
  useUserData();
  const [msg, setMsg] = useState('');
  const file = useRef(null);
  const saved = Object.entries(getSaved()).sort((a, b) => b[1].ts - a[1].ts);
  const left = daysLeft();
  const download = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportAll()], { type: 'application/json' }));
    a.download = 'interview-prep-backup-' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const load = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const n = await importAll(await f.text()); setMsg('Restored ' + n + ' items from the backup.'); } catch (err) { setMsg('Could not restore: ' + err.message); }
    e.target.value = '';
  };
  return (
    <div className="wrap saved-page">
      <h1 className="page">My saved</h1>
      <p className="lead">Pages you starred and the notes you wrote. Everything here stays in this browser; use the backup below to move it to another device.</p>

      <section className="sv-card">
        <h2>Interview date</h2>
        <label>Date <input type="date" value={getDate()} onChange={e => setDate(e.target.value)} /></label>
        {left != null && <p>{left > 0 ? left + ' day' + (left === 1 ? '' : 's') + ' to go.' : left === 0 ? 'The interview is today. Good luck.' : 'That date has passed.'}</p>}
        <p className="il-mute">Home shows the countdown and suggests which day of the 15-day plan to do today.</p>
      </section>

      <section className="sv-card">
        <h2>Review</h2>
        <p>{dueCount()} card{dueCount() === 1 ? '' : 's'} due now. <Link to="/review">Start today’s review →</Link> · <Link to="/weak">Weak areas →</Link></p>
      </section>

      <h2>Saved pages ({saved.length})</h2>
      {!saved.length && <p className="il-mute">Nothing saved yet. Use the ☆ button at the bottom right of any page.</p>}
      <ul className="sv-list">
        {saved.map(([p, r]) => (
          <li key={p}>
            <Link to={p}>{r.t}</Link><small>{p}</small>
            <textarea rows="2" aria-label={'Note for ' + r.t} defaultValue={r.note} placeholder="Add a note…" onBlur={e => setSaved(p, { note: e.target.value })} />
            <button type="button" onClick={() => setSaved(p, { remove: true })}>Remove</button>
          </li>
        ))}
      </ul>

      <section className="sv-card"><h2>Display</h2><DisplayControls /><p className="il-mute">The light theme is new; some older pages may still show dark panels.</p></section>

      <section className="sv-card">
        <h2>Backup</h2>
        <p>Download your learning data (progress, notes, review cards, language) or restore it on another device. Ask AI chats and your access code are left out.</p>
        <div className="ps-row"><button type="button" onClick={download}>Download backup</button><button type="button" onClick={() => file.current.click()}>Restore from file</button></div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={load} />
        <p role="status" className="il-mute">{msg}</p>
      </section>
    </div>
  );
}
