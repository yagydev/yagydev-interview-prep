import { useEffect, useRef, useState } from 'react';
import { incidents, models, pipeline, rawGB } from '../data/architectureViews.js';
import RetrievalScores from './RetrievalScores.jsx';
import './architectureViews.css';

export const views = {
  metrics:['Retrieval metrics','Precision, recall and nDCG'],
  models:['AI models','8 AI model families'],
  engineering:['Data engineering','From payment events to a dashboard'],
  production:['Agent reliability','Prototype vs production agent']
};

function usePlayer(total) {
  const [step,set] = useState(0);
  const [playing,play] = useState(false);
  const last = total-1;
  function seek(n) { play(false);set(n); }
  useEffect(()=>{
    if (!playing) return;
    const timer = setTimeout(()=>step===last ? play(false) : set(step+1),3800);
    return ()=>clearTimeout(timer);
  },[step,playing,last]);
  const controls = <div className="av-controls">
    <button disabled={!step} onClick={()=>seek(step-1)} aria-label="Previous stage">←</button>
    <button className="af-play" onClick={()=>{if(!playing && step===last)set(0);play(!playing);}}>{playing?'Pause':step===last?'Replay':'Play'}</button>
    <button disabled={step===last} onClick={()=>seek(step+1)} aria-label="Next stage">→</button>
    <span>{step+1} / {total}</span>
  </div>;
  return {step,seek,controls};
}

function Models() {
  const focus = useRef(null);
  const [selected,select] = useState(0);
  const [,title,goal,stages] = models[selected];
  const {step,seek,controls} = usePlayer(stages.length);
  return <>
    <p>Choose a model to follow its computation. These labels overlap. A small model can also process images or use a mixture of experts.</p>
    <div className="av-focus" ref={focus}>
      {controls}
      <div aria-live="polite"><strong>{title} · {goal}</strong><div><b>{stages[step][0]}</b> · {stages[step][1]}</div></div>
    </div>
    <div className="av-models">{models.map(([id,name,,rows],i)=>
      <button key={id} aria-pressed={selected===i} onClick={()=>{select(i);seek(0);focus.current.scrollIntoView({block:'start'});}}>
        <b>{id}</b><small>{name}</small>
        {rows.map(([label],n)=><span key={label} className={selected===i && n===step?'av-on':''}>
          {label.split(' + ').map(part=><span key={part}>{part}</span>)}
        </span>)}
      </button>)}</div>
  </>;
}

function Engineering() {
  const list = useRef(null);
  const [rate,setRate] = useState(2000);
  const {step,seek,controls} = usePlayer(pipeline.length);
  const [name,from,to,explanation] = pipeline[step];
  useEffect(()=>{
    const box = list.current;
    const row = box.children[step];
    if (box.scrollHeight > box.clientHeight) {
      box.scrollTop = row.offsetTop - (box.clientHeight-row.offsetHeight)/2;
    }
  },[step]);
  return <>
    <p>Follow a decline report from sizing through release. Change the source rate to estimate the daily payload for 1,000-byte events.</p>
    <div className="av-rate">
      <label>Events per second
        <input type="range" min="500" max="10000" step="500" value={rate} onChange={e=>setRate(Number(e.target.value))}/>
      </label>
      <output>{rate.toLocaleString('en-US')} / s → {rawGB(rate,1000).toFixed(1)} GB / day</output>
    </div>
    <div className="av-engine">
      <div className="av-focus">{controls}<div aria-live="polite"><strong>{name} · {from} → {to}</strong><div>{explanation}</div></div></div>
      <div className="av-rows" ref={list}>{pipeline.map(([label,from,to],i)=>
        <button key={label} aria-current={i===step?'step':undefined} onClick={()=>seek(i)}>
          <b>{i+1}</b><strong>{label}</strong><span>{from}</span><i>→</i><span>{to}</span>
        </button>)}</div>
    </div>
  </>;
}

function Reliability() {
  const [incident,choose] = useState(Object.keys(incidents)[0]);
  const rows = incidents[incident];
  const {step,seek,controls} = usePlayer(rows.length);
  return <>
    <p>Choose an incident and play both runs. The model stays the same. The host controls what survives a failure and which actions can run.</p>
    <div className="av-options">{Object.keys(incidents).map(name=>
      <button key={name} aria-pressed={incident===name} onClick={()=>{choose(name);seek(0);}}>{name}</button>)}</div>
    <div className="av-focus">{controls}<div aria-live="polite"><strong>{incident} · {rows[step][0]}</strong>
        <div>Prototype · {rows[step][1]}</div><div>Production · {rows[step][2]}</div>
      </div></div>
    <div className="av-pair"><b>Prototype<br/><small>Prompt → Script → Mock tool</small></b><b>Production<br/><small>Policy → Runtime → Service</small></b></div>
    {rows.map(([label,left,right],i)=>
      <button key={label} className="av-pair" aria-current={step===i?'step':undefined} onClick={()=>seek(i)}>
        <strong>{i+1} · {label}</strong><span>{left}</span><span>{right}</span>
      </button>)}
  </>;
}

export default function ArchitectureViews({view}) {
  return <>
    {view==='metrics'?<RetrievalScores/>:view==='models'?<Models/>:view==='engineering'?<Engineering/>:<Reliability/>}
    <p className="av-note">Illustrative examples with invented records and simplified stages. No live services are called. Actual implementations vary.</p>
  </>;
}
