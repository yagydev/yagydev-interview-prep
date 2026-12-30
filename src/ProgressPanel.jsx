import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { book, story, patterns } from './dataCore.js';
import { readVisits, resetPages, leafOf, streak } from './progress.js';
import { readSeen, readLast } from './labProgress.js';
import { LAB_NAV } from './data/labsNav.js';
import { daysLeft, dueCount, useUserData, exportAll, importAll } from './userData.js';
import { doneTotal } from './interviewStore.js';
import { mCount, qCount } from './dataInterviewCount.js';

const KNOWN = () => { try { return (JSON.parse(localStorage.getItem('jargon-known-v1')) || []).length; } catch { return 0; } };
const chapters = book.filter(c => c.num);
const SECTIONS = [
  { k: 'interview', name: 'Interview bank', to: '/masterclass/interview', total: mCount, unit: 'modules' },
  { k: 'pguide', name: 'Principal Engineer guide', to: '/masterclass/interview/principal-guide', total: 18, unit: 'questions' },
  { k: 'book', name: 'Poster book', to: '/book', total: chapters.length, unit: 'chapters', ids: chapters.map(c => c.id) },
  { k: 'patterns', name: 'Design patterns', to: '/patterns', total: patterns.length, unit: 'patterns' },
  { k: 'story', name: 'Story trail', to: '/story', total: story.filter(c => c.num).length, unit: 'chapters', ids: story.filter(c => c.num).map(c => c.id) },
  { k: 'ai', name: 'AI Architect course', to: '/ai-architect', total: 17, unit: 'lessons' },
  { k: 'sprint', name: '15-day plan', to: '/sprint', total: 15, unit: 'days' },
];
const NICE = { ai: n => 'AI Architect lesson ' + n, sprint: n => '15-day plan, day ' + n, interview: id => 'Interview bank: ' + id.replace(/-/g, ' '), frontend: id => 'Frontend masterclass: ' + id.replace(/-/g, ' '), kit: id => 'Interview kit: ' + id.replace(/-/g, ' '), mc: id => 'Masterclass: ' + id.replace(/-/g, ' ') };
const TITLE = { book: id => (book.find(c => c.id === id) || {}).title, story: id => (story.find(c => c.id === id) || {}).title, patterns: n => (patterns[n - 1] || {}).name };

export function computeRows() {
  const visits = readVisits();
  const by = {};
  let latest = null;
  for (const [p, ts] of Object.entries(visits)) { const l = leafOf(p); if (!l) continue; (by[l[0]] ||= new Set()).add(l[1]); if (!latest || ts > latest.ts) latest = { p, ts, k: l[0], id: l[1] }; }
  const seen = readSeen();
  const labSecs = LAB_NAV.reduce((n, l) => n + (seen[l.to] || []).filter(id => l.secs.some(x => x[0] === id)).length, 0);
  const labTotal = LAB_NAV.reduce((n, l) => n + l.secs.length, 0);
  const rows = SECTIONS.map(s => ({ ...s, done: [...(by[s.k] || [])].filter(id => !s.ids || s.ids.includes(id)).length }));
  const iv = rows.find(r => r.k === 'interview'); if (iv) { iv.total = qCount; iv.done = doneTotal(); iv.name = 'Interview questions studied'; }
  rows.splice(4, 0, { k: 'labs', name: 'Interactive labs', to: '/lab', total: labTotal, done: labSecs, unit: 'sections' });
  rows.push({ k: 'jargon', name: 'Jargon terms known', to: '/glossary?view=jargon', total: 252, done: KNOWN(), unit: 'terms' });
  return { rows, latest };
}

export default function ProgressPanel({ collapsible = false }) {
  const [, bump] = useState(0);
  const [msg, setMsg] = useState('');
  const file = useRef(null);
  useUserData();
  const download = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportAll()], { type: 'application/json' }));
    a.download = 'interview-prep-backup-' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setMsg('Backup downloaded.');
  };
  const load = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const n = await importAll(await f.text()); setMsg('Restored ' + n + ' items. Reload the page to see everything.'); } catch (err) { setMsg('Could not restore: ' + err.message); }
    e.target.value = '';
  };
  useEffect(() => { const f = () => bump(n => n + 1); window.addEventListener('progress-change', f); return () => window.removeEventListener('progress-change', f); }, []);
  const { rows, latest } = computeRows();
  const sum = rows.reduce((n, r) => n + r.done, 0);
  const left = daysLeft(), due = dueCount(), st = streak();
  if (!sum && !readLast() && left == null && !due) return null;
  const lab = readLast();
  const t = latest && ((TITLE[latest.k] && TITLE[latest.k](latest.id)) || (NICE[latest.k] && NICE[latest.k](latest.id)));
  const labTs = lab ? lab.ts : 0;
  const cont = lab && labTs > (latest ? latest.ts : 0)
    ? { to: lab.to + (lab.id ? '#' + lab.id : ''), label: (LAB_NAV.find(l => l.to === lab.to) || {}).name }
    : latest ? { to: latest.p, label: t || latest.p.replace(/^\//, '').replace(/[-/]/g, ' ') } : null;
  const panel = (
    <section className="pp" aria-label="Your progress">
      <div className="pp-head"><h2 className="sec">Your progress</h2>
        <span className="pp-actions">
          <button type="button" onClick={download}>Export backup</button>
          <button type="button" onClick={() => file.current && file.current.click()}>Import backup</button>
          <button type="button" onClick={() => { resetPages(); }}>Reset page history</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={load} aria-label="Choose a backup file" />
        </span></div>
      <p role="status" className="il-mute pp-msg">{msg}</p>
      <p className="sec-sub">Saved in this browser only. A page counts once you stay on it for a few seconds. Export a backup before you clear your browser data. It leaves out your Ask AI chats and access code.</p>
      <details className="pp-how"><summary>How these bars fit together</summary>
        <p>The learning path on the home page is the spine: each lesson points to a book chapter, a lab, a case or a sprint day. Finishing a lesson is saved on the path. Opening a chapter, lab or question page fills the matching bar below. The two are counted separately, so the numbers can differ.</p>
      </details>
      {(left != null || due > 0 || st > 1) && (
        <div className="pp-today">
          {left != null && left >= 0 && <span><b>{left}</b> day{left === 1 ? '' : 's'} to your interview{left >= 1 && left <= 15 ? <> · suggested today: <Link to={'/sprint/' + (16 - left)}>plan day {16 - left}</Link></> : null}</span>}
          {left != null && left < 0 && <span>Your interview date has passed. <Link to="/saved">Set a new one</Link></span>}
          {st > 1 && <span><b>{st}</b>-day streak</span>}
          {due > 0 && <Link to="/review"><b>{due}</b> review card{due === 1 ? '' : 's'} due</Link>}
        </div>
      )}
      {left == null && <p className="il-mute pp-hint"><Link to="/saved">Set your interview date</Link> to get a countdown and a daily suggestion from the 15-day plan.</p>}
      {cont && <Link className="lx-resume" to={cont.to}><small>Continue where you left off</small><b>{cont.label}</b><span>Open →</span></Link>}
      <div className="pp-grid">
        {rows.map(r => (
          <Link key={r.k} to={r.to} className="pp-row">
            <span>{r.name}</span><b>{r.done} / {r.total}</b>
            <i style={{ '--p': Math.min(100, (100 * r.done) / r.total) + '%' }} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
  return collapsible ? <details className="rh-extra"><summary>Progress across the site</summary>{panel}</details> : panel;
}
