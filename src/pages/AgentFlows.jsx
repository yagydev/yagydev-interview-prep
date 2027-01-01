import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { flows } from '../data/agentFlows.js';
import { platform, improvements } from '../data/platformScenarios.js';
import { ragFlows } from '../data/ragFlows.js';
import './agentFlows.css';
import ArchitectureViews, { views } from './ArchitectureViews.jsx';

const icons = {
  person:'M5 21v-2a7 5 0 0 1 14 0v2 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  agent:'M4 7h16v13H4z M12 7V3m-2 0h4M9 12v2m6-2v2M1 12v4m22-4v4',
  storage:'M3 6c0-5 18-5 18 0s-18 5-18 0v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
  server:'M3 3h18v7H3zM3 14h18v7H3zM7 6v1m0 10v1',
  queue:'M3 5h18M3 12h14M3 19h10',
  check:'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM8 12l3 3 5-6',
  code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',
  play:'M6 4l13 8-13 8z', pause:'M8 5v14M16 5v14', back:'M15 5l-7 7 7 7', next:'M9 5l7 7-7 7',
  restart:'M3 10a9 9 0 1 1 2 8M3 4v6h6'
};
function Icon({name}) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]}/></svg>;
}
function symbol(label) {
  if (/agent|Coordinator|Model|model|Planner|Synthesis/i.test(label)) return 'agent';
  if (/index|store|log|Directory|Search|Index|Memory|Graph|Sources|Chunks|Retriev|search/.test(label)) return 'storage';
  if (/gate|Grader|Verifier|Critique|check/.test(label)) return 'check';
  if (/server|API/.test(label)) return 'server';
  if (/Question|Follow-up|Answer|Draft|Revision|Context|Citations/.test(label)) return 'file';
  return ({Employee:'person',Parser:'file','Event queue':'queue'})[label] || 'code';
}

function Diagram({flow, index, jump}) {
  const [from,to] = flow.steps[index];
  const seen = new Set();
  const first = n => flow.steps.findIndex(([a,b])=>n===a || n===b);
  return <div className="af-map" style={{'--rows': flow.nodes.length / 3}}>
    {flow.steps.map(([a,b],i)=>{
      const key = [a,b].sort().join('-');
      if (seen.has(key)) return null;
      seen.add(key);
      const active = [a,b].includes(from) && [a,b].includes(to);
      const start = Math.min(a,b);
      return <span key={key} aria-hidden="true" style={{gridArea:cell(start)}}
        className={'af-wire '+(Math.abs(a-b)===3?'vertical':'')+(active?' live':'')+(active && from>to?' reverse':'')+(i<index?' passed':'')}>
        {active && <i key={index}/>}
      </span>;
    })}
    {flow.nodes.map((name,n)=>name && <button key={name} style={{gridArea:cell(n)}}
      className={n===from?'sending':n===to?'receiving':''}
      disabled={first(n)<0} title={first(n)<0?'Outside this path':'Jump to first message involving '+name}
      onClick={()=>jump(first(n))}>
      <Icon name={symbol(name)}/>{name}
    </button>)}
  </div>;
}
function cell(n) { return (1+Math.floor(n/3))+' / '+(1+n%3); }

function Player({flow}) {
  const stage = useRef(null);
  const [index,setIndex] = useState(0);
  const [running,run] = useState(false);
  const [speed,setSpeed] = useState(1);
  const last = flow.steps.length-1;
  const [from,to,kind,title,packet,detail] = flow.steps[index];
  function jump(i) {run(false);setIndex(i);}
  useEffect(()=>{
    if (!running) return;
    const timer = setTimeout(()=>index===last ? run(false) : setIndex(index+1), 4600/speed);
    return ()=>clearTimeout(timer);
  },[index,last,running,speed]);
  return <>
    <p className="af-intro">{flow.intro}</p>
    <div className="af-stage" ref={stage} tabIndex={-1} data-playing={running} style={{'--travel': (1.5/speed)+'s'}}>
      <section aria-label="Animated message diagram">
        <div className="af-board">
          <div className="af-key"><span>Sender</span><span>Receiver</span></div>
          <Diagram flow={flow} index={index} jump={jump}/>
          <small>Select a component to see its first message.</small>
        </div>
        <div className="af-controls">
          <button aria-label="Restart" onClick={()=>jump(0)}><Icon name="restart"/></button>
          <button aria-label="Previous step" disabled={!index} onClick={()=>jump(index-1)}><Icon name="back"/></button>
          <button className="af-play" onClick={()=>{if(!running && index===last)setIndex(0);run(!running);}}><Icon name={running?'pause':'play'}/>{running?'Pause':index===last?'Replay':'Play'}</button>
          <button aria-label="Next step" disabled={index===last} onClick={()=>jump(index+1)}><Icon name="next"/></button>
          <select aria-label="Playback speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}>{[0.5,1,2].map(s=><option key={s} value={s}>{s}×</option>)}</select>
        </div>
      </section>
      <section className="af-info" aria-live="polite">
        <div className="af-tag">Step {index+1} / {last+1} <b>{kind}</b></div>
        <h2>{title}</h2>
        <strong>{flow.nodes[from]} → {flow.nodes[to]}</strong>
        <code>{packet}</code>
        <p>{detail}</p>
        <Link to={flow.href}>Explore {flow.more} →</Link>
      </section>
    </div>
    <h2>Message sequence</h2>
    <div className="af-list">{flow.steps.map(([a,b,,label],i)=>
      <button key={label} aria-current={i===index?'step':undefined} onClick={()=>{jump(i);stage.current.focus({preventScroll:true});stage.current.scrollIntoView();}}>
        <span>{String(i+1).padStart(2,'0')}</span><div>{label}<small>{flow.nodes[a]} → {flow.nodes[b]}</small></div>
      </button>)}</div>
    <p>Illustrative simulation with invented records and simplified messages. It makes no live calls. Authentication setup, protocol versions and transport details are omitted.</p>
  </>;
}

