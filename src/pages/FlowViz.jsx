import { useEffect, useState } from 'react';

const T = {
  en: { how: 'How to read this diagram', play: '▶ Play walkthrough', pause: '❚❚ Pause', back: '← Back', next: 'Next →', reset: '↺ Restart', run: 'Walk through an example', step: 'Step', both: 'Side by side', only: 'Only', detail: 'In detail', pick: 'When to choose which' },
  hi: { how: 'Is diagram ko kaise padhein', play: '▶ Walkthrough chalao', pause: '❚❚ Roko', back: '← Peeche', next: 'Aage →', reset: '↺ Dobara shuru', run: 'Ek udaharan ke saath dekhein', step: 'Step', both: 'Dono saath', only: 'Sirf', detail: 'Poori detail', pick: 'Kab kaunsa chunein' },
};

export function FlowViz({ d, x, lang = 'en' }) {
  const L = T[lang] || T.en; const n = d.steps.length;
  const [i, setI] = useState(0); const [play, setPlay] = useState(false);
  useEffect(() => {
    if (!play) return;
    const t = setInterval(() => setI(v => { if (v >= n - 1) { setPlay(false); return v; } return v + 1; }), 3200);
    return () => clearInterval(t);
  }, [play, n]);
  const [label, short] = d.steps[i].split('::');
  const go = k => { setI(Math.max(0, Math.min(n - 1, k))); setPlay(false); };
  const onKey = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(i + 1); } if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(i - 1); } };
  return <div className="fviz">
    {x && x.intro && <p className="fv-intro"><b>{L.how}.</b> {x.intro}</p>}
    <ol className="fv-chain" role="tablist" aria-label={d.t} onKeyDown={onKey}>
      {d.steps.map((s, k) => <li key={k} className={k < i ? 'past' : k === i ? 'now' : ''}>
        <button type="button" role="tab" aria-selected={k === i} tabIndex={k === i ? 0 : -1} onClick={() => go(k)}><span>{k + 1}</span>{s.split('::')[0]}</button>
      </li>)}
    </ol>
    <div className="fv-panel" role="tabpanel" aria-live="polite">
      <h4><small>{L.step} {i + 1} / {n}</small>{label}</h4>
      {short && <p className="fv-short">{short}</p>}
      {x && x.steps && x.steps[i] && <p className="fv-long">{x.steps[i]}</p>}
    </div>
    <div className="fv-ctl">
      <button type="button" onClick={() => go(i - 1)} disabled={i === 0}>{L.back}</button>
      <button type="button" className="pri" onClick={() => { if (!play && i >= n - 1) setI(0); setPlay(p => !p); }}>{play ? L.pause : L.play}</button>
      <button type="button" onClick={() => go(i + 1)} disabled={i === n - 1}>{L.next}</button>
      <button type="button" onClick={() => go(0)} disabled={i === 0 && !play}>{L.reset}</button>
    </div>
    {x && x.run && <details className="fv-run"><summary>{L.run}</summary><p>{x.run}</p></details>}
  </div>;
}

export function CompareViz({ d, x, lang = 'en' }) {
  const L = T[lang] || T.en; const [sel, setSel] = useState('both');
  const col = (k, title, items) => <div className={(k === 'a' ? 'a' : 'b') + (sel === k ? ' sel' : '')} hidden={sel !== 'both' && sel !== k}>
    <h5>{title}</h5><ul>{items.map((t, j) => <li key={j}>{t}</li>)}</ul>
    {x && x[k] && (sel === k || sel === 'both') && <p className="cmp-when">{x[k]}</p>}
  </div>;
  return <div className="cviz">
    {x && x.intro && <p className="fv-intro"><b>{L.pick}.</b> {x.intro}</p>}
    <div className="cmp-tabs" role="group" aria-label={d.t}>
      <button type="button" aria-pressed={sel === 'both'} onClick={() => setSel('both')}>{L.both}</button>
      <button type="button" aria-pressed={sel === 'a'} onClick={() => setSel('a')}>{L.only} {d.a}</button>
      <button type="button" aria-pressed={sel === 'b'} onClick={() => setSel('b')}>{L.only} {d.b}</button>
    </div>
    <div className={'cmp' + (sel !== 'both' ? ' single' : '')}>
      {col('a', d.a, d.ai)}{sel === 'both' && <div className="vs">vs</div>}{col('b', d.b, d.bi)}
    </div>
  </div>;
}
