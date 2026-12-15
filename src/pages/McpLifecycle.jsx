import {useState} from 'react';
import './mcpLifecycle.css';

const version='2025-11-25';
const request=(id,method,params)=>({jsonrpc:'2.0',id,method,params});
const reply=(id,result)=>({jsonrpc:'2.0',id,result});
const notify=(method,params)=>({jsonrpc:'2.0',method,params});
const scenarios=[
  ['normal','Approved lookup','Allowed lookup'],
  ['older','Supported fallback version','Purana version supported hai'],
  ['incompatible','Incompatible version','Version match nahi hua'],
  ['missing','Resources only','Sirf resources'],
  ['denied','Case permission denied','Case ka access nahi mila'],
  ['changed','Tool list changes','Tool list badal gayi'],
  ['timeout','Tool call times out','Tool ka timeout'],
  ['expired','HTTP session expires','HTTP session expire hua']
];
export function trace(mode,transport){
  const events=[];
  const add=(direction,label,en,hi,json)=>events.push({direction,label,en,hi,json});
  const http=transport==='http';
  const agreed=mode==='older'?'2025-06-18':mode==='incompatible'?'2024-11-05':version;
  const caps=mode==='missing'?{resources:{}}:{tools:{listChanged:true},resources:{subscribe:true}};
  const tool={name:'read_case_status',description:'Read the status of one assigned case',inputSchema:{type:'object',properties:{caseId:{type:'string'}},required:['caseId']}};
  add(0,http?'Streamable HTTP':'stdio',http?'The host prepares an HTTP client for the MCP endpoint. This example uses a session ID.':'The host launches a local server. The client writes JSON-RPC to its stdin and reads replies from stdout.',http?'Host HTTP endpoint ke liye client banata hai. Is example mein session ID milegi.':'Host local server shuru karta hai. Client stdin par request likhta hai aur stdout se reply padhta hai.');
  function init(id){
    add(1,'initialize','The client proposes a supported version and offers roots. It has not offered sampling.','Client supported version aur roots offer karta hai. Sampling offer nahi ki hai.',request(id,'initialize',{protocolVersion:version,capabilities:{roots:{listChanged:true}},clientInfo:{name:'ReviewDesk',version:'1.0.0'}}));
    add(-1,'InitializeResult','The server returns its chosen version and its own capabilities. Check the version before using any feature.','Server apna chosen version aur capabilities bhejta hai. Feature use karne se pehle version check karo.',reply(id,{protocolVersion:agreed,capabilities:caps,serverInfo:{name:'CaseDesk',version:'2.1.0'}}));
    if(mode==='incompatible')return;
    add(0,'Version accepted',mode==='older'?'The client also implements 2025-06-18. Both sides now use that revision.':'The client supports the selected revision. Keep the agreed version and peer capabilities for this connection.',mode==='older'?'Client 2025-06-18 bhi samajhta hai. Ab dono wahi revision use karenge.':'Client ko yeh revision aata hai. Is connection ka version aur capabilities save karo.',http?'MCP-Protocol-Version: '+agreed+'\nMcp-Session-Id: demo-'+id:undefined);
    add(1,'notifications/initialized','The client signals readiness. A notification has no request ID and gets no JSON-RPC reply.','Client ready hone ka signal deta hai. Notification ki ID aur JSON-RPC reply nahi hote.',notify('notifications/initialized'));
  }
  init(1);
  if(mode==='incompatible'){
    add(0,'Disconnect','This demo client only implements 2025-11-25 and 2025-06-18. Stop here without sending initialized.','Demo client sirf 2025-11-25 aur 2025-06-18 samajhta hai. Initialized bheje bina connection band karo.');
    return events;
  }
  if(mode==='missing'){
    add(1,'resources/list','Tools are absent. List permitted resources instead. Do not send tools/list or tools/call.','Tools nahi mile. Allowed resources ki list maango. Tools/list ya tools/call mat bhejo.',request(2,'resources/list',{}));
    add(-1,'Resource catalog','A policy is available, but it cannot answer the private case-status question. Offer a reviewer handoff.','Policy mili, lekin private case status nahi. Reviewer ko sawaal bhejo.',reply(2,{resources:[{uri:'policy://review/guide',name:'Review guide'}]}));
  }else{
    let id=2;
    const list=()=>add(1,'tools/list','Discover tool names and input schemas for the current caller.','Is caller ke liye tool names aur input schema maango.',request(id,'tools/list',{}));
    const catalog=()=>add(-1,'Tool catalog','The tool accepts a string caseId. Discovery alone does not grant access to C42.','Tool ko string caseId chahiye. List milne se C42 ka access nahi milta.',reply(id++,{tools:[tool]}));
    list();
    if(mode==='expired'){
      add(-1,'HTTP 404','The request carried an expired session ID. Discard it. Start a fresh handshake without the old ID.','Request mein purani session ID thi. Use hatao aur bina purani ID ke handshake phir karo.');
      id++;init(id++);list();
    }
    catalog();
    if(mode==='changed'){
      add(-1,'notifications/tools/list_changed','The catalog may have changed. Invalidate the cached schema and fetch the current list.','Purana schema hatao aur fresh list maango.',notify('notifications/tools/list_changed'));
      list();
      add(-1,'Empty catalog','The lookup is no longer offered. Remove it from the host and stop the planned call.','Ab lookup available nahi hai. Host se tool hatao aur planned call roko.',reply(id,{tools:[]}));
    }else if(mode==='denied'){
      add(0,'Host blocks action','Meera is not assigned to C42. The host blocks the request before transmission. The server must independently enforce access on received calls.','C42 Meera ko assigned nahi hai. Host request bhejne se pehle rokta hai. Server ko bhi har call par access check karna hai.');
    }else{
      add(1,'tools/call','The host checks consent and input. The server verifies current case access before reading any record.','Host consent aur input check karta hai. Server case padhne se pehle current access verify karta hai.',request(id,'tools/call',{name:tool.name,arguments:{caseId:'C42'}}));
      if(mode==='timeout'){
        add(1,'notifications/cancelled','The deadline elapsed. Stop waiting and request cancellation of this ordinary call. Cancellation does not prove the work stopped.','Deadline khatam hui. Wait roko aur is call ko cancel karne ka signal do. Kaam ruka ya nahi, abhi pakka nahi.',notify('notifications/cancelled',{requestId:id,reason:'Deadline exceeded'}));
      }else add(-1,'Tool result','Match the response ID to the call. Validate the content before displaying the status.','Response ID ko call se milao. Status dikhane se pehle content verify karo.',reply(id,{content:[{type:'text',text:'C42: awaiting clearer copy of page 2'}],isError:false}));
    }
  }
  add(0,http?'End HTTP session':'Close stdin',http?'For this session, send DELETE with the session ID and negotiated version, then close connections. A server may decline DELETE with 405.':'Close the input pipe, allow the child process time to exit and escalate only if it stays alive.',http?'Session ID aur agreed version ke saath DELETE bhejo, phir connections band karo. Server 405 bhi de sakta hai.':'Input pipe band karo. Child process ko exit ka time do. Zaroorat par hi termination escalate karo.');
  return events;
}

