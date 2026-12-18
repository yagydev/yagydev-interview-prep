import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sec, Code, Dia, Slider } from './InferenceLab.jsx';
import chapters from '../data/book-topics/t43.json';
import { experiments } from '../data/pythonLab.js';
import './PythonLab.css';

const groups = chapters[43].groups;
const topics = groups.flatMap(group => group.items);
const saved = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const store = (key, value) => { try { localStorage.setItem(key, value); } catch {} };

function flow(topic, spec) {
  const lines = ['flowchart TD'];
  topic.route.forEach((label, i) => {
    const from = i === spec.stage ? 'gate -->|Yes| ' : i ? 's' + (i-1) + ' --> ' : '';
    lines.push(from + 's' + i + '["' + label + '"]' + (i >= spec.stage ? ':::normalPath' : ''));
    if (i + 1 === spec.stage) lines.push('s' + i + ' --> gate{"' + spec.decision + '"}');
  });
  lines.push('gate -->|No| alternate["' + spec.alternate + '"]:::alternatePath');
  return lines.join('\n');
}

function Simulation({ topic, t }) {
  const spec = experiments[topic.id];
  const initial = () => spec.controls.map(c => c.at(-1));
  const [values, setValues] = useState(initial);
  const [pass, metric, message] = spec.run(...values);
  const change = (index, value) => setValues(prev => prev.map((x,i) => i === index ? value : x));
  const path = pass ? topic.route : [...topic.route.slice(0, spec.stage), spec.alternate];
  return <div className={'py-experiment ' + (pass ? 'py-normal' : 'py-alternate')}>
    <Dia id={topic.id} code={flow(topic, spec)} cap={t('The highlighted branch follows your inputs.', 'Highlighted branch aapke inputs se badalti hai.')} />
    <div className="il-card">
      <h3>{t('Try the flow', 'Flow chala kar dekho')}</h3>
      {spec.controls.map(([en, hi, min, max], i) => typeof min === 'boolean'
        ? <label key={i} className="il-tog"><input type="checkbox" checked={values[i]} onChange={e => change(i,e.target.checked)} />{t(en,hi)}</label>
        : <Slider key={i} label={t(en, hi)} min={min} max={max} v={values[i]} set={v => change(i,v)} />)}
      <div className="py-result" aria-live="polite">
        <strong>{metric}</strong>
        <p>{t(message[0], message[1])}{message.length > 2 && <b> · {message[2]}</b>}</p>
        <small>{path.join(' → ')}</small>
      </div>
      <button type="button" className="ghost" onClick={() => setValues(initial())}>{t('Reset inputs', 'Inputs reset karo')}</button>
    </div>
  </div>;
}

function PythonTopic({topic, hi, t, done, toggle}) {
  const lesson = hi ? topic.hi : topic.en;
  return <Sec id={topic.id} n={topic.id.toUpperCase()} title={topic.name.split(' · ')[1]} lead={lesson.summary}>
    <div className="il-note"><b>{t('Architect briefing', 'Architect briefing')}</b><p>{lesson.design}</p></div>
    <div className="il-story"><b>{lesson.story_title}</b><p>{lesson.story}</p></div>
    <p>{lesson.bank}</p>
    <Simulation topic={topic} t={t} />
    <div className="il-grid2">
      <div className="il-card"><h3>{t('Key ideas', 'Mukhya baatein')}</h3><p>{lesson.understand}</p>
        <ul className="il-ul">{lesson.points.map(point => <li key={point}>{point}</li>)}</ul>
      </div>
      <div className="il-card"><h3>{t('Worked example', 'Numbers ke saath example')}</h3><p>{lesson.example}</p>
        <p><b>{t('Use it for', 'Kab use karein')} · </b>{lesson.pick}</p>
        <p><b>{t('Avoid', 'Kis se bachein')} · </b>{lesson.skip}</p>
      </div>
    </div>
    <h3>{t('Python code sketch', 'Python code ka example')}</h3>
    <Code lang="Python" c={topic.code} />
    <div className="il-card">
      <h3>{t('What can go wrong?', 'Kya galat ho sakta hai?')}</h3>
      {lesson.failures.map(f => <details key={f.n}><summary>{f.n}</summary><p>{f.r}</p></details>)}
    </div>
    <div className="il-card">
      <h3>{t('Architect interview', 'Architect interview ka sawaal')}</h3>
      <p>{lesson.question}</p><details><summary>{t('Reveal the answer', 'Jawab dekho')}</summary><p>{lesson.answer}</p></details>
    </div>
    <div className="il-card">
      <h3>{t('Hands-on assignment', 'Khud try karo')}</h3><p>{lesson.lab}</p>
      <label className={'il-chk' + (done ? ' on' : '')}><input type="checkbox" checked={done} onChange={toggle} />
        {t('I completed this exercise', 'Maine yeh exercise poori ki')}</label>
      <p className="il-mute">{topic.refs.map(url => <a key={url} href={url} target="_blank" rel="noreferrer">{new URL(url).hostname} ↗ </a>)}</p>
    </div>
  </Sec>;
}

