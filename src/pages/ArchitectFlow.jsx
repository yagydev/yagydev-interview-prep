import {useState} from 'react';
import {maps} from './architectMaps.js';
import {Link,useLocation,useNavigate} from 'react-router-dom';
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
const overview={
  title:['Banking assistant architecture','Banking assistant ka poora system'],
  focus:4, edges:[[0,1],[1,2],[1,4],[4,6],[4,8],[6,9],[8,11]],
  nodes:Object.fromEntries([0,1,4,6,8,9,11,2].map((slot,i)=>{
    const [icon,label,lesson,en,hi]=parts[i];
    return [slot,[icon,label,en,hi,lesson]];
  }))
};
function Connector({from,to,active}){
  const x=from%3, y=Math.floor(from/3), dx=to%3-x, dy=Math.floor(to/3)-y;
  // Clip the line at both tile boundaries, in the same units as the grid.
  const gap=Math.min(42/Math.abs(dx),34/Math.abs(dy));
  const sx=100*x+50+dx*gap,sy=100*y+50+dy*gap;
  const ex=100*x+50+dx*(100-gap),ey=100*y+50+dy*(100-gap);
  const angle=Math.atan2(dy,dx)*180/Math.PI;
  const color=active?'var(--y)':'#639faa';
  return <g>
    <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={color} strokeWidth={active?2.5:1.6} vectorEffect="non-scaling-stroke"/>
    <path transform={'translate('+ex+' '+ey+') rotate('+angle+')'} d="M0 0L-6 -4V4Z" fill={color}/>
  </g>;
}
function MapView({n,hi,rows}){
  const graph=n===1?overview:maps[n];
  const [pick,set]=useState(graph.focus);
  const ids=Object.keys(graph.nodes).map(Number);
  const height=Math.floor(Math.max(...ids)/3)+1;
  const node=id=>{
    const item=graph.nodes[id];
    if(typeof item!=='number')return item;
    const [icon,name,tag,en,hindi]=rows[item-1];
    return [icon,name,en,hindi,null,tag];
  };
  const active=node(pick);
  const incoming=graph.edges.filter(([,b])=>b===pick).map(([a])=>a);
  const outgoing=graph.edges.filter(([a])=>a===pick).map(([,b])=>b);
  const related=(label,list)=>list.length>0&&<div className="af-related">
    <b>{label}</b>{list.map(id=><button key={id} onClick={()=>set(id)}>{node(id)[1]}</button>)}
  </div>;
  return <>
    <h2>{graph.title[hi?1:0]}</h2>
    <p>{hi?'Koi bhi box chuno. Peeli lines uske seedhe connections dikhati hain.':'Select a node to highlight its incoming and outgoing connections.'}</p>
    <div className="af-map" style={{gridTemplateRows:'repeat('+height+', 100px)'}}>
      <svg viewBox={'0 0 300 '+height*100} preserveAspectRatio="none" aria-hidden="true">
        {graph.edges.map(([a,b])=><Connector key={a+'-'+b} from={a} to={b} active={a===pick||b===pick}/>)}
      </svg>
      {ids.map(id=><button key={id} style={{gridArea:(Math.floor(id/3)+1)+' / '+(id%3+1)}} aria-pressed={pick===id} onClick={()=>set(id)}>
        <Icon name={node(id)[0]}/>{node(id)[1]}
      </button>)}
    </div>
    <div className="af-info" aria-live="polite">
      <strong>{active[1]}{active[5]?' · '+active[5]:''}</strong>
      <p>{active[hi?3:2]}</p>
      {related(hi?'Yahaan se':'From',incoming)}
      {related(hi?'Aage':'To',outgoing)}
      {active[4]&&<Link to={'/ai-architect/'+active[4]+'#map'}>{hi?'Lesson dekho':'Explore lesson'} {active[4]} →</Link>}
    </div>
  </>
}
export default function ArchitectFlow({n,hi}){
  const [step,move]=useState(0), [failure,fail]=useState(false);
  const map=useLocation().hash==='#map', navigate=useNavigate();
  const show=on=>navigate({hash:on?'#map':'#flow'},{replace:true});
  const {title,rows,point,alternate}=flows[n-1];
  const i=hi?1:0, current=rows[step];
  function select(k){move(k);fail(false)}
  return <section id="flow" className="af" aria-label="Architecture diagram">
    <div id="map" className="af-switch">
      <button aria-pressed={!map} onClick={()=>show(false)}>{hi?'Step by step':'Lesson flow'}</button>
      <button aria-pressed={map} onClick={()=>show(true)}>{hi?'Poora system':'System map'}</button>
    </div>
    {map?<MapView key={n} hi={hi} rows={rows} n={n}/>:<>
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
