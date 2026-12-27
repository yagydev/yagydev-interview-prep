import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { exercises, rolePaths } from '../data/rolePaths.js';
import ProgressPanel from '../ProgressPanel.jsx';
import './home.css';

const Reading = lazy(() => import('./HomeReading.jsx'));
const storageKey = 'home-path-v1';
function restore() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch { /* Use session state. */ }
  const state = { role: saved?.role === 'engineer' ? 'engineer' : 'architect' };
  for (const [key, path] of Object.entries(rolePaths)) {
    const old = saved?.[key];
    const ids = path.lessons.map(l => l.id);
    state[key] = {
      current: ids.includes(old?.current) ? old.current : ids[0],
      done: ids.filter(id => Array.isArray(old?.done) && old.done.includes(id))
    };
  }
  return state;
}

function Blueprint() {
  return <svg className="rh-art" viewBox="0 0 390 200" aria-hidden="true">
    <defs>
      <pattern id="rh-grid" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M0 11 22 0 44 11 22 22Z" fill="none" stroke="#8fb6bd" opacity=".19"/></pattern>
      <linearGradient id="rh-glass" x2="1" y2="1"><stop stopColor="#c5ffed"/><stop offset="1" stopColor="#4cbba9"/></linearGradient>
    </defs>
    <rect width="390" height="200" fill="url(#rh-grid)"/>
    <g fill="none" stroke="#8ce1cb" strokeWidth="1.5"><path d="M29 97 84 124 144 94M343 132 297 109 237 139M96 39 136 59M344 45 292 71 248 49"/></g>
    {[[29,97],[343,132],[96,39],[344,45]].map(([x,y])=><circle key={x} cx={x} cy={y} r="5" fill="#ffb36d" stroke="#162e37" strokeWidth="2"/>)}
    {[125,92,59].map((y,i)=><g key={y} transform={'translate(198 '+y+')'} stroke="#a9eddd" strokeLinejoin="round">
      <path d="M-99 0 0 49 99 0V13L0 62 -99 13Z" fill="#204e54"/>
      <path d="M0 49V62L99 13V0Z" fill="#286c69"/>
      <path d="M-99 0 0 -49 99 0 0 49Z" fill={i===2?'url(#rh-glass)':'#388a84'}/>
      <path d="M-78 16l14 7m6 3 5 2" stroke="#ffc58a" strokeWidth="3"/>
    </g>)}
    <g fill="#154348">{[-1,0,1].flatMap(i=>[-1,0,1].map(j=><path key={i+','+j} transform={'translate('+(198+19*(i-j))+' '+(59+9.5*(i+j))+')'} d="M-15 0 0 -7.5 15 0 0 7.5Z" fill={i===0&&j===0?'#ff994c':undefined}/>))}</g>
  </svg>;
}

function Experiment({ role }) {
  const architecture = role === 'architect';
  const [value, setValue] = useState(architecture ? 40 : 16);
  return <details className="rh-lab">
    <summary>Mini lab · {architecture ? 'Size the token budget' : 'Explore recall and precision'}</summary>
    <p>{architecture ? 'Each request makes two calls of 2,000 tokens each. The provider allows 12 million tokens per minute.' : 'Of 1,000 tickets, 20 are urgent. Keep 4 false alarms fixed and vary the number of urgent tickets detected.'}</p>
    <label>{architecture ? 'Requests per second' : 'True positives'} · <b>{value}</b>
      <input type="range" min={architecture ? 1 : 0} max={architecture ? 100 : 20} value={value} onChange={e=>setValue(+e.target.value)}/>
    </label>
    <output aria-live="polite">{architecture
      ? (value * 0.24).toFixed(2) + 'M tokens/min · ' + (value > 50 ? 'Over budget' : value === 50 ? 'At capacity' : 'Within budget')
      : 'Recall ' + value * 5 + '% · Precision ' + Math.round(100 * value / (value + 4)) + '% · Missed ' + (20-value)}</output>
    <small>{architecture ? 'Demand = requests/sec × 60 × calls/request × tokens/call.' : 'Recall = true positives / 20. Precision = true positives / all flagged tickets.'}</small>
  </details>;
}