export default function PythonLab() {
  const [hi, setHi] = useState(() => saved('labs-lang') !== 'en');
  const [done, setDone] = useState(() => topics.filter(x => saved('python-lab-' + x.id) === '1').map(x => x.id));
  const t = (en, h) => hi ? h : en;
  function toggle(id) {
    const checked = !done.includes(id);
    store('python-lab-' + id, checked ? '1' : '0');
    setDone(checked ? [...done, id] : done.filter(x => x !== id));
  }
  return <div className="wrap il py-lab" lang={hi ? 'hi-Latn' : 'en'}>
    <div className="crumb"><Link to="/">Home</Link> › <Link to="/book/43-python-ai-orchestration">Chapter 43</Link> › Python lab</div>
    <header className="il-hero">
      <small>PY01–PY25 · {t('Chapter 43', 'Chapter 43')}</small>
      <h1 className="page">Python AI orchestration</h1>
      <div className="il-tabs" role="group" aria-label="Language">
        {['Hinglish','English'].map((label,i) => <button key={label} type="button" aria-pressed={hi === !i} className={hi === !i ? 'on' : ''}
          onClick={() => { setHi(!i); store('labs-lang', i ? 'en' : 'hi'); }}>{label}</button>)}
      </div>
      <p className="lead">{t('Follow a settlement investigation from its first Python request to a production rollout. Change inputs to see where the workflow branches and why.', 'Settlement investigation ko pehli Python request se production rollout tak dekho. Inputs badal kar samjho ki workflow kahan aur kyun badalta hai.')}</p>
      <p className="il-mute">{t('The cases and numbers are illustrative. Simulations run locally. Python snippets are for practice.', 'Cases aur numbers examples hain. Simulations browser mein chalte hain. Python snippets practice ke liye hain.')}</p>
      <p>{t('Assignments completed', 'Poori hui exercises')} · {done.length}/{topics.length}</p>
      <div className="il-meter"><i style={{width: 100 * done.length / topics.length + '%'}} /></div>
      <nav className="il-toc" aria-label="Modules">{groups.map(g => <a key={g.id} href={'#'+g.items[0].id}>{hi ? g.title_hi : g.title}</a>)}</nav>
    </header>
    {groups.map(group => <div key={group.id}>
      <h2 className="sec">{hi ? group.title_hi : group.title}</h2>
      <nav className="il-toc" aria-label={group.title}>{group.items.map(item => <a key={item.id} href={'#'+item.id}>{item.name}</a>)}</nav>
      {group.items.map(topic => <PythonTopic key={topic.id} topic={topic} t={t} hi={hi} done={done.includes(topic.id)} toggle={() => toggle(topic.id)} />)}
    </div>)}
  </div>;
}
