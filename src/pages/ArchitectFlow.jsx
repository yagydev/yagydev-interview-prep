import {useState} from 'react';
import {Link} from 'react-router-dom';
import source from './architectFlows.txt?raw';
import './architectFlow.css';

const flows=source.trim().split('\n#\n').map(block=>{
  const [title,...rows]=block.split('\n').map(row=>row.split('|'));
  const [point,...alternate]=rows.pop();
  return {title,rows,point:Number(point.slice(1))-1,alternate};
});
const icons={
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h4',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  db:'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
  check:'M21 12a9 9 0 1 1-9-9M8 11l4 4 9-10',
  model:'M6 6h12v12H6zM9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3M10 10h4v4h-4z',
  rule:'M12 2l10 10-10 10L2 12zM8 12l3 3 5-6',
  loop:'M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 4l-2-3m0 6v-6h6'
};
function Icon({name}){
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]}/></svg>
}
const parts=[
  ['person','React',7,'Meera sends the case ID and reads the reviewed response.','Meera case ID bhejti hai aur verified jawab padhti hai.'],
  ['lock','Spring Boot',8,'The application checks identity, case access and approval. Only this service can request the final write.','Application identity, case access aur approval check karti hai. Final write ki request sirf yeh service kar sakti hai.'],
  ['grid','Orchestrator',6,'FastAPI coordinates the review. The two branches below show evidence lookup and model generation. Evidence comes first.','FastAPI review sambhalta hai. Neeche do branches hain. Pehle evidence lo, phir model se draft banao.'],
  ['search','RAG',5,'Retrieve permitted policy passages and return page references to the orchestrator.','Allowed policy passages aur page references orchestrator ko wapas bhejo.'],
  ['model','Model gateway',4,'Receive the grounded prompt from the orchestrator. Return a draft for validation.','Orchestrator se evidence wala prompt lo. Draft ko validation ke liye wapas bhejo.'],
  ['db','Index + S3',11,'The index finds passages. The versioned object in S3 is the source for verification.','Index se passages milte hain. S3 ki versioned file se original baat verify hoti hai.'],
  ['model','LLM',3,'Generate a proposed answer. The model has no direct connection to the case database.','Model draft banata hai. Case database ka direct access model ko nahi milta.'],
  ['db','PostgreSQL',15,'After approval, Spring Boot commits the action and outbox row. A worker reconciles the receipt.','Approval ke baad Spring Boot action aur outbox saath save karta hai. Worker receipt verify karta hai.']
];
function MapView({hi}){
  const [pick,set]=useState(2);
  const part=parts[pick];
  return <>
    <h2>{hi?'Kaunsi service kisse judi hai?':'How the services connect'}</h2>
    <p>{hi?'Har line ek connection hai. Kisi bhi service ko chuno.':'Each line is a connection. Select a service to see its role.'}</p>
    <div className="af-map">
      <svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50 50H250M150 50V100H50V150M50 150V200H250V250M50 200V250M50 250V350M250 250V350" stroke="#5fabb7" fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
        <circle cx="50" cy="200" r="3" fill="#80ed99"/>
      </svg>
      {parts.map(([icon,label],i)=><button key={label} aria-pressed={pick===i} onClick={()=>set(i)}><Icon name={icon}/>{label}</button>)}
      <span>{hi?'Pehle RAG, phir model':'1 · Retrieve → 2 · Draft'}</span>
    </div>
    <div className="af-info" aria-live="polite"><strong>{part[1]}</strong><p>{part[hi?4:3]}</p><Link to={'/ai-architect/'+part[2]+'#flow'}>{hi?'Lesson dekho':'Explore lesson'} {part[2]} →</Link></div>
  </>
}
export default function ArchitectFlow({n,hi}){
  const [step,move]=useState(0), [failure,fail]=useState(false),[map,show]=useState(false);
  const {title,rows,point,alternate}=flows[n-1];
  const i=hi?1:0, current=rows[step];
  function select(k){move(k);fail(false)}
  return <section id="flow" className="af" aria-label="Architecture diagram">
    <div className="af-switch">
      <button aria-pressed={!map} onClick={()=>show(false)}>{hi?'Step by step':'Lesson flow'}</button>
      <button aria-pressed={map} onClick={()=>show(true)}>{hi?'Poora system':'System map'}</button>
    </div>
    {map?<MapView hi={hi}/>:<>
      <h2>{title[i]}</h2>
      <p>{hi?'Step chuno ya Neeche diye gaye buttons se aage badho.':'Select a step or follow the arrows with Next.'}</p>
      <div className="af-path">
        {rows.map(([icon,name,tag],j)=><button key={j} className={j<step?'af-past':''} aria-pressed={step===j} onClick={()=>select(j)}>
          <span><Icon name={icon}/><b>0{j+1}</b></span><strong>{name}</strong><em>{tag}</em>
        </button>)}
      </div>
      <div className={'af-info'+(failure?' af-alert':'')} aria-live="polite" aria-atomic="true">
        <small>{hi?'Kadam':'Step'} {step+1} / 6 · {current[1]}</small>
        {failure&&<h3>{alternate[i]}</h3>}
        <p>{failure?alternate[i+2]:current[i+3]}</p>
      </div>
      <div className="af-controls">
        <button disabled={step===0} onClick={()=>select(step-1)}>← {hi?'Pichhla':'Back'}</button>
        <button className="af-try" aria-pressed={failure} onClick={()=>{if(!failure)move(point);fail(!failure)}}>
          {failure?(hi?'Normal flow dekho':'Restore normal flow'):(hi?'Agar aisa ho? ':'What if? ')+alternate[i]}
        </button>
        <button onClick={()=>select(failure||step===5?0:step+1)}>{failure||step===5?(hi?'Phir se ↻':'Restart ↻'):(hi?'Agla →':'Next →')}</button>
      </div>
    </>}
  </section>
}
