import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { exercises, rolePaths } from '../data/rolePaths.js';
import ProgressPanel from '../ProgressPanel.jsx';

import { companions } from '../data/lessonResources.js';
import { MENU } from '../TopNav.jsx';
import StudyReader from './StudyReader.jsx';
import './home.css';

const Reading = lazy(() => import('./HomeReading.jsx'));
const storageKey = 'home-path-v1';
function restore() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch { /* Use session state. */ }
  const state = { version: 2, role: saved?.role === 'engineer' ? 'engineer' : 'architect' };
  for (const [key, path] of Object.entries(rolePaths)) {
    const old = saved?.[key];
    const ids = path.lessons.map(l => l.id);
    const done = ids.filter(id => Array.isArray(old?.done) && old.done.includes(id));
    // The old homepage saved both default lessons even if neither was started.
    const untouched = !saved?.version && !done.length && !old?.stage &&
      old?.current === (key === 'architect' ? 'scope' : 'baseline');
    state[key] = {
      current: !untouched && ids.includes(old?.current) ? old.current : ids[0],
      stage: ids.includes(old?.current) && [1, 2, 3].includes(old.stage) && (old.stage !== 3 || done.includes(old.current)) ? old.stage : 0,
      done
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
  return <div className="rh-lab">
    <b>Mini lab · {architecture ? 'Size the token budget' : 'Explore recall and precision'}</b>
    <p>{architecture ? 'Each request makes two calls of 2,000 tokens each. The provider allows 12 million tokens per minute.' : 'Of 1,000 tickets, 20 are urgent. Keep 4 false alarms fixed and vary the number of urgent tickets detected.'}</p>
    <label>{architecture ? 'Requests per second' : 'True positives'} · <b>{value}</b>
      <input type="range" min={architecture ? 1 : 0} max={architecture ? 100 : 20} value={value} onChange={e=>setValue(+e.target.value)}/>
    </label>
    <output aria-live="polite">{architecture
      ? (value * 0.24).toFixed(2) + 'M tokens/min · ' + (value > 50 ? 'Over budget' : value === 50 ? 'At capacity' : 'Within budget')
      : 'Recall ' + value * 5 + '% · Precision ' + Math.round(100 * value / (value + 4)) + '% · Missed ' + (20-value)}</output>
    <small>{architecture ? 'Demand = requests/sec × 60 × calls/request × tokens/call.' : 'Recall = true positives / 20. Precision = true positives / all flagged tickets.'}</small>
  </div>;
}

const stages = ['Learn', 'Try it', 'Check', 'Recap'];

function Recall({ lesson, pass, retry }) {
  const [revealed, setRevealed] = useState(false);
  return <>
    <h3>{lesson.question}</h3>
    <p>Answer aloud before comparing your reasoning.</p>
    {!revealed ? <button className="rh-action" onClick={()=>setRevealed(true)}>Show model answer</button> : <>
      <p className="rh-lab">{lesson.why}</p>
      <button className="rh-action" onClick={pass}>I can explain this ✓</button>
      <button onClick={retry}>Review the lesson</button>
    </>}
  </>;
}

function Lesson({ lesson, role, stage, move, pass, next, select, open }) {
  const [miss, setMiss] = useState(null);
  const exercise = lesson.activity || exercises[lesson.id];
  const lab = lesson.source.startsWith('/lab/');
  const related = companions(lesson.id);
  return <>
    <ol className="rh-stages" aria-label="Lesson steps">
      {stages.map((label, i) => <li key={label} aria-current={stage === i ? 'step' : undefined}>
        {i < stage ? '✓' : i + 1} {label}
      </li>)}
    </ol>
    {stage === 0 && <>
      {lesson.steps && <div className="rh-flow">{lesson.steps.map(step => <span key={step}>{step}</span>)}</div>}
      <p>{lesson.example}</p>

      <button className="rh-action" onClick={() => move(1)}>Try the exercise →</button>
    </>}
    {stage === 1 && <>
      {exercise ? <div className="rh-lab">
        <b>{exercise[0]}</b>
        <p>{exercise[1]}</p>
        {lab && <button className="rh-source" onClick={()=>open(lesson.source)}>Run interactive lab</button>}
        <details><summary>Compare your approach</summary><p>{exercise[2]}</p></details>
      </div> : <Experiment role={role}/>}
      <button className="rh-action" onClick={() => move(2)}>Check my understanding →</button>
    </>}
    {stage === 2 && !lesson.options && <Recall lesson={lesson} pass={pass} retry={()=>move(0)}/>}
    {stage === 2 && lesson.options && <>
      <h3>{lesson.question}</h3>
      {lesson.options.map((item, i) => <button key={item} className="rh-option" aria-pressed={miss === i}
        onClick={() => i === lesson.correct ? pass() : setMiss(i)}>
        <b>{'ABC'[i]}</b>{item}
      </button>)}
      <div role="status">{miss !== null && <p><strong>Try again. </strong>{lesson.why}</p>}</div>
    </>}
    {stage === 3 && <>
      <h3>{next ? 'Lesson complete.' : 'You completed the path!'}</h3>
      <p>{lesson.why}</p>
      <p><b>Explain it aloud</b> · {lesson.prompt}</p>
      {lesson.mission && <details><summary>Extra challenge</summary><p>{lesson.mission}</p></details>}
      {next ? <button className="rh-action" onClick={() => select(next.id)}>Next · {next.title} →</button>
        : <p>Use the outline to review a lesson or choose the other role above.</p>}
    </>}
    {stage > 0 && <button className="rh-back" onClick={() => { setMiss(null); move(stage - 1); }}>← Back</button>}
    <details className="rh-related">
      <summary>Go deeper · {1+related.length} {related.length ? 'resources' : 'resource'}</summary>
      <button className="rh-source" onClick={()=>open(lesson.source)}>{lab ? 'Run interactive lab' : 'Study the full lesson'}</button>
      {related.map(r=><button key={r.source} className="rh-source" onClick={()=>open(r.source)}>{r.title}</button>)}
    </details>
  </>;
}

function Reference({ chapter, show }) {
  const [open, setOpen] = useState(false);
  return <details className="rh-extra" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Optional reading and question bank</summary>
    {open && <select aria-label="Explore site content" value="" onChange={e=>show(e.target.value)}>
      <option value="" disabled>Explore full courses, labs and notes here…</option>
      {MENU.map(group=><optgroup key={group.id} label={group.label}>
        {group.items.filter(([url])=>url!=='/ask').map(([url,title])=><option value={url} key={url}>{title}</option>)}
      </optgroup>)}
    </select>}
    {open && <Suspense fallback={<p>Loading reading…</p>}><Reading chapter={chapter}/></Suspense>}
  </details>;
}

export default function Home() {
  const [state, setState] = useState(restore);
  const [temporary, setTemporary] = useState(false);
  const heading = useRef(null);
  const [source, show] = useState('');
  const [filter, setFilter] = useState('');
  useEffect(()=>{
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { setTemporary(true); }
  },[state]);
  const { role } = state;
  const path = rolePaths[role];
  const { current, done, stage } = state[role];
  const index = path.lessons.findIndex(l=>l.id===current);
  const lesson = path.lessons[index];
  const unit = path.modules.find(m=>m.lessons.includes(lesson));
  const query = filter.trim().toLowerCase();
  const matches = l => [l.title,l.example,l.question,...companions(l.id).map(c=>c.title)].join(' ').toLowerCase().includes(query);
  const moduleMatches = m => (m.title+' '+m.level).toLowerCase().includes(query);
  const update = patch => setState(prev=>({...prev,[role]:{...prev[role],...patch}}));
  const outline = useRef(null);
  function select(id) {
    outline.current.open = false;
    setFilter('');
    move(0, {current:id});
  }
  function move(stage, extra = {}) {
    update({stage, ...extra});
    heading.current.focus({preventScroll:true});
    heading.current.scrollIntoView({block:'start'});
  }
  const next = [...path.lessons.slice(index+1), ...path.lessons.slice(0,index)].find(l=>!done.includes(l.id));
  return <div className="rh">
    <header className="rh-head">
      <div>
        <div className="rh-label">AI interview prep</div>
        <h1>Your learning path</h1>
        <div className="rh-roles" role="group" aria-label="Choose your role">
          {Object.entries(rolePaths).map(([key,p])=><button key={key} aria-pressed={role===key} onClick={()=>{setFilter('');setState(prev=>({...prev,role:key}));}}>{p.name}</button>)}
        </div>
        <p>{path.goal}</p>
      </div>
      <Blueprint/>
    </header>
    <div className="rh-progress">
      <button onClick={()=>{
        outline.current.open=true;
        outline.current.querySelector('summary').focus();
        outline.current.scrollIntoView({block:'start'});
      }}>View {path.modules.length} modules ↓</button>
      <progress value={done.length} max={path.lessons.length} aria-label="Lessons completed"/>
      <small>{done.length}/{path.lessons.length} complete</small>
    </div>
    <section className="rh-lesson">
      <div className="rh-module">{unit.level} · {unit.title}</div>
      <div className="rh-label">Lesson {index+1} of {path.lessons.length} · {lesson.minutes} min {done.includes(current) && ' · Complete'}</div>
      <h2 ref={heading} tabIndex={-1}>{lesson.title}</h2>
      <Lesson key={role+current} open={show} role={role} lesson={lesson} stage={stage} move={move} next={next} select={select}
        pass={() => move(3, {done: done.includes(current) ? done : [...done, current]})}/>
    </section>
    <details className="rh-outline" ref={outline} key={role}>
      <summary>Course outline · {done.length} of {path.lessons.length} complete</summary>

      <input type="search" placeholder="Find a lesson or module" aria-label="Search course outline" value={filter} onChange={e=>setFilter(e.target.value)}/>
      {!path.modules.some(m=>moduleMatches(m)||m.lessons.some(matches)) && <p role="status">No lessons found. Try a shorter phrase.</p>}
      {path.modules.map((m,i)=>{
        const rows = moduleMatches(m) ? m.lessons : m.lessons.filter(matches);
        if (!rows.length) return null;
        return <details key={m.title+current} open={!!filter || m===unit} className="rh-unit">
          <summary>{i+1}. {m.title} <small>{m.level} · {m.lessons.filter(l=>done.includes(l.id)).length}/{m.lessons.length}</small></summary>
          <ol>{rows.map(l=><li key={l.id}><button aria-current={current===l.id?'step':undefined} onClick={()=>select(l.id)}>
            <span>{done.includes(l.id)?<span aria-label="Completed">✓</span>:path.lessons.indexOf(l)+1}</span>{l.title}
          </button></li>)}</ol>
        </details>;
      })}
    </details>
    <Reference key={role+current} chapter={lesson.chapter} show={show}/>
    {source && <StudyReader source={source} onClose={()=>show('')}/>}
    <small>{temporary?'Progress lasts for this session.':'Your place is saved automatically in this browser.'}</small>
    <ProgressPanel collapsible/>
  </div>;
}
