import { useHinglish } from '../useLang.js';
import ArchitectFlow from './ArchitectFlow.jsx';
import decisionText from './architectDecisions.txt?raw';
import ArchitectStory, {hinglishPractice,checklist} from './ArchitectStory.jsx';
import {useState} from 'react';
import {Link, Navigate, useParams, useNavigate, useLocation} from 'react-router-dom';
import Markdown from '../Markdown.jsx';
import { kit } from '../dataKit.js';
import notes from './architectNotes.js';
import cases from './architectCases.js';
import more from './architectMore.js';
import moreHi from './architectMoreHi.js';
import {LABS,DRILLS} from './architectLab.js';
import './architect.css';

const decisionsHi=decisionText.trim().split('\n#\n').map(row=>[null,null,...row.split('\n')]);
const chapters = id => kit.find(k=>k.id===id).md.split(/^#{2,3} (?=\d+\. )/m).slice(1);
const guide=chapters('54-ai-architect-study-guide');
const book=chapters('52-ai-architect-complete-preparation');
const prompts=guide[13].split(/^\*\*Q\d+\. /m).slice(1).map(block=>{
  const [question,answer]=block.split('**\n');
  return [question,answer.split(/\n### |\n---/)[0].trim()];
});
const groups=['LLM','RAG','Agents','System design','Security','Operations','Leadership'];
const groupOf=i=>groups[[6,12,18,24,29,34,40].findIndex(end=>i<end)];
const body=s=>s.slice(s.indexOf('\n')+1).replace(/\n---\s*$/,'').trim();
const url=n=>'/ai-architect/'+n;
function useRecord(name){
  const key='architect-v1-'+name;
  const [state,set]=useState(()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}});
  const [error,warn]=useState(false);
  function save(k,v){
    const next={...state,[k]:v};
    set(next);
    try{localStorage.setItem(key,JSON.stringify(next))}catch{warn(true)}
  }
  return [state,save,error];
}
function Decision({n,item,hi}){
  const [choice,choose]=useState(null);
  const options=[0,1,2].map(i=>(i+n)%3);
  return <section className="ai-box">
    <small>{hi?'Apna faisla chuno':'Decision exercise'}</small><h2>{item[2]}</h2>
    {options.map((i,j)=><button className="ai-choice" key={i} aria-pressed={choice===i} onClick={()=>choose(i)}><b>{'ABC'[j]}</b>{item[3+2*i]}</button>)}
    <div aria-live="polite">{choice!==null&&<p className="ai-result"><strong>{choice===0?(hi?'Sahi faisla. ':'Best fit. '):(hi?'Iska risk dekho. ':'Consider the trade-off. ')}</strong>{item[4+2*choice]}</p>}</div>
  </section>
}
const labs={
  3:['Estimate KV cache memory',['Tokens per sequence',4096,1024,32768,1024],['Concurrent sequences',16,1,64,1],
    (x,y)=>[(x*y/8192).toFixed(2)+' GiB','Two tensors × 32 layers × 8 KV heads × 128 values × 2 bytes × tokens × sequences. Double either slider to double cache memory. Add model weights and runtime overhead separately.']],
  5:['Combine search rankings',['Keyword rank of A',1,1,50,1],['Vector rank of A',5,1,50,1],
    (x,y)=>{const a=1/(60+x)+1/(60+y),b=2/70;return [Math.abs(a-b)<1e-9?'Tie':a>b?'Passage A leads':'Passage B leads','A scores '+a.toFixed(5)+' using 1/(60 + rank) per list. B ranks tenth in both lists and scores '+b.toFixed(5)+'. Smaller rank numbers are better. Check the winning passage for applicability before citing it.']}],
  9:['Separate retrieval from generation',['Queries with evidence out of 100',80,1,100,1],['Supported answers given evidence (%)',90,0,100,1],
    (x,y)=>[(x*y/100).toFixed(1)+'% supported overall','Assume all 100 queries are answerable and missing evidence yields no supported answers. Retrieval misses '+(100-x)+' queries. Generation loses another '+(x*(100-y)/100).toFixed(1)+' on average. Improve the larger source of loss first.']],
  10:['Estimate inference spend',['Tasks per day',10000,1000,100000,1000],['Average calls per task',1,1,5,0.25],
    (x,y)=>['$'+(x*y*30*0.0064).toLocaleString('en-US',{maximumFractionDigits:2})+' / month','Assume 30 days, 2,000 input and 300 output tokens per call at illustrative rates of $2 and $8 per million respectively. Each call costs $0.0064. Infrastructure and review time are extra.']]
};
const labNotes={
  3:['KV cache ki memory','Har token ke liye key aur value dono store hote hain. 32 layers, 8 KV heads, 128 values aur 2 bytes ke hisaab se ek token 128 KiB leta hai. Tokens ya active sequences double karo toh cache bhi double hoga. Model weights alag hain.'],
  5:['Dono search rankings milao','Har list mein score 1/(60 + rank) hai. B dono mein rank 10 par hai. A ka rank number kam karoge toh uska score badhega. Jeetne wale passage ki policy aur date phir bhi verify karo.'],
  9:['Retrieval aur generation ki galti alag karo','100 sawaalon mein pehla slider batata hai kitnon ko evidence mila. Doosra batata hai unmein se kitne percent ka answer supported tha. Dono ko multiply karke 100 se divide karo. Evidence ke bina yahan zero credit hai.'],
  10:['Mahine ka model kharcha','30 din maano. Ek call mein 2,000 input aur 300 output tokens hain. Das lakh tokens ke example rates $2 aur $8 hain. Roz ke tasks × calls × 30 × $0.0064 se monthly cost milegi. Infrastructure aur review alag hain.']
};
function Lab({spec,hi,n}){
  const [title,a,b,compute]=spec;
  const [values,change]=useState([a[1],b[1]]);
  const [result,note]=compute(...values);
  return <section className="ai-box"><small>Try the numbers</small><h2>{hi?labNotes[n][0]:title}</h2>
    {[a,b].map(([label,,min,max,step],i)=><label key={label}>{label} <b>{values[i].toLocaleString('en-US')}</b>
    <input type="range" min={min} max={max} step={step} value={values[i]} onChange={e=>change(values.map((v,j)=>j===i?+e.target.value:v))}/></label>)}
    <output>{result}</output><p>{hi?labNotes[n][1]:note}</p><button onClick={()=>change([a[1],b[1]])}>Reset values</button></section>
}

function ArchLab({n,hi}){
  const spec=LABS[n];
  const [vals,setVals]=useState(()=>spec&&spec.type==='calc'?spec.inputs.map(i=>i[1]):[]);
  const [on,setOn]=useState([]);
  if(!spec)return null;
  if(spec.type==='calc'){
    const [head,en,hin]=spec.out(vals);
    return <section className="ai-box"><small>{hi?'Architect lab · Numbers badlo':'Architect lab · Change the numbers'}</small><h2>{hi?spec.hi:spec.title}</h2>
      {spec.inputs.map(([label,def,min,max,step],i)=><label key={label}>{label} <b>{vals[i].toLocaleString('en-US')}</b>
        <input type="range" min={min} max={max} step={step} value={vals[i]} onChange={e=>setVals(vals.map((v,j)=>j===i?+e.target.value:v))}/></label>)}
      <output>{head}</output><p>{hi?hin:en}</p><button onClick={()=>setVals(spec.inputs.map(i=>i[1]))}>{hi?'Values reset karo':'Reset values'}</button></section>;
  }
  const toggle=i=>setOn(on.includes(i)?on.filter(x=>x!==i):[...on,i]);
  const tri=spec.trifecta&&spec.trifecta.every(i=>on.includes(i));
  return <section className="ai-box"><small>{hi?'Architect lab · Khud check karo':'Architect lab · Check yourself'}</small><h2>{hi?spec.hi:spec.title}</h2>
    <p>{hi?spec.headHi:spec.head}</p>
    {spec.items.map((it,i)=><label key={i}><input type="checkbox" checked={on.includes(i)} onChange={()=>toggle(i)}/> {hi?it[1]:it[0]}</label>)}
    {spec.score&&<output>{on.length} / {spec.items.length}</output>}
    {tri&&<p className="ai-result"><strong>{hi?'Lethal trifecta: ':'Lethal trifecta: '}</strong>{hi?'untrusted input, sensitive data aur outbound channel teeno maujood hain. Inmein se ek hatao ya isolate karo.':'untrusted input, sensitive data and an outbound channel are all present. Remove or isolate one.'}</p>}
    <div aria-live="polite">{spec.items.map((it,i)=>{const show=spec.invert?!on.includes(i):on.includes(i);return show&&<p key={i}><strong>{hi?it[1]:it[0]}</strong> · {hi?it[3]:it[2]}</p>})}</div>
    {!spec.invert&&!on.length&&<p>{hi?'Upar se koi bhi tick karke advice dekho.':'Tick any item above to see what to add.'}</p>}</section>;
}
function Drills({n,hi}){
  const [known,save]=useRecord('drills');
  const [secs,setSecs]=useState(0);
  const list=DRILLS[n-1];
  return <section className="ai-box"><small>{hi?'Architect drills · Pehle bolkar dekho':'Architect drills · Say it aloud first'}</small><h2>{hi?'Teen interview sawaal, architect level':'Three interview questions at architect level'}</h2>
    {list.map((d,i)=>{const k=n+'-'+i;return <details key={k}><summary>{known[k]?'✓ ':''}{hi?d[2]:d[0]}</summary>
      <p><button onClick={()=>{setSecs(45);const h=setInterval(()=>setSecs(x=>{if(x<=1){clearInterval(h);return 0}return x-1}),1000)}}>{secs?'⏱ '+secs+'s':(hi?'🎙 45 second mein bolo':'🎙 Answer in 45 s first')}</button></p>
      <p>{hi?d[3]:d[1]}</p>
      <button aria-pressed={!!known[k]} onClick={()=>save(k,!known[k])}>{known[k]?(hi?'Dobara review':'Review again'):(hi?'Confident mark karo':'Mark confident')}</button></details>})}</section>
}
function Practice({hi}){
  const [topic,filter]=useState('All');
  const [known,save,error]=useRecord('practice');
  return <section className="ai-box"><small>Rehearse aloud · {prompts.filter((_,i)=>known[i]).length} of 40 confident</small>
    <h2>Explain your decision before revealing the answer</h2>
    <select aria-label="Practice topic" value={topic} onChange={e=>filter(e.target.value)}>{['All',...groups,'Needs practice'].map(t=><option key={t}>{t}</option>)}</select>
    {error&&<p>Browser storage unavailable. Changes last for this session only.</p>}
    {topic==='Needs practice'&&prompts.every((_,i)=>known[i])&&<p>You marked all 40 questions confident.</p>}
    {prompts.map(([q,a],i)=>(topic==='All'||topic===groupOf(i)||(topic==='Needs practice'&&!known[i]))&&<details key={i}>
      <summary>{known[i]?'✓ ':''}{i+1}. {hi?hinglishPractice[i][0]:q}</summary>
      {hi?<><p>{q}</p><p>{hinglishPractice[i][1]}</p><p><strong>Agla sawaal aaye toh</strong> · {hinglishPractice[i][2]}</p></>:<Markdown md={a}/>}<button aria-pressed={!!known[i]} onClick={()=>save(i,!known[i])}>{known[i]?'Review again':'Mark confident'}</button>
    </details>)}</section>
}
function Checklist({md,hi}){
  const [checks,save,error]=useRecord('checklist');
  const items=md.match(/^- \[ \] .+$/gm)||[];
  return <section className="ai-box"><small>Readiness · {items.filter(x=>checks[x]).length} of {items.length}</small>
    <h2>What can you demonstrate?</h2>
    {items.map((x,i)=><label key={x}><input type="checkbox" checked={!!checks[x]} onChange={e=>save(x,e.target.checked)}/> {hi?checklist[i]:x.slice(6)}</label>)}
    {error&&<p>Changes could not be saved on this device.</p>}</section>
}
function Lesson({n,done,save}){
  const hi=useHinglish();
  const item=cases[n-1],raw=guide[n-1];
  const suffix=useLocation().hash==='#map'?'#map':'';
  const md=body(raw).split('\n### LLM\n')[0].replace(/^- \[ \] .+$/gm,'');
  return <article>
    <small>AI Architect &nbsp; / &nbsp; Lesson {n} of 17</small>
    <h1>{raw.split('\n')[0].replace(/^\d+\. /,'')}</h1>
    <p className="arc-caption">{hi?'Flow, kahaani, explanations, practice answers, exercises aur checklist Hinglish mein hain. Original notes aur technical labels English mein hain.':'Switch the flow, story, explanations, practice answers, exercises and checklist to Hinglish. The reference material and technical labels stay in English.'}</p>
    <div className="ai-links"><Link to="#flow">Diagram</Link><Link to="#map">{hi?'Poora system':'System map'}</Link><a href="#story">{hi?'Kahaani':'Story'}</a><a href="#explain">Study notes</a><a href="#exercise">Exercise</a><a href="#followups">{hi?'Agle sawaal':'Follow-ups'}</a><a href="#deeper">Go deeper</a><Link to="/ai-architect/14#exercise">40 questions</Link></div>
    {n===6&&<p><Link to="/masterclass">MCP Masterclass</Link> · <Link to="/masterclass/mcp-01-foundations">01 Foundations</Link> · <Link to="/masterclass/mcp-02-lifecycle">02 Lifecycle and Capability Negotiation</Link></p>}
      <ArchitectFlow n={n} hi={hi}/>
    <div id="story"><ArchitectStory n={n} hi={hi} raw={raw}/></div>
    <div id="explain"><p className="ai-focus">{hi?decisionsHi[n-1][2]:item[2]}</p>
    <section className="ai-box"><small>Concepts · Open to explore</small>
      {notes[n-1].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </section>
    <section className="ai-box"><small>{hi?'Aur concepts · Aaj ki practice':'More concepts · Current practice'}</small>
      {(hi?moreHi:more.map(m=>m.more))[n-1].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </section>
    {n===17&&<Checklist md={raw} hi={hi}/>}
    <Markdown md={md}/></div>
    <div id="exercise">{n===14&&<Practice hi={hi}/>}<Decision n={n} item={hi?decisionsHi[n-1]:item} hi={hi}/>{labs[n]&&<Lab spec={labs[n]} hi={hi} n={n}/>}<ArchLab key={n} n={n} hi={hi}/><Drills n={n} hi={hi}/></div>
    <section id="followups" className="ai-box"><small>{hi?'Interviewer ke agle sawaal':'If the interviewer digs deeper'}</small>
      <h2>{hi?'Follow-up sawaal, ek ke baad ek':'Follow-up questions, one after another'}</h2>
      {more[n-1].follow.map((f,i)=><details key={i}><summary>{i+1}. {hi?f[2]:f[0]}</summary><p>{hi?f[3]:f[1]}</p></details>)}
      <p className="ai-rel"><strong>{hi?'Related: ':'Related: '}</strong>{more[n-1].rel.map(([to,t],i)=><span key={to}>{i>0&&' · '}<Link to={to}>{t}</Link></span>)}{n<17&&<> · <Link to={url(n+1)}>{hi?'Agla lesson':'Next lesson'}</Link></>}</p>
    </section>
    <section id="deeper" className="ai-box"><small>Go deeper · Architect handbook</small>
      {[item[1],...({3:[4],5:[6],7:[9]}[n]||[])].map(i=><details key={i}><summary>{book[i-1].split('\n')[0].replace(/^\d+\. /,'')}</summary><Markdown md={body(book[i-1]).replace(/^- \[ \] /gm,'- ')} idPrefix={'extra'+i}/></details>)}
    </section>
    <div className="ai-footer">{n>1&&<Link to={url(n-1)+suffix}>← Previous</Link>}
    <button aria-pressed={!!done[n]} onClick={()=>save(n,!done[n])}>{done[n]?'✓ Completed · Undo':'Mark complete'}</button>
    {n<17?<Link to={url(n+1)+suffix}>Next lesson →</Link>:<Link to={url(1)}>Back to start</Link>}</div>
  </article>
}
export default function Architect(){
  const {lesson}=useParams(), navigate=useNavigate();
  const suffix=useLocation().hash==='#map'?'#map':'';
  const [done,save,error]=useRecord('lessons');
  const count=cases.filter((_,i)=>done[i+1]).length;
  const n=lesson===undefined?(count===17?1:cases.findIndex((_,i)=>!done[i+1])+1):Number(lesson);
  if(!cases[n-1])return <Navigate to={url(1)} replace/>;
  if(!lesson)return <Navigate to={url(n)} replace/>;
  return <main className="ai-course"><aside>
    <strong>AI Architect</strong><span>{count} / 17 complete</span>
    <progress max="17" value={count} aria-label="Course completion"/>
    {error&&<p>Progress could not be saved to browser storage.</p>}
    <nav aria-label="AI Architect lessons">{cases.map(([title],i)=><Link key={title} aria-current={n===i+1?'page':undefined} to={url(i+1)+suffix}><b>{done[i+1]?'✓':String(i+1).padStart(2,'0')}</b>{title}</Link>)}</nav>
    <select value={n} aria-label="Choose a lesson" onChange={e=>navigate(url(e.target.value)+suffix)}>{cases.map(([t],i)=><option key={t} value={i+1}>{i+1}. {t}{done[i+1]?' ✓':''}</option>)}</select>
    <Link to="/kit/54-ai-architect-study-guide">Full guide ↗</Link> · <Link to="/kit/52-ai-architect-complete-preparation">Handbook ↗</Link>
  </aside><Lesson key={n} n={n} done={done} save={save}/></main>
}