export default function McpLifecycle(){
  const [hi,setHi]=useState(()=>{try{return !!JSON.parse(localStorage.getItem('architect-v1-language'))?.hinglish}catch{return false}});
  const [mode,choose]=useState('normal'),[transport,via]=useState('http'),[step,go]=useState(1);
  const events=trace(mode,transport),event=events[step];
  const t=(a,b)=>hi?b:a;
  const select=m=>{choose(m);go(0)};
  const stop=mode==='incompatible',noTools=mode==='missing',blocked=mode==='denied'||mode==='changed';
  return <section className="mcp2" id="lifecycle">
    <div className="mcp2-top"><small>MCP.02 · Protocol 2025-11-25</small>
      <button onClick={()=>setHi(!hi)}>{hi?'Read in English':'Hinglish mein dekho'}</button></div>
    <h2>{t('Can Meera read case C42?', 'Meera C42 ka status dekh sakti hai?')}</h2>
    <p>{t('The review app hosts a client. CaseDesk is the MCP server. Change a scenario to see which messages actually cross the connection.','Review app mein client hai aur CaseDesk MCP server hai. Scenario badlo aur dekho kaunse messages sach mein jaate hain.')}</p>
    <div className="mcp2-controls">
      <label>Transport<select value={transport} onChange={e=>{via(e.target.value);select(mode==='expired'?'normal':mode)}}><option value="http">Streamable HTTP</option><option value="stdio">stdio</option></select></label>
      <label>Scenario<select value={mode} onChange={e=>select(e.target.value)}>{scenarios.map(([key,en,h])=><option key={key} value={key} disabled={key==='expired'&&transport==='stdio'}>{t(en,h)}</option>)}</select></label>
    </div>
    <h3>{t('01 · Lifecycle flowchart','01 · Connection ka flow')}</h3>
    <div className="mcp2-chart">
      <div className="mcp2-node">{transport==='http'?'HTTP endpoint':'Local process'} → initialize → InitializeResult</div>
      <div className="mcp2-fork"><b>{t('Client supports the returned version?','Client ko yeh version aata hai?')}</b><span className={stop?'hit':''}>No → {t('Disconnect','Connection band')}</span></div>
      <div className={'mcp2-node '+(!stop?'hit':'')}>Yes ↓ notifications/initialized</div>
      <div className="mcp2-fork"><b>{t('Server advertises tools?','Server ne tools offer kiye?')}</b><span className={noTools?'hit':''}>No → {t('Use available resources or stop','Allowed resource lo ya ruko')}</span></div>
      <div className="mcp2-node">Yes ↓ tools/list → {t('Check name and schema','Naam aur schema dekho')}</div>
      <div className="mcp2-fork"><b>{t('Tool present and action allowed?','Tool mila aur access hai?')}</b><span className={blocked?'hit':''}>No → {t('Stop or refresh the catalog','Ruko ya list phir lao')}</span></div>
      <div className={'mcp2-node '+(!stop&&!noTools&&!blocked?'hit':'')}>Yes ↓ tools/call → {t('Server checks access','Server access check karega')}</div>
      <div className="mcp2-ends"><span>{t('Result → validate','Result → check karo')}</span><span>{t('Error → classify','Error → wajah dekho')}</span><span className={mode==='timeout'?'hit':''}>{t('Timeout → cancel','Timeout → cancel karo')}</span></div>
      <div className="mcp2-node">{t('Continue operations ↻ or close transport','Agla operation ↻ ya transport band karo')}</div>
    </div>
    <p className="mcp2-note">{t('Catalog change → discover again. HTTP 404 with session ID → restart initialization without the stale ID.','List badli toh discovery repeat karo. Session ID par HTTP 404 aaya toh purani ID hata kar initialize karo.')}</p>
    <h3>{t('02 · Client / server sequence','02 · Client aur server ki baatcheet')}</h3>
    <div className="mcp2-lanes"><b>ReviewDesk · Client</b><b>CaseDesk · Server</b></div>
    <div className="mcp2-wire">{events.map(({direction,label},i)=>
      <button key={i} onClick={()=>go(i)} aria-pressed={i===step} aria-label={(i+1)+' '+(direction===1?'Client to server':direction===-1?'Server to client':'Local or transport')+' '+label}>
        <span>{direction===-1?'◀':direction===1?'●':'·'}</span><code>{label}</code><span>{direction===1?'▶':direction===-1?'●':'·'}</span>
      </button>)}</div>
    <div className="mcp2-detail" aria-live="polite"><small>{step+1} / {events.length} · {event.direction===1?'Client → Server':event.direction===-1?'Server → Client':'Local / transport'}</small>
      <strong>{event.label}</strong><p>{t(event.en,event.hi)}</p>
      {event.json&&<pre>{typeof event.json==='string'?event.json:JSON.stringify(event.json,null,2)}</pre>}
    </div>
    <div className="mcp2-top"><button disabled={step===0} onClick={()=>go(step-1)}>← {t('Back','Pichhla')}</button>
      <button onClick={()=>go(step===events.length-1?0:step+1)}>{step===events.length-1?t('Restart','Phir se'):t('Next message','Agla message')} →</button></div>
  </section>
}