function RagAtlas() {
  const [selected,select] = useState(null);
  const viewer = useRef(null);
  const trigger = useRef(null);
  function open(pattern) {
    select(pattern);
    requestAnimationFrame(()=>{
      viewer.current?.focus({preventScroll:true});
      viewer.current?.scrollIntoView();
    });
  }
  return <>
    <p className="af-intro">Select a pattern to trace its messages. Each example shows one way to use retrieval-augmented generation (RAG) in a banking assistant.</p>
    <div className="ra-grid">
      <div className="ra-hub">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {[[0,0],[50,0],[100,0],[0,25],[100,25],[0,75],[100,75],[0,100],[50,100],[100,100]].map(([x,y])=>
            <line key={x+'-'+y} x1="50" y1="50" x2={x} y2={y}/>)}
        </svg>
        <div><Icon name="storage"/><b>RAG</b>10 patterns</div>
      </div>
      {ragFlows.map((pattern,i)=>
        <button key={pattern.name} aria-pressed={selected===pattern} onClick={event=>{trigger.current=event.currentTarget;open(pattern);}}>
          <span className="ra-name"><b>{i+1}</b>{pattern.name}</span>
          <span className="ra-desc">{pattern.intro}</span>
          <span className="ra-track">{[1,2,5,4,3].map(n=>
            <span key={n}><Icon name={symbol(pattern.nodes[n])}/>{pattern.nodes[n]}</span>)}</span>
          <span className="ra-fit">{pattern.fit} <span aria-hidden="true">▶</span></span>
        </button>)}
    </div>
    {selected && <section ref={viewer} tabIndex={-1} className="ra-view">
      <button onClick={()=>{select(null);trigger.current?.focus();}}>↑ All patterns</button>
      <h2>{selected.name}</h2>
      <Player key={selected.name} flow={selected}/>
    </section>}
    <p>These patterns can overlap. The examples use invented records and figures, and simplify research methods for comparison.</p>
  </>;
}

const scenarios = {
  platform:['Enterprise AI','Enterprise AI system design',platform],
  improve:['Improve agents','Choose how to improve an agent',improvements]
};

function Scenarios({options}) {
  const [selected,select] = useState(options[0]);
  const guide = options===improvements;
  return <>
    <p>{guide?'Start with a symptom. Select a method to see what changes and how to test it.':'Compare three paths through one platform. Dimmed components sit outside the selected path.'}</p>
    <div className="af-choices" role="group" aria-label="Scenario">
      {options.map(item=><button key={item.name} aria-pressed={selected===item} onClick={()=>select(item)}>
        {item.symptom && <small>{item.symptom}</small>}
        <strong>{item.name}</strong>
        {item.impact && <small>{item.impact}</small>}
      </button>)}
    </div>
    <Player key={selected.name} flow={selected}/>
  </>;
}

export default function AgentFlows() {
  const [params,setParams] = useSearchParams();
  const view = params.get('view');
  const scenario = Object.hasOwn(scenarios,view);
  const extra = Object.hasOwn(views,view);
  const title = scenario ? scenarios[view][1] : extra ? views[view][1] : null;
  const atlas = view==='rag';
  const [flow,setFlow] = useState(flows[0]);
  return <main className="af">
    <div className="af-tag">Architecture lab / Banking copilot</div>
    <h1>{title || (atlas?'10 RAG architectures':'Follow a payment investigation')}</h1>
    <div className="af-tabs" role="group" aria-label="Choose a flow">{flows.map(f=>
      <button key={f.name} aria-pressed={!atlas && !title && f===flow} onClick={()=>{setFlow(f);if(atlas || title)setParams({});}}>{f.name}</button>)}
      <button aria-pressed={atlas} onClick={()=>{if(!atlas)setParams({view:'rag'});}}>10 RAG patterns</button>
      {Object.entries({...views,...scenarios}).map(([key,[label]])=><button key={key} aria-pressed={view===key} onClick={()=>setParams({view:key})}>{label}</button>)}
    </div>
    {scenario ? <Scenarios key={view} options={scenarios[view][2]}/> : extra ? <ArchitectureViews view={view}/> : atlas ? <RagAtlas/> : <Player key={flow.name} flow={flow}/>}
  </main>;
}
