import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { buildDeck } from '../reviewDeck.js';
import { getSrs, useUserData } from '../userData.js';
import { computeRows } from '../ProgressPanel.jsx';

export default function Weak() {
  useUserData();
  const deck = useMemo(buildDeck, []);
  const srs = getSrs();
  const groups = {};
  for (const c of deck) { const g = (groups[c.group] ||= { name: c.group, total: 0, seen: 0, weak: 0, known: 0 }); g.total++; const r = srs[c.id]; if (!r) continue; g.seen++; if (r.last === 0 || r.box <= 1) g.weak++; else if (r.box >= 3) g.known++; }
  const list = Object.values(groups).filter(g => g.seen > 0).sort((a, b) => (b.weak / b.seen) - (a.weak / a.seen) || b.weak - a.weak);
  const { rows } = computeRows();
  const least = [...rows].map(r => ({ ...r, pct: r.total ? r.done / r.total : 0 })).sort((a, b) => a.pct - b.pct).slice(0, 4);
  const weakTotal = list.reduce((n, g) => n + g.weak, 0);
  const missed = deck.filter(c => srs[c.id] && srs[c.id].last === 0).slice(0, 12);
  return (
    <div className="wrap weak-page">
      <h1 className="page">Weak areas</h1>
      <p className="lead">Where to spend your next hour: topics where your review cards are shaky or missed, and the sections you have opened least.</p>

      <section className="sv-card">
        <h2>Topics to revise</h2>
        {!list.length ? <p>No ratings yet. <Link to="/review">Do a review session</Link> and this list fills in.</p> : (
          <>
            <p>{weakTotal} weak card{weakTotal === 1 ? '' : 's'} across {list.filter(g => g.weak).length} topic{list.filter(g => g.weak).length === 1 ? '' : 's'}. <Link to="/review?weak=1">Review weak cards →</Link></p>
            <ul className="wk-list">{list.map(g => (
              <li key={g.name}><span>{g.name}</span><b>{g.weak} weak · {g.known} solid · {g.seen}/{g.total} tried</b>
                <i style={{ '--p': (100 * g.weak) / g.seen + '%' }} aria-hidden="true" /></li>
            ))}</ul>
          </>
        )}
      </section>

      {missed.length > 0 && (
        <section className="sv-card"><h2>Last missed</h2><ul className="wk-miss">{missed.map(c => <li key={c.id}>{c.front}</li>)}</ul></section>
      )}

      <section className="sv-card">
        <h2>Least covered sections</h2>
        <div className="pp-grid">{least.map(r => (
          <Link key={r.k} to={r.to} className="pp-row"><span>{r.name}</span><b>{r.done} / {r.total}</b><i style={{ '--p': Math.min(100, 100 * r.pct) + '%' }} aria-hidden="true" /></Link>
        ))}</div>
      </section>
    </div>
  );
}
