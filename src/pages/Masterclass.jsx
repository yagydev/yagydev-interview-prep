import { useHinglish } from '../useLang.js';
import {Progress} from './McpTrack.jsx';
import {useEffect,useRef,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import { mcGroups, mcTopics } from '../dataMc.js';
import { kitGroups } from '../dataKit.js';
import './listing.css';
import './masterclass.css';

// New kit groups ending in Masterclass become series automatically.
export const series=kitGroups.filter(g=>g.name.endsWith('Masterclass')||g.name==='System Design').map(g=>({...g,items:[...g.items].sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true}))})).sort((a,b)=>Number(b.name==='MCP Masterclass')-Number(a.name==='MCP Masterclass'));
export const lessons=series.flatMap(g=>g.items);
const modules=series.find(g=>g.name==='MCP Masterclass').items;
const href=k=>'/masterclass/'+k.id;
const splitTitle=t=>{const i=t.indexOf(' — ');return i>0?[t.slice(0,i),t.slice(i+3)]:['',t]};
const feItem=t=>({id:t.id,to:'/masterclass/frontend/'+t.id,badge:t.n,text:t.title});
function readOpen(){try{return JSON.parse(sessionStorage.getItem('mc-open')||'{}')}catch{return {}}}
function useHeads(pathname){
  const [heads,setHeads]=useState([]);
  useEffect(()=>{
    setHeads([]);
    const scan=()=>{
      const main=document.querySelector('.mc-layout main'); if(!main||main.classList.contains('mc-fullhome'))return;
      const list=[...main.querySelectorAll('h2')].filter(h=>h.textContent.trim().length>2&&h.getClientRects().length).slice(0,16);
      list.forEach((h,i)=>{if(!h.id)h.id='mc-sec-'+i});
      setHeads(list.length>1?list.map(h=>[h.id,h.textContent.trim().replace(/^\d+\s*·\s*/,'')]):[]);
    };
    const a=setTimeout(scan,500),b=setTimeout(scan,1800);return()=>{clearTimeout(a);clearTimeout(b)};
  },[pathname]);
  return heads;
}
function Nav({id,learned,pathname,close,tick}){
  const ref=useRef(null);
  const heads=useHeads(pathname);
  const [q,setQ]=useState('');
  const [open,setOpen]=useState(readOpen);
  const fe=mcTopics.find(t=>pathname==='/masterclass/frontend/'+t.id);
  const onFe=pathname.replace(/\/$/,'').startsWith('/masterclass/frontend');
  const groups=[
    ...series.map(g=>({key:g.name,name:g.name,count:g.items.filter(k=>learned.includes(k.id)).length,total:g.items.length,
      items:g.items.map(k=>{const [badge,text]=splitTitle(k.title);return {id:k.id,to:href(k),badge,text}})})),
    {key:'fe',name:'Frontend and AI architecture',count:mcTopics.filter(t=>learned.includes(t.id)).length,total:mcTopics.length,
      sub:mcGroups.map(g=>({name:g.name,items:g.items.map(feItem)}))}
  ];
  const activeKey=fe||onFe?'fe':(series.find(g=>g.items.some(k=>k.id===id))||{}).name;
  const activeId=fe?fe.id:id;
  useEffect(()=>{if(!activeKey)return;setOpen(o=>{if(o[activeKey])return o;const n={...o,[activeKey]:true};try{sessionStorage.setItem('mc-open',JSON.stringify(n))}catch{}return n})},[activeKey]);
  useEffect(()=>{ // keep the current page visible inside the sidebar, without scrolling the page
    const el=ref.current?.querySelector('[aria-current=page]');const box=el?.closest('.mc-side,.mc-drawer');
    if(!el||!box||!box.clientHeight)return;
    box.scrollTop+=el.getBoundingClientRect().top-box.getBoundingClientRect().top-box.clientHeight/2+el.clientHeight/2;
  },[pathname,id,tick,open]);
  const toggle=k=>setOpen(o=>{const n={...o,[k]:!o[k]};try{sessionStorage.setItem('mc-open',JSON.stringify(n))}catch{}return n});
  const t=q.trim().toLowerCase();
  const match=i=>!t||(i.badge+' '+i.text).toLowerCase().includes(t);
  const link=i=><Link key={i.id} to={i.to} className={'mc-item'+(learned.includes(i.id)?' done':'')} aria-current={i.id===activeId?'page':undefined} onClick={close}>
    {i.badge&&<b>{i.badge}</b>}<em>{i.text}</em>{learned.includes(i.id)&&<i aria-label="completed">✓</i>}</Link>;
  const row=i=>i.id===activeId&&heads.length>1&&!t
    ?<div key={i.id}>{link(i)}<ul className="ib-secnav" aria-label="On this page">{heads.map(([hid,h])=><li key={hid}><a href={'#'+hid} onClick={close}>{h}</a></li>)}</ul></div>
    :link(i);
  let shown=0;
  const body=groups.map(g=>{
    const list=g.sub?g.sub.map(x=>({...x,items:x.items.filter(match)})).filter(x=>x.items.length):g.items.filter(match);
    const n=g.sub?list.reduce((a,x)=>a+x.items.length,0):list.length; shown+=n;
    if(t&&!n)return null;
    const isOpen=t?true:!!open[g.key];
    return <section key={g.key} className="mc-grp">
      <button type="button" className="mc-gh" aria-expanded={isOpen} onClick={()=>toggle(g.key)} disabled={!!t}>
        <span className="mc-chev" aria-hidden="true">{isOpen?'▾':'▸'}</span><strong>{g.name}</strong><small>{t?n:g.count+'/'+g.total}</small><i className="mc-gp" style={{'--p':(100*g.count/g.total)+'%'}} aria-hidden="true"/></button>
      {isOpen&&<div className="mc-gb">
        {g.sub?<><Link to="/masterclass/frontend" className="mc-item mc-all" aria-current={onFe&&!fe?'page':undefined} onClick={close}><em>Overview of all 24 topics</em></Link>
          {list.map(x=><div key={x.name}><span className="mc-sub">{x.name}</span>{x.items.map(row)}</div>)}</>:list.map(row)}
      </div>}
    </section>;
  });
  const nextMcp=series[0]?.items.find(k=>!learned.includes(k.id));
  return <nav aria-label="Masterclass lessons" ref={ref}>
    <div className="mc-top">
      <Link className="mc-home" to="/masterclass" aria-current={!activeKey&&!onFe?'page':undefined} onClick={close}>All classes</Link>
      <input type="search" className="mc-filter" placeholder="Filter lessons" aria-label="Filter lessons" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='Escape')setQ('')}}/>
    </div>
    {!t&&nextMcp&&<Link className="mc-next" to={href(nextMcp)} onClick={close}>Continue · {splitTitle(nextMcp.title)[0]||nextMcp.title} →</Link>}
    {body}
    {t&&!shown&&<p className="mc-none">No lesson matches “{q}”.</p>}
  </nav>;
}
export function ClassPanel({id,learned}){
  const drawer=useRef(null);const {pathname}=useLocation();const [tick,setTick]=useState(0);
  const fe=mcTopics.find(t=>pathname==='/masterclass/frontend/'+t.id);
  const onFe=pathname.replace(/\/$/,'').startsWith('/masterclass/frontend');
  const active=lessons.find(k=>k.id===id)||(fe&&{title:fe.n+' '+fe.title})||(onFe&&{title:'Frontend and AI'});
  useEffect(()=>{drawer.current?.close()},[id,pathname]);
  const close=()=>drawer.current?.close();
  return <><aside className="mc-side"><Nav id={id} learned={learned} pathname={pathname} tick={0}/></aside>
    <button className="mc-open" onClick={()=>{drawer.current.showModal();setTick(x=>x+1)}}>☰ All classes <span>{active?.title||'Masterclass'}</span></button>
    <dialog className="mc-drawer" aria-label="All classes" ref={drawer} onClick={e=>{if(e.target===drawer.current)drawer.current.close()}}>
      <div><button onClick={()=>drawer.current.close()}>Close ×</button><Nav id={id} learned={learned} pathname={pathname} close={close} tick={tick}/></div>
    </dialog></>;
}
export function ClassHome({learned,toggle,save,error}){
  const [q,setQ]=useState('');
  const needle=q.trim().toLowerCase();
  const groups=[
    ...series.map(g=>({name:g.name,items:g.items.map(k=>{const [badge,text]=splitTitle(k.title);return {id:k.id,to:href(k),badge,text,sum:k.summary}})})),
    {name:'Frontend and AI architecture',items:mcTopics.map(t=>({id:t.id,to:'/masterclass/frontend/'+t.id,badge:t.n,text:t.title,sum:t.sum}))}
  ];
  const all=groups.reduce((n,g)=>n+g.items.length,0), done=groups.reduce((n,g)=>n+g.items.filter(i=>learned.includes(i.id)).length,0);
  const shown=groups.map(g=>({...g,its:g.items.filter(i=>!needle||(i.badge+' '+i.text+' '+(i.sum||'')).toLowerCase().includes(needle))})).filter(g=>g.its.length);
  const nextMcp=series[0]?.items.find(k=>!learned.includes(k.id));
  return <div className="mc-layout mc-full"><ClassPanel learned={learned}/><main className="mc-fullhome ibx">
    <h1 className="page">Masterclass</h1>
    <p className="lead">{all} lessons in {groups.length} tracks. Trace a request, inspect the messages and decide how the system should recover. Mark lessons complete as you go.</p>
    <div className="ibx-top">
      <input className="ib-filter" type="search" placeholder="Search all lessons…" aria-label="Search all masterclass lessons" value={q} onChange={e=>setQ(e.target.value)}/>
      <span className="ibx-stat"><b>{done}</b> / {all} completed</span>
    </div>
    {error&&<p role="alert">Browser storage unavailable. Changes only last on this page.</p>}
    {!needle&&nextMcp&&<Link className="ibx-resume" to={href(nextMcp)}><small>Next lesson</small><b>{nextMcp.title}</b><span>Open →</span></Link>}
    {!needle&&<Progress items={modules} learned={learned} save={save}/>}
    {shown.map(g=>{const d=g.items.filter(i=>learned.includes(i.id)).length;return <section key={g.name} className="mc-track"><h2>{g.name} <small>{d}/{g.items.length} completed</small></h2>
      <div className="ibx-grid">{g.its.map(i=><article key={i.id} className={'ibx-card'+(learned.includes(i.id)?' is-done':'')}>
        <Link to={i.to}>{i.badge&&<span className="ibx-num">{i.badge}</span>}<strong>{i.text}</strong>{i.sum&&<p>{i.sum}</p>}</Link>
        <label className="mc-check"><input type="checkbox" aria-label={'Completed '+i.text} checked={learned.includes(i.id)} onChange={()=>toggle(i.id)}/>{learned.includes(i.id)?'Completed':'Mark as complete'}</label>
        <i style={{'--p':learned.includes(i.id)?'100%':'0%'}} aria-hidden="true"/></article>)}</div></section>;})}
    {needle&&!shown.length&&<p className="ib-count">No lesson matches “{q}”.</p>}
    {!needle&&<section className="mc-track"><h2>More</h2><div className="ibx-grid">
      <article className="ibx-card ibx-guide"><Link to="/masterclass/interview"><span className="ibx-num">Q&amp;A</span><strong>Interview question bank</strong><p>11 modules and 247 real interview questions with architect answers, stories and a mock round for each.</p></Link></article>
      <article className="ibx-card"><Link to="/masterclass/frontend"><span className="ibx-num">FE</span><strong>Frontend and AI overview</strong><p>24 topics from JavaScript internals to agentic AI frontends and system design cases, in English and Hinglish.</p></Link></article>
    </div></section>}
  </main></div>;
}

