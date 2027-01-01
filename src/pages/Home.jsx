import { Link } from 'react-router-dom';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { exercises, rolePaths } from '../data/rolePaths.js';
import ProgressPanel from '../ProgressPanel.jsx';

import { companions } from '../data/lessonResources.js';
import { MENU } from '../TopNav.jsx';
import StudyReader from './StudyReader.jsx';
import { LearningTree, Concept } from './LearningTree.jsx';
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
      {lesson.learn ? <>
        <p>{lesson.learn.lead}</p>
        <div className="rh-table"><table>
          <thead><tr>{lesson.learn.head.map(h => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{lesson.learn.rows.map(r => <tr key={r[0]}>{r.map((c, i) => i ? <td key={i}>{c}</td> : <th scope="row" key={i}>{c}</th>)}</tr>)}</tbody>
        </table></div>
        <p className="rh-tip"><b>Interview tip.</b> {lesson.learn.tip}</p>
        <p>{lesson.learn.task}</p>
        <details><summary>Read the full explanation</summary><p>{lesson.example}</p></details>
      </> : <p>{lesson.example}</p>}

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
  const [concepts, setConcepts] = useState({});
  const [selected, setSelected] = useState(null);
  useEffect(()=>{
    import('../dataBook.js').then(({bookTopics})=>{
      setConcepts(Object.fromEntries(Object.entries(bookTopics).map(([chapter,data])=>
        [chapter,data.groups.flatMap(g=>g.items)])));
    }).catch(()=>setConcepts(null));
  },[]);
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
  const topics = concepts?.[lesson.chapter] || [];
  const concept = topics.find(c=>c.id===selected);
  const update = patch => setState(prev=>({...prev,[role]:{...prev[role],...patch}}));
  function select(id, topic = null) {
    setSelected(topic);
    move(id===current ? stage : 0, {current:id});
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
          {Object.entries(rolePaths).map(([key,p])=><button key={key} aria-pressed={role===key} onClick={()=>{setSelected(null);setState(prev=>({...prev,role:key}));}}>{p.name}</button>)}
        </div>
        <p>{path.goal}</p>
        <Link to="/agent-flows" className="rh-flow">▶ Explore animated agent flows →</Link>
      </div>
      <div className="rh-progress">
        <span>{path.modules.length} topics · {done.length}/{path.lessons.length} lessons complete</span>
        <progress value={done.length} max={path.lessons.length} aria-label="Lessons completed"/>
      </div>
    </header>
    <div className="lt-layout">
    <LearningTree key={role} path={path} lesson={lesson} done={done} concepts={concepts || {}} selected={selected} select={select}/>
    <div className="lt-main">
    <section className="rh-lesson">
      <div className="rh-module">{unit.level} › {unit.title}{concept && <> › {lesson.title} › <b>{concept.name}</b> <small>(subtopic)</small></>}</div>
      <div className="rh-label">Lesson {index+1} of {path.lessons.length} · {lesson.minutes} min {done.includes(current) && ' · Complete'}</div>
      <h2 ref={heading} tabIndex={-1}>{concept?.name || lesson.title}</h2>
      {concept && <Concept key={concept.id} item={concept} back={()=>select(current)}/>}
      <div hidden={!!concept}>
      <Lesson key={role+current} open={show} role={role} lesson={lesson} stage={stage} move={move} next={next} select={select}
        pass={() => move(3, {done: done.includes(current) ? done : [...done, current]})}/>
      </div>
    </section>
    {!concepts && <p role="status">Related topics could not load. Refresh to try again.</p>}
    {topics.length>0 && <section className="lt-related">
      <h3>Related subtopics</h3>
      <div>{topics.map(c=><button key={c.id} aria-pressed={c.id===selected} onClick={()=>select(current,c.id)}>
        <strong>{c.name}</strong><span>{c.tag}</span>{c.id===selected && <em className="lt-here">You are here</em>}
      </button>)}</div>
    </section>}
    <Reference key={role+current} chapter={lesson.chapter} show={show}/>
    {source && <StudyReader source={source} onClose={()=>show('')}/>}
    <small>{temporary?'Progress lasts for this session.':'Your place is saved automatically in this browser.'}</small>
    <ProgressPanel collapsible/>
    </div>
    </div>
  </div>;
}
