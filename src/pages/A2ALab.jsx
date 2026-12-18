import cases from '../data/a2aCases.json';
import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import Markdown from 'react-markdown';
import gfm from 'remark-gfm';
import { Dia, Sec, Slider } from './InferenceLab.jsx';
import { sections } from '../data/a2a.js';

function Assignment({ node }) {
  const key = 'a2a-assignment-' + node.position.start.line;
  const [done, setDone] = useState(() => {
    try { return localStorage.getItem(key) === 'true'; } catch { return false; }
  });
  return <input type="checkbox" checked={done}
    onChange={e => {
      setDone(e.target.checked);
      try { localStorage.setItem(key, String(e.target.checked)); } catch {}
    }} />;
}

const components = {
  li({ node, children }) {
    if (!node.properties.className?.includes('task-list-item')) return <li>{children}</li>;
    return <li><label><Assignment node={node} />{children}</label></li>;
  },
  input: () => null,
  pre({ children, node }) {
    const code = node.children[0];
    return code.properties.className?.includes('language-mermaid')
      ? <Dia code={code.children[0].value} id="a2a" />
      : <pre className="il-code">{children}</pre>;
  },
  table: ({ children }) => <div style={{ overflowX: 'auto' }}><table>{children}</table></div>
};

const Reading = memo(function Reading({ body, hi }) {
  const text = body.split('\n').map(line => {
    const [original, english] = line.split(' ||EN|| ');
    return hi ? original : english ?? original;
  }).join('\n');
  return <Markdown remarkPlugins={[gfm]} components={components}>{text}</Markdown>;
});

function Scenario({ number, hi, t }) {
  const [step, setStep] = useState(0);
  const [story, first, second, ...outcomes] = cases[number][hi ? 1 : 0];
  const stages = [t('Starting point', 'Shuruaat'), first, second];
  return <>
    <div className="il-story"><b>{t('Real-world example', 'Real-world kahani')}</b><p>{story}</p></div>
    <div className="il-card">
      <h3>{t('Run the simulation', 'Simulation chala kar dekho')}</h3>
      <p className="il-mute">{t('Change one condition at a time. Turn it off to compare the previous outcome.', 'Ek baar mein ek condition badlo. Pichhla result dekhne ke liye use off karo.')}</p>
      {[first, second].map((label, i) => <label className="il-tog" key={i}>
        <input type="checkbox" disabled={step < i} checked={step > i}
          onChange={e => setStep(e.target.checked ? i + 1 : i)} /> {label}
      </label>)}
      <div aria-live="polite" aria-atomic="true">
        <p className="il-mute">{stages.slice(0, step + 1).join(' → ')}</p>
        <p><b>{t('Outcome', 'Nateeja')} · {step + 1}/3</b> {outcomes[step]}</p>
      </div>
      <div className="il-chips2">
        <button type="button" onClick={() => setStep((step + 1) % 3)}>
          {step === 2 ? t('Start over', 'Phir se shuru karo') : t('Next step →', 'Agla step →')}
        </button>
      </div>
    </div>
  </>;
}