const examples=[
  ['Resource','Policy client','PolicyDesk','resources/read','policy://onboarding/address','Meera needs the current address policy. The application chooses a document URI and checks its source and effective date.','Meera ko address policy chahiye. App URI se document laati hai aur source aur date verify karti hai.','The policy allows a clearer copy of the affected page.','Policy ke hisaab se sirf dhundhle page ki clear copy chalegi.'],
  ['Tool','Case client','CaseDesk','tools/call','read_case_status({caseId: "C42"})','The model suggests a lookup. The host validates the arguments. CaseDesk checks Meera’s assignment before querying the case service.','Model lookup suggest karta hai. Host arguments check karta hai. CaseDesk record padhne se pehle Meera ka access verify karta hai.','The file exists. Page two is unreadable.','File mil gayi. Doosra page padha nahi ja raha.'],
  ['Prompt','Policy client','PolicyDesk','prompts/get','draft_page_request(page: 2)','Meera selects a template. PolicyDesk supplies reusable instructions. The host uses approved evidence to prepare a draft.','Meera template chunti hai. PolicyDesk instructions deta hai. Host verified evidence se draft banata hai.','A draft appears for review. No message is sent.','Draft review ke liye dikhta hai. Customer ko kuch nahi bheja gaya.']
];
export function Foundations(){
  const hi=useHinglish();
  const [index,set]=useState(0),[denied,deny]=useState(false);
  const [type,client,server,method,arg,en,h,out,hout]=examples[index];
  const t=(a,b)=>hi?b:a;
  return <section className="mc-demo">
    <div className="mc-head"><small>MCP.01 · C42</small></div>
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