function Lesson({ lesson, role, complete, advance, saved, last }) {
  const [mode, setMode] = useState('Lesson');
  const [answer, setAnswer] = useState(null);
  const correct = answer === lesson.correct;
  return <>
    <div className="rh-tabs" role="group" aria-label="Study mode">
      {['Lesson','Practice','Deep dive'].map(m=><button key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{m}</button>)}
    </div>
    {mode === 'Lesson' && <>
      <div className="rh-flow">{lesson.steps.map(step=><span key={step}>{step}</span>)}</div>
      <p>{lesson.example}</p>
      {exercises[lesson.id] ? <div className="rh-lab">
        <b>{exercises[lesson.id][0]}</b>
        <p>{exercises[lesson.id][1]}</p>
        <details><summary>Compare your approach</summary><p>{exercises[lesson.id][2]}</p></details>
      </div> : <Experiment role={role}/>}
      <button className="rh-action" onClick={()=>setMode('Practice')}>Try the question →</button>
    </>}
    {mode === 'Practice' && <>
      <h3>{lesson.question}</h3>
      {lesson.options.map((item,i)=><button key={item} className="rh-option" aria-pressed={answer===i} onClick={()=>{
        setAnswer(i);
        if (i===lesson.correct && !complete) saved();
      }}><b>{'ABC'[i]}</b>{item}</button>)}
      <div role="status">{answer!==null && <p><strong>{correct?'Correct. ':'Try again. '}</strong>{lesson.why}</p>}</div>
      {correct && <p><b>Explain it aloud</b> · {lesson.prompt}</p>}
      {correct && (last ? <b>Path complete. Revisit any lesson to practise again.</b> : <button className="rh-action" onClick={advance}>Next lesson →</button>)}
    </>}
    {mode === 'Deep dive' && <Suspense fallback={<p>Loading reading…</p>}><Reading chapter={lesson.chapter}/></Suspense>}
  </>;
}

export default function Home() {
  const [state, setState] = useState(restore);
  const [temporary, setTemporary] = useState(false);
  const heading = useRef(null);
  useEffect(()=>{
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { setTemporary(true); }
  },[state]);
  const { role } = state;
  const path = rolePaths[role];
  const { current, done } = state[role];
  const index = path.lessons.findIndex(l=>l.id===current);
  const lesson = path.lessons[index];
  const update = patch => setState(prev=>({...prev,[role]:{...prev[role],...patch}}));
  function select(id) {
    update({current:id});
    heading.current.focus({preventScroll:true});
    heading.current.scrollIntoView({block:'start'});
  }
  const next = path.lessons.slice(index+1).concat(path.lessons.slice(0,index)).find(l=>!done.includes(l.id));
  return <div className="rh">
    <header className="rh-head">
      <div>
        <div className="rh-label">AI interview prep</div>
        <h1>Your learning path</h1>
        <div className="rh-roles" role="group" aria-label="Choose your role">
          {Object.entries(rolePaths).map(([key,p])=><button key={key} aria-pressed={role===key} onClick={()=>setState(prev=>({...prev,role:key}))}>{p.name}</button>)}
        </div>
        <p>{path.goal}</p>
      </div>
      <Blueprint/>
    </header>
    <div className="rh-grid">
      <section className="rh-outline" aria-label="Learning path">
        <div><b>Course outline</b><span>{done.length} / {path.lessons.length} passed</span></div>
        <progress value={done.length} max={path.lessons.length} aria-label="Lessons passed"/>
        <select aria-label="Choose lesson" value={current} onChange={e=>update({current:e.target.value})}>
          {path.lessons.map((l,i)=><option key={l.id} value={l.id}>{i+1}. {l.title}{done.includes(l.id)?' ✓':''}</option>)}
        </select>
        <ol>{path.lessons.map((l,i)=><li key={l.id}><button aria-current={current===l.id?'step':undefined} onClick={()=>select(l.id)}>
          <span>{done.includes(l.id)?<span aria-label="Passed">✓</span>:i+1}</span>{l.title}
        </button></li>)}</ol>
        <small>{temporary?'Progress lasts for this session.':'Progress saved in this browser.'}</small>
      </section>
      <section className="rh-lesson">
        <div className="rh-label">Lesson {index+1} of {path.lessons.length} · {lesson.minutes} min {done.includes(current)&&' · Passed'}</div>
        <h2 ref={heading} tabIndex={-1}>{lesson.title}</h2>
        <Lesson key={current} role={role} lesson={lesson} complete={done.includes(current)} saved={()=>update({done:[...done,current]})} last={!next} advance={()=>select(next.id)}/>
      </section>
    </div>
    <ProgressPanel/>
  </div>;
}
