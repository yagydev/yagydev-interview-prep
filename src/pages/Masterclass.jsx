import {Progress} from './McpTrack.jsx';
import {useEffect,useRef,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {kitGroups,mcGroups,mcTopics} from '../data.js';
import './masterclass.css';

// New kit groups ending in Masterclass become series automatically.
export const series=kitGroups.filter(g=>g.name.endsWith('Masterclass')||g.name==='System Design').map(g=>({...g,items:[...g.items].sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true}))})).sort((a,b)=>Number(b.name==='MCP Masterclass')-Number(a.name==='MCP Masterclass'));
export const lessons=series.flatMap(g=>g.items);
const modules=series.find(g=>g.name==='MCP Masterclass').items;
const href=k=>'/masterclass/'+k.id;
export function ClassPanel({id,learned}){
  const drawer=useRef(null);const {pathname}=useLocation();
  const fe=mcTopics.find(t=>pathname==='/masterclass/frontend/'+t.id);
  const onFe=pathname.startsWith('/masterclass/frontend');
  const active=lessons.find(k=>k.id===id)||(fe&&{title:fe.n+' '+fe.title})||(onFe&&{title:'Frontend and AI'});
  useEffect(()=>{drawer.current?.close()},[id,pathname]);
  const nav=<nav aria-label="Masterclass lessons">
    <Link className="mc-home" to="/masterclass" aria-current={!active?'page':undefined}>All classes</Link>
    <Progress compact items={modules} learned={learned}/>
    {series.map(group=><section key={group.name}><h3>{group.name}</h3>
      {group.items.map(k=><Link key={k.id} to={href(k)} aria-current={k.id===id?'page':undefined} onClick={()=>drawer.current?.close()}>{learned.includes(k.id)?'✓ ':''}{k.title}</Link>)}
    </section>)}
    <section><h3>Frontend and AI architecture</h3>
      <Link to="/masterclass/frontend" aria-current={pathname.replace(/\/$/,'')==='/masterclass/frontend'?'page':undefined}>All 24 topics · English and Hinglish</Link>
      {mcGroups.map(g=><div key={g.name}><span>{g.name}</span>{g.items.map(t=><Link key={t.id} to={'/masterclass/frontend/'+t.id} aria-current={fe&&fe.id===t.id?'page':undefined}>{learned.includes(t.id)?'✓ ':''}{t.n} · {t.title}</Link>)}</div>)}
    </section>
  </nav>;
  return <><aside className="mc-side">{nav}</aside>
    <button className="mc-open" onClick={()=>drawer.current.showModal()}>☰ All classes <span>{active?.title||'Masterclass'}</span></button>
    <dialog className="mc-drawer" aria-label="All classes" ref={drawer} onClick={e=>{if(e.target===drawer.current)drawer.current.close()}}>
      <div><button onClick={()=>drawer.current.close()}>Close ×</button>{nav}</div>
    </dialog></>;
}
export function ClassHome({learned,toggle,save,error}){
  return <div className="mc-layout mc-full"><ClassPanel learned={learned}/><main className="mc-fullhome">
    <h1 className="page">Masterclass</h1>
    <p className="lead">Trace a request, inspect the messages and decide how the system should recover.</p>
    <Progress items={modules} learned={learned} save={save}/>
    {error&&<p role="alert">Browser storage unavailable. Changes only last on this page.</p>}
    {series.map(g=><section key={g.name}><h2>{g.name}</h2>{g.items.map(k=><article key={k.id} className="track-card">
      <Link to={href(k)}><strong>{k.title} →</strong><span>{k.summary}</span></Link>
      <label className="mc-check"><input type="checkbox" aria-label={'Completed '+k.title} checked={learned.includes(k.id)} onChange={()=>toggle(k.id)}/>{learned.includes(k.id)?'Completed':'Mark as complete'}</label>
    </article>)}</section>)}
    <section><h2>Frontend and AI architecture</h2>
      <article className="track-card"><Link to="/masterclass/frontend"><strong>24 topics, English and Hinglish →</strong><span>JavaScript internals to agentic AI frontends and system design cases. Every concept has an explanation, a worked example, the AI architect angle and code.</span></Link></article>
      {mcTopics.map(t=><article key={t.id} className="track-card"><Link to={'/masterclass/frontend/'+t.id}><strong>{t.n} · {t.title} →</strong><span>{t.sum}</span></Link>
        <label className="mc-check"><input type="checkbox" aria-label={'Completed '+t.title} checked={learned.includes(t.id)} onChange={()=>toggle(t.id)}/>{learned.includes(t.id)?'Completed':'Mark as complete'}</label></article>)}
    </section>
  </main></div>;
}

