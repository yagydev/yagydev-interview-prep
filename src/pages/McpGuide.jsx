import {useState} from 'react';
import raw from './mcpGuide.txt?raw';
import './mcpGuide.css';

// @ separates modules. Each sequence row starts with sender and receiver lane numbers.
function parseModule(block){
  const [heading,...lines]=block.trim().split('\n');
  const [id,title]=heading.split('|');
  const flows=[],notes=[];
  for(let i=0;i<lines.length;){
    const row=lines[i++],kind=row[0],label=row.slice(1);
    if(!row)continue;
    if(kind==='='){
      const [name,...lanes]=label.split('|'),events=[];
      while(/^\d\d /.test(lines[i])) {
        const event=lines[i++];
        events.push({from:+event[0],to:+event[1],message:event.slice(3)});
      }
      flows.push({name,lanes,events});
    }else if(kind==='?'){
      const [question,...options]=label.split('|');
      notes.push({kind,label:question,options});
    }else if(kind==='#') notes.push({kind,label,body:[lines[i++],lines[i++]]});
    else if(kind===':'){
      const code=[];
      while(i<lines.length&&!/^[#!=:]/.test(lines[i]))code.push(lines[i++]);
      notes.push({kind,label,body:code.join('\n')});
    }else if(kind==='!'){
      const [name,question,...body]=label.split('|');
      notes.push({kind,label:name,question,body});
    }else throw Error('Unexpected guide row in '+id+' '+row);
  }
  return [id,{title,flows,notes}];
}
export const guides=Object.fromEntries(raw.trim().split('\n@\n').map(parseModule));
function Decision({label,options}){
  return <figure className="guide-decision">
    <figcaption>{label}</figcaption>
    <div>{[0,2,4].map(i=><div key={options[i]}>
      <span>{options[i]}</span><b>{options[i+1]}</b>
    </div>)}</div>
  </figure>
}
export function Sequence({flow,hi}){
  const [cursor,move]=useState(0);
  const {events,lanes}=flow;
  const current=events[cursor];
  return <div className="seq">
    <div className="seq-controls">
      <button disabled={!cursor} onClick={()=>move(cursor-1)}>← {hi?'Peechhe':'Back'}</button>
      <span>{cursor+1} / {events.length}</span>
      <button onClick={()=>move((cursor+1)%events.length)}>{cursor===events.length-1?(hi?'Phir se':'Replay'):(hi?'Agla':'Next')} →</button>
    </div>
    <div className="seq-head">{lanes.map(name=><b key={name}>{name}</b>)}</div>
    <div className="seq-body">{events.map(({from,to,message},i)=>{
      const sender=lanes[from-1],receiver=lanes[to-1];
      return <button key={i} aria-label={sender+' → '+receiver+' · '+message} aria-pressed={cursor===i} onClick={()=>move(i)}>
        <span className="seq-label" style={{gridColumn:(Math.min(from,to)*2-1)+' / '+(Math.max(from,to)*2+1)}}>{message}</span>
        <span aria-hidden="true" className={'seq-arrow '+(from>to?'reverse':'')} style={{gridColumn:(Math.min(from,to)*2)+' / '+(Math.max(from,to)*2)}}/>
      </button>
    })}</div>
    <p aria-live="polite"><b>{lanes[current.from-1]} → {lanes[current.to-1]}</b> · {current.message}</p>
  </div>
}
export default function Guide({id,lang}){
  const [which,set]=useState(0),[local,switchLocal]=useState(0);
  const guide=guides[id.slice(4,6)],hi=lang??local;
  if(!guide)return null;
  const {title,flows,notes}=guide;
  const selected=flows[which];
  const anchor=i=>id+'-stage-'+i;
  const sections=notes.filter(n=>n.kind==='#');
  return <section className="mc-demo guide">
    <div className="mc-head"><small>MCP.{id.slice(4,6)} · {hi?'Detail mein samjho':'Architecture deep dive'}</small>
    {lang==null&&<button onClick={()=>switchLocal(1-local)}>{hi?'English':'Hinglish'}</button>}</div>
    <h2>{title}</h2>
    <nav className="guide-toc" aria-label="Guide sections">{sections.map((n,i)=><a key={n.label} href={'#'+anchor(i)}>{n.label}</a>)}</nav>
    <p>{hi?'Scenario chuno. Upar se neeche padho. Kisi bhi message ko chuno aur dekho kaun kisko bhej raha hai.':'Choose a scenario. Read down the lanes or select a message to trace its sender and receiver.'}</p>
    <div id="flows" className="mc-tabs">{flows.map((f,i)=><button key={f.name} aria-pressed={which===i} onClick={()=>set(i)}>{f.name}</button>)}</div>
    <Sequence key={selected.name} flow={selected} hi={hi}/>
    {notes.map(({kind,label,body,question,options})=>kind==='?'?<div key={label} id={label===notes[0].label?"decisions":undefined}><Decision label={label} options={options}/></div>:kind===':'?
      <figure key={label}><figcaption>{label}</figcaption><pre tabIndex={0}><code>{body}</code></pre></figure>:
      kind==='!'?<div className="guide-test" key={label}><small>{label}</small><p>{question}</p><details><summary>{hi?'Jawab dekho':'Reveal reasoning'}</summary><p>{body[hi]}</p></details></div>:
      <div key={label} id={sections[0].label===label?"deep-notes":undefined}><h3 id={anchor(sections.findIndex(n=>n.label===label))}>{label}</h3><p>{body[hi]}</p></div>)}
  </section>
}