function Exercise({ n, t, hi }) {
  const [dependent, setDependent] = useState(false);
  const [values, setValues] = useState(n === 35 ? [4, 3] : [3, 8, 5]);
  const [choice, choose] = useState(null);
  if (n === 15 || n === 35) {
    const timing = n === 15;
    const [a,b,c] = values;
    const duration = Math.max(dependent ? a+b : Math.max(a,b), c);
    return <div className="il-card">
      <h3>{timing ? t('Find the critical path','Critical path nikalo') : t('Count the model calls','Model calls gino')}</h3>
      {(timing ? ['Payment','Fraud','Compliance'] : ['Agents',t('Calls per agent','Har agent ki calls')]).map((label,i) =>
        <Slider key={label} label={label} min={1} max={20} unit={timing ? ' s' : ''} v={values[i]}
          set={v => setValues(values.map((x,j) => i === j ? v : x))} />)}
      {timing ? <>
        <label className="il-tog"><input type="checkbox" checked={dependent} onChange={e => setDependent(e.target.checked)} />
          {t('Fraud needs payment evidence first','Fraud ko pehle payment evidence chahiye')}</label>
        <p><b>{a+b+c}s → {duration}s</b> · {((1-duration/(a+b+c))*100).toFixed(2)}% {t('less time in ideal conditions','kam time, ideal conditions mein')}</p>
      </> : <p>{a} × {b} + 2 (planning + aggregation) = <b>{a*b+2} calls</b> · ${(a*b+2)*50}/month (10,000 workflows at $0.005 per call)</p>}
    </div>;
  }
  const quiz = {
    8: [t('The model found an unknown endpoint. What comes first?', 'Model ko unknown endpoint mila. Pehle kya karoge?'),
      hi ? ['Payment data bhejo','Registry aur authorization check karo'] : ['Send payment data','Check registry and authorization'], 1,
      t('A skill description cannot grant access to customer records.', 'Skill description se customer records ka access nahi milta.')],
    12: [t('The fraud task needs input. What should the client do?', 'Fraud task ko input chahiye. Client kya kare?'),
      hi ? ['Evidence ke saath resume karo','Duplicate task banao','Report publish karo'] : ['Resume with the requested evidence','Create a duplicate task','Publish the report'], 0,
      t('Keep the task reference and verify the final artifact before reporting.', 'Task reference rakho aur report se pehle final artifact verify karo.')],
    32: [t('The connection dropped after submission. What now?', 'Submit karne ke baad connection toot gaya. Ab kya?'),
      hi ? ['Seedha retry karo','Task status reconcile karo'] : ['Retry blindly','Reconcile task status'], 1,
      t('A timeout leaves the remote outcome unknown. Check the existing task first.', 'Timeout ke baad remote result unknown hai. Pehle existing task check karo.')]
  }[n];
  if (!quiz) return null;
  const [question, options, correct, why] = quiz;
  return <div className="il-card"><h3>{question}</h3><div className="il-chips2">
    {options.map((x,i) => <button key={x} aria-pressed={choice === i} className={choice === i ? 'on' : ''} onClick={() => choose(i)}>{x}</button>)}
  </div>{choice !== null && <p role="status"><b>{choice === correct ? t('Correct.','Sahi.') : t('Try again.','Phir try karo.')}</b> {why}</p>}</div>;
}

export default function A2ALab() {
  const [hi, setHi] = useState(() => { try { return localStorage.getItem('labs-lang') !== 'en'; } catch { return true; } });
  const t = (en,h) => hi ? h : en;
  return <div className="wrap il" lang={hi ? 'hi-Latn' : 'en'} style={{overflowWrap:'anywhere'}}>
    <div className="crumb"><Link to="/">Home</Link> › Agent-to-agent delegation lab</div>
    <header className="il-hero">
      <small>AI06 · AI System Design Masterclass · Principal Architect</small>
      <h1 className="page">Agent-to-Agent Delegation (A2A)</h1>
      <div className="il-tabs" role="group" aria-label="Language">
        {['Hinglish','English'].map((label,i) => <button key={label} aria-pressed={hi === !i} className={hi === !i ? 'on' : ''}
          onClick={() => { setHi(!i); try { localStorage.setItem('labs-lang', i ? 'en' : 'hi'); } catch {} }}>{label}</button>)}
      </div>
      <p className="lead">{t('A $2 million payment is on hold. Delegate the investigation across three teams and verify their evidence before reporting.', '$2 million ka payment hold par hai. Teen teams ko investigation delegate karo aur report se pehle evidence verify karo.')}</p>
      <p className="il-mute">Fictional banking scenario · Illustrative code, costs and design decisions · <Link to="/lab/multi-agent">Previous: AI05 Multi-agent orchestration</Link></p>
      <nav className="il-toc" aria-label="Sections">{sections.map(({id,title}) =>
        <button key={id} onClick={() => document.getElementById(id)?.scrollIntoView({behavior:'smooth'})}>{title}</button>)}</nav>
    </header>
    {sections.map(({id,title,body,number},i) => <Sec key={id} id={id} n={i+1} title={title}>
      <Scenario number={number} hi={hi} t={t} />
      <Exercise n={number} t={t} hi={hi} />
      {title.startsWith('Principal AI Architect') ? body.split(/^### /m).filter(q => q.trim()).map(q =>
        <details className="il-card" key={q}><summary style={{cursor:'pointer'}}>{q.split('\n')[0]}</summary>
          <Reading body={q.slice(q.indexOf('\n'))} hi={hi} />
        </details>) : <Reading body={body} hi={hi} />}
    </Sec>)}
  </div>;
}
