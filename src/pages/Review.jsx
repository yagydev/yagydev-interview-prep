import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { jargonModules } from '../data/jargon.js';
import { useHinglish } from '../useLang.js';
import { getSrs, rate, useUserData } from '../userData.js';

const rawBank = import.meta.glob('../data/interview-bank/*.json', { eager: true, import: 'default' });
const NEW_PER_SESSION = 10;

function buildDeck() {
  const cards = [];
  for (const m of jargonModules) for (const r of m.rows) cards.push({ id: 'j:' + m.n + ':' + r.term, kind: 'Jargon', front: r.term, backEn: r.en, backHi: r.hi, ex: r.ex });
  for (const mod of Object.values(rawBank).flat()) mod.sections.forEach((s, si) => s.rows.forEach((r, ri) => {
    if (/^Not available/.test(r[1] || '')) return;
    cards.push({ id: 'q:' + mod.id + ':' + si + ':' + ri, kind: 'Interview question', front: r[0], backEn: r[1], backHi: r[1], ex: '' });
  }));
  return cards;
}

export default function Review() {
  const hi = useHinglish();
  useUserData();
  const deck = useMemo(buildDeck, []);
  const [session, setSession] = useState(null);   // frozen list of card ids for this sitting
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const [stats, setStats] = useState([0, 0, 0]);
  const srs = getSrs();
  const byId = useMemo(() => Object.fromEntries(deck.map(c => [c.id, c])), [deck]);
  const due = deck.filter(c => srs[c.id] && srs[c.id].due <= Date.now());
  const fresh = deck.filter(c => !srs[c.id]);
  const start = (mode) => {
    const pool = mode === 'new' ? fresh : [...due, ...fresh.slice(0, NEW_PER_SESSION)];
    const list = [...pool].sort(() => Math.random() - 0.5).slice(0, 20).map(c => c.id);
    setSession(list); setI(0); setShow(false); setStats([0, 0, 0]);
  };
  const card = session && byId[session[i]];
  const grade = g => { rate(card.id, g); setStats(s => s.map((n, k) => (k === g ? n + 1 : n))); setShow(false); setI(i + 1); };

  return (
    <div className="wrap review-page">
      <h1 className="page">Review</h1>
      <p className="lead">{hi ? 'Spaced repetition: jo yaad nahi, wo jaldi wapas aata hai; jo yaad hai, wo dheere dheere door ho jaata hai.' : 'Spaced repetition: what you miss comes back soon, what you know drifts further away.'}</p>
      {!session && (
        <div className="sv-card">
          <p><b>{due.length}</b> due now · <b>{fresh.length}</b> new cards · {Object.keys(srs).length} started · {deck.length} in the deck</p>
          <div className="ps-row">
            <button type="button" disabled={!due.length && !fresh.length} onClick={() => start('due')}>Start review (up to 20)</button>
            <button type="button" disabled={!fresh.length} onClick={() => start('new')}>Only new cards</button>
          </div>
          <p className="il-mute">Cards come from the jargon masterclass ({jargonModules.reduce((n, m) => n + m.rows.length, 0)} terms) and the interview bank. Read the front, answer in your head, then reveal.</p>
        </div>
      )}
      {session && card && (
        <div className="rv-card" aria-live="polite">
          <small>{i + 1} / {session.length} · {card.kind}</small>
          <h2>{card.front}</h2>
          {!show ? <button type="button" className="rv-show" onClick={() => setShow(true)}>Show answer</button> : (
            <>
              <div className="rv-back">{hi ? card.backHi : card.backEn}{card.ex && <p className="il-mute">Example: {card.ex}</p>}</div>
              <div className="rv-grades">
                <button type="button" onClick={() => grade(0)}>Missed it</button>
                <button type="button" onClick={() => grade(1)}>Shaky</button>
                <button type="button" onClick={() => grade(2)}>Knew it</button>
              </div>
            </>
          )}
        </div>
      )}
      {session && !card && (
        <div className="sv-card" role="status">
          <h2>Session done</h2>
          <p>{stats[2]} knew it · {stats[1]} shaky · {stats[0]} missed. Missed cards return in about 10 minutes, shaky ones tomorrow.</p>
          <div className="ps-row"><button type="button" onClick={() => setSession(null)}>Back</button><Link to="/saved">My saved</Link></div>
        </div>
      )}
    </div>
  );
}
