import {useState} from 'react';
import {Link} from 'react-router-dom';
import Markdown from '../Markdown.jsx';
import labs from './mcpLabs.json';
import './mcpTrack.css';

export function Progress({items,learned,save,compact=false}){
  const done=items.filter(k=>learned.includes(k.id)).length;
  const next=items.find(k=>!learned.includes(k.id));
  const missing=items.slice(0,3).filter(k=>!learned.includes(k.id));
  return <section className="track-progress" aria-label="MCP Masterclass progress">
    <strong>MCP · {Math.round(done*100/items.length)}%</strong>
    <progress value={done} max={items.length} aria-label="MCP lessons completed"/>
    <small aria-live="polite">{done} / {items.length} completed · This browser</small>
    {compact&&next&&<Link to={'/masterclass/'+next.id}>Next · {next.title.split(' — ')[0]} →</Link>}
    {!compact&&<>
      <p>{next?<Link to={'/masterclass/'+next.id}>Next learning module → {next.title}</Link>:'All 12 modules completed ✓'}</p>
      {missing.length>0&&<button onClick={()=>save([...learned,...missing.map(k=>k.id)])}>I’ve completed MCP.01–03 · Mark all three</button>}
    </>}
  </section>
}

export function Lab({lesson}){
  const {quiz:q,flow,trace,url,hiOptions}=labs[lesson.id];
  const [lang,setLang]=useState(()=>{try{return localStorage.getItem('mcp-track-lang')==='hi'?1:0}catch{return 0}});
  const [step,setStep]=useState(0);
  const [answer,setAnswer]=useState(null);
  const choose=(en,hi)=>lang?hi:en;
  const [story,...parts]=lesson.md.split(/^### (?:Case walkthrough|Hinglish)$/m)[lang+1].trim().split(/^#### /m);
  const practice=parts.pop().split('\n').slice(1).join('\n');
  const source=url.includes('spring.io')?'Spring AI':url.includes('react.dev')?'React':url.includes('jsonrpc')?'JSON-RPC 2.0':'MCP';
  return <>
    <section className="mc-demo lab">
      <div className="mc-head"><small>{choose('Case walkthrough','Case ki kahaani')} · C42</small>
        <button onClick={()=>{setLang(1-lang);try{localStorage.setItem('mcp-track-lang',lang?'en':'hi')}catch{}}}>{choose('Hinglish','English')}</button></div>
      <p>{story}</p>
      <h2>{choose('Trace the flow','Flow samjho')}</h2>
      <div className="lab-flow">{flow.map((label,i)=><button key={label} aria-pressed={i===step} onClick={()=>setStep(i)}>
        <small>0{i+1} · {parts[i].split('\n')[0]}</small>{label}</button>)}</div>
      <div className="mc-result" aria-live="polite"><Markdown md={'#### '+parts[step]}/></div>
      <div className="mc-head"><button disabled={!step} onClick={()=>setStep(step-1)}>← {choose('Back','Peechhe')}</button>
      <button disabled={step===3} onClick={()=>setStep(step+1)}>{choose('Next step','Agla step')} →</button></div>
      <h3>{choose('Worked example','Example dekho')}</h3>
      <pre tabIndex={0}><code>{trace}</code></pre>
      <small>{choose('Illustrative trace or excerpt','Samajhne ke liye example')} · {source==='MCP'?'MCP 2025-11-25 baseline':source}</small>
      <details><summary>{choose('Read all four stages','Chaaron steps ek saath padho')}</summary>{parts.map(p=><Markdown key={p} md={'#### '+p}/>)}</details>
    </section>
    <section className="mc-demo lab">
      <small>{choose('Architect interview check','Architect interview sawaal')}</small>
      <h2>{q[lang]}</h2>
      <div className="mc-tabs">{[0,1].map(i=><button key={i} aria-pressed={answer===i} onClick={()=>setAnswer(i)}>{choose(q[2+i],hiOptions[i])}</button>)}</div>
      <p role="status">{answer!==null&&<><b>{answer===Number(q[4])?choose('Correct. ','Sahi hai. '):choose('Try again. ','Phir socho. ')}</b>{q[5+lang]}</>}</p>
      <h3>{choose('Practice','Khud try karo')}</h3><Markdown md={practice}/>
      <a href={url} target="_blank" rel="noreferrer">{source} · {choose('Reference','Aur padho')} ↗</a>
    </section>
  </>
}
export const hasLab=id=>Object.hasOwn(labs,id);
