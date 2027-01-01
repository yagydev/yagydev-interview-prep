import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { flows } from '../data/agentFlows.js';
import './agentFlows.css';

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
  if (/agent|Coordinator/i.test(label)) return 'agent';
  if (/index|store|log|Directory/.test(label)) return 'storage';
  if (/gate/.test(label)) return 'check';
  if (/server|API/.test(label)) return 'server';
  return ({Employee:'person',Parser:'file','Event queue':'queue'})[label] || 'code';
}

function Diagram({flow, index, jump}) {
  const [from,to] = flow.steps[index];
  const seen = new Set();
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
      title={'Jump to first message involving '+name}
      onClick={()=>jump(flow.steps.findIndex(([a,b])=>n===a || n===b))}>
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

export default function AgentFlows() {
  const [flow,setFlow] = useState(flows[0]);
  return <main className="af">
    <div className="af-tag">Architecture lab / Banking copilot</div>
    <h1>Follow a payment investigation</h1>
    <div className="af-tabs" role="group" aria-label="Choose a flow">{flows.map(f=>
      <button key={f.name} aria-pressed={f===flow} onClick={()=>setFlow(f)}>{f.name}</button>)}</div>
    <Player key={flow.name} flow={flow}/>
  </main>;
}
