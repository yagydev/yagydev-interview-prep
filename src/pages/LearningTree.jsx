import { useEffect, useRef, useState } from 'react';
import { companions } from '../data/lessonResources.js';

const smallScreen = '(max-width: 900px)';

export function LearningTree({ path, lesson, done, concepts, selected, select }) {
  const drawer = useRef(null);
  const tree = useRef(null);
  const [mobile,setMobile] = useState(() => window.matchMedia(smallScreen).matches);
  const [query,setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const active = path.modules.find(m => m.lessons.includes(lesson));
  const [branch,setBranch] = useState(lesson.id);
  const [expanded,setExpanded] = useState([active.title]);
  useEffect(() => {
    const screen = window.matchMedia(smallScreen);
    const resize = () => setMobile(screen.matches);
    screen.addEventListener('change',resize);
    return () => screen.removeEventListener('change',resize);
  },[]);
  useEffect(() => {
    setExpanded(prev => prev.includes(active.title) ? prev : [...prev,active.title]);
    setQuery('');
    setBranch(lesson.id);
  },[active,lesson,selected]);

  function reveal() {
    const nav = tree.current;
    const row = nav?.querySelector('[aria-current="step"]');
    if (!row) return;
    const top = row.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    if (top < 0 || top + row.offsetHeight > nav.clientHeight) nav.scrollTop += top - 60;
  }
  useEffect(() => {
    const frame = requestAnimationFrame(reveal);
    return () => cancelAnimationFrame(frame);
  },[lesson,mobile]);

  function choose(item,concept) {
    drawer.current?.close();
    setQuery('');
    select(item.id,concept);
  }
  const groups = path.modules.map((m,index) => {
    const matchAll = !needle || (m.level+' '+m.title).toLowerCase().includes(needle);
    const rows = m.lessons.flatMap(item => {
      const matched = matchAll || [item.title,...companions(item.id).map(r=>r.title)].some(t=>t.toLowerCase().includes(needle));
      const children = (concepts[item.chapter] || []).filter(c=>matched || c.name.toLowerCase().includes(needle));
      return matched || children.length ? [{item,children}] : [];
    });
    return {m,index,rows};
  }).filter(g=>g.rows.length);
  const panel = <nav className="lt-tree" aria-label="Learning topics">
    <div className="lt-title"><b>Course outline</b>
      {mobile && <button onClick={()=>drawer.current.close()}>Close ×</button>}
    </div>
    <input type="search" placeholder="Search topics…" aria-label="Search topics" value={query} onChange={e=>setQuery(e.target.value)}/>
    <div className="lt-branches" ref={tree}>
      {!groups.length && <p role="status">No matching topic. Try a shorter phrase.</p>}
      {groups.map(({m,index,rows})=>{
        const open = !!needle || expanded.includes(m.title);
        return <div className="lt-group" key={m.title}>
          <button className="lt-parent" aria-expanded={open} disabled={!!needle} onClick={()=>setExpanded(open ? expanded.filter(t=>t!==m.title) : [...expanded,m.title])}>
            <span aria-hidden="true">{open?'▾':'▸'}</span>
            <span>{index+1}. {m.title}</span>
            <small>{m.lessons.filter(l=>done.includes(l.id)).length}/{m.lessons.length}</small>
          </button>
          {open && <ul>{rows.map(({item,children})=>{
            const current = item===lesson;
            const visible = !!needle || branch === item.id;
            return <li key={item.id}>
              <div className="lt-row">
              <button className="lt-child" aria-current={current?'step':undefined} onClick={()=>choose(item)}>
                <span>{done.includes(item.id)?'✓':path.lessons.indexOf(item)+1}</span>{item.title}
              </button>
              {!!children.length && !needle && <button className="lt-toggle" aria-label={'Subtopics for '+item.title}
                aria-expanded={visible} onClick={()=>setBranch(visible ? null : item.id)}>{visible?'−':'+'}</button>}
              </div>
              {visible && <ul>{children.map(c=><li key={c.id}>
                <button className="lt-leaf" aria-pressed={current && selected===c.id} onClick={()=>choose(item,c.id)}>{c.name}</button>
              </li>)}</ul>}
            </li>;
          })}</ul>}
        </div>;
      })}
    </div>
  </nav>;
  if (!mobile) return <aside className="lt-side">{panel}</aside>;
  return <>
    <button className="lt-open" onClick={()=>{drawer.current.showModal();reveal();}}>☰ Browse topics <small>{active.title}</small></button>
    <dialog className="lt-drawer" aria-label="Browse topics" ref={drawer}>{panel}</dialog>
  </>;
}

export function Concept({ item, back }) {
  const detail = item.en;
  return <section className="lt-detail">
    <button onClick={back}>← Return to lesson</button>
    {detail.flow && <div className="rh-flow" aria-label="Flow">{detail.flow.map((step, i) => <span key={step}>{i + 1}. {step}</span>)}</div>}
    <p>{detail.summary}</p>
    {detail.lens && <aside className="lt-lens"><b>{detail.lens.title}</b>
      <ul>{detail.lens.points.map(point => <li key={point}>{point}</li>)}</ul>
      <p>{detail.lens.decision}</p></aside>}
    <h3>How it works</h3>
    <p>{detail.understand}</p>
    <ul>{detail.points.map(point=><li key={point}>{point}</li>)}</ul>
    <h3>Worked example</h3>
    <p>{detail.example || detail.story}</p>
    <details><summary>Interview practice</summary>
      <p>{detail.question}</p>
      <details><summary>Compare your answer</summary><p>{detail.answer}</p></details>
    </details>
  </section>;
}