const examples=[
  ['Resource','Policy client','PolicyDesk','resources/read','policy://onboarding/address','Meera needs the current address policy. The application chooses a document URI and checks its source and effective date.','Meera ko address policy chahiye. App URI se document laati hai aur source aur date verify karti hai.','The policy allows a clearer copy of the affected page.','Policy ke hisaab se sirf dhundhle page ki clear copy chalegi.'],
  ['Tool','Case client','CaseDesk','tools/call','read_case_status({caseId: "C42"})','The model suggests a lookup. The host validates the arguments. CaseDesk checks Meera’s assignment before querying the case service.','Model lookup suggest karta hai. Host arguments check karta hai. CaseDesk record padhne se pehle Meera ka access verify karta hai.','The file exists. Page two is unreadable.','File mil gayi. Doosra page padha nahi ja raha.'],
  ['Prompt','Policy client','PolicyDesk','prompts/get','draft_page_request(page: 2)','Meera selects a template. PolicyDesk supplies reusable instructions. The host uses approved evidence to prepare a draft.','Meera template chunti hai. PolicyDesk instructions deta hai. Host verified evidence se draft banata hai.','A draft appears for review. No message is sent.','Draft review ke liye dikhta hai. Customer ko kuch nahi bheja gaya.']
];
export function Foundations(){
  const [hi,language]=useState(()=>{try{return !!JSON.parse(localStorage.getItem('architect-v1-language'))?.hinglish}catch{return false}});
  const [index,set]=useState(0),[denied,deny]=useState(false);
  const [type,client,server,method,arg,en,h,out,hout]=examples[index];
  const t=(a,b)=>hi?b:a;
  return <section className="mc-demo">
    <div className="mc-head"><small>MCP.01 · C42</small><button onClick={()=>language(!hi)}>{hi?'English':'Hinglish'}</button></div>
    <h2>{t('One host, two independent connections','Ek host, do alag connections')}</h2>
    <p>{t('Meera needs a policy, a live case status and a draft. Choose a primitive to trace its route.','Meera ko policy, case ka status aur ek draft chahiye. Neeche option chuno aur dekho request kahaan jaati hai.')}</p>
    <div className="mc-tabs">{examples.map(([label],i)=><button key={label} aria-pressed={i===index} onClick={()=>{set(i);deny(false)}}>{label}</button>)}</div>
    <div className="mc-architecture">
      <div className="mc-host"><strong>ReviewDesk · Host</strong><span>Meera · UI · Model · Consent</span>
        <div className="mc-pair">{['Policy client','Case client'].map(c=><b className={client===c?'lit':''} key={c}>{c}</b>)}</div>
      </div>
      <div className="mc-pair">{['PolicyDesk','CaseDesk'].map((s,i)=><div key={s} className={server===s?'lit':''}>
        <span>↓ {s===server?method:'MCP'} ↑</span><b>{s}<br/><small>MCP server</small></b>
        <span>{denied&&s===server?'✕':'↕'}</span><b>{i?'Case API':'Policy library'}</b>
      </div>)}</div>
    </div>
    <div className="mc-result" aria-live="polite"><small>{type} · {client} → {server}</small><code>{arg}</code>
      <p>{t(en,h)}</p><strong>{denied?t('Access denied. The server returns no private data. The other connection remains independent.','Access nahi mila. Server private data nahi bhejega. Doosra connection alag chalta rahega.'):t(out,hout)}</strong></div>
    <button aria-pressed={denied} onClick={()=>deny(!denied)}>{denied?t('Restore access','Access wapas do'):t('What if access is revoked?','Agar access hat jaaye?')}</button>
  </section>
}
