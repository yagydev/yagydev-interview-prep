import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ClassPanel } from './Masterclass.jsx';
import { useLearnedKit } from './Kit.jsx';
import { mcTopics, mcGroups } from '../data.js';
import { FlowViz, CompareViz } from './FlowViz.jsx';

const LABELS = {
  en: { best: 'Interview-ready answer', bSay: 'Your 30-second answer', bQ: 'A tricky question', bA: 'Answer', bPit: 'Five senior pitfalls', bAi: 'In an AI app', bTake: 'Senior takeaway', story: 'The story', concepts: 'Key concepts in depth', explain: 'How it works', example: 'Worked example', archAngle: 'AI architect angle', codeL: 'Code', flow: 'Diagrams and flows', ai: 'Think like an AI solution architect', ex: 'A real scenario', pit: 'Watch out', qa: 'Interview questions', ck: 'Checklist before you ship', ref: 'Official reference', lead: 'Pick a topic below. Each page has the story, the key ideas, diagrams, the AI solution architect view, a real scenario, interview questions and a checklist.' },
  hi: { best: 'Interview ke liye taiyar jawab', bSay: 'Aapka 30 second ka jawab', bQ: 'Ek ulajhane wala sawal', bA: 'Jawab', bPit: 'Senior ki paanch galtiyan', bAi: 'AI app mein', bTake: 'Senior ka nishkarsh', story: 'Kahani', concepts: 'Mukhya concepts, poori detail me', explain: 'Yeh kaise kaam karta hai', example: 'Udaharan', archAngle: 'AI architect ka nazariya', codeL: 'Code', flow: 'Diagrams aur flows', ai: 'AI solution architect ki tarah sochiye', ex: 'Ek asli scenario', pit: 'Dhyaan rakhein', qa: 'Interview ke sawal', ck: 'Ship karne se pehle checklist', ref: 'Official reference', lead: 'Neeche se topic chuniye. Har page par kahani, mukhya ideas, diagrams, AI solution architect ka nazariya, asli scenario, interview sawal aur checklist hai.' },
};
function useLang() {
  const [lang, set] = useState(() => { try { return localStorage.getItem('mc-lang') || 'en'; } catch { return 'en'; } });
  const setLang = l => { set(l); try { localStorage.setItem('mc-lang', l); } catch {} };
  return [lang, setLang];
}
function Toggle({ lang, setLang }) {
  return <div className="langtog" role="group" aria-label="Language">
    <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'}>English</button>
    <button className={lang === 'hi' ? 'on' : ''} onClick={() => setLang('hi')} aria-pressed={lang === 'hi'}>Hinglish</button>
  </div>;
}
export function FrontendIndex() {
  const [learned] = useLearnedKit(); const [lang, setLang] = useLang(); const L = LABELS[lang];
  return <div className="mc-layout mc-wide"><ClassPanel learned={learned} /><main>
    <div className="crumb"><Link to="/masterclass">Masterclass</Link> › Frontend and AI</div>
    <h1 className="page">Frontend and AI architecture masterclass</h1>
    <p className="lead">{lang === 'en' ? '24 topics from JavaScript internals to agentic AI frontends and system design cases, each written for an AI solution architect, in English and Hinglish.' : '24 topics, JavaScript internals se agentic AI frontends aur system design cases tak, har ek AI solution architect ke nazariye se, English aur Hinglish me.'}</p>
    <p className="lead">{L.lead}</p>
    <Toggle lang={lang} setLang={setLang} />
    {mcGroups.map(g => <section key={g.name}><h2 className="sec">{g.name}</h2><div className="cards">{g.items.map(k => <Link key={k.id} to={'/masterclass/frontend/' + k.id}><b>{k.n} · {k.title}</b><span>{lang === 'en' ? k.sum : k.hsum}</span></Link>)}</div></section>)}
  </main></div>;
}

function Block({ cls, title, children }) { return <section className={'mcs ' + cls}><h2>{title}</h2>{children}</section>; }

export function FrontendPage() {
  const { id } = useParams(); const [learned, toggle] = useLearnedKit(); const [lang, setLang] = useLang(); const L = LABELS[lang];
  const i = mcTopics.findIndex(t => t.id === id); const t = mcTopics[i];
  if (!t) return <div className="wrap"><h1 className="page">Topic not found</h1><Link to="/masterclass">Masterclass</Link></div>;
  const c = t[lang]; const prev = mcTopics[i - 1], next = mcTopics[i + 1];
  return <div className="mc-layout mc-wide"><ClassPanel learned={learned} /><main className="mc" key={id}>
    <div className="crumb"><Link to="/masterclass">Masterclass</Link> › <Link to="/masterclass/frontend">Frontend and AI</Link> › {t.group}</div>
    <h1 className="page"><small className="fn">{t.n}</small> {t.title}</h1>
    <p className="oneline">{lang === 'en' ? t.sum : t.hsum}</p>
    <div className="mctools"><Toggle lang={lang} setLang={setLang} /><a className="refbtn" href={t.ref} target="_blank" rel="noreferrer">{L.ref} ↗ <small>{new URL(t.ref).hostname}</small></a></div>
    <Block cls="story" title={L.story}><p>{c.story}</p></Block>
    {t.best && t.best[lang] && (() => { const b = t.best[lang]; return <Block cls="best" title={L.best}>
      <div className="bsay"><h3>{L.bSay}</h3><p>{b.say}</p></div>
      <div className="bgrid">
        <div className="btq"><h3>{L.bQ}</h3><p className="bq">{b.tq}</p><h4>{L.bA}</h4><p>{b.ta}</p></div>
        <div className="bpit"><h3>{L.bPit}</h3><ol>{b.pit.map((x, i) => <li key={i}>{x}</li>)}</ol></div>
      </div>
      <div className="bai"><h3>{L.bAi}</h3><p>{b.ai}</p></div>
      <p className="btake"><b>{L.bTake}:</b> {b.take}</p>
    </Block>; })()}
    <Block cls="concepts" title={L.concepts}>{t.deep && t.deep[lang] ? <div className="clist">{c.concepts.map(([a, b], k) => { const d = t.deep[lang][k], code = t.deep.code && t.deep.code[k]; return <article key={k} className="deepc"><h3><span>{k + 1}</span>{a}</h3><p className="gist">{b}</p>{d && <><div className="dx"><h4>{L.explain}</h4><p>{d.x}</p></div><div className="de"><h4>{L.example}</h4><p>{d.e}</p></div><div className="da"><h4>{L.archAngle}</h4><p>{d.a}</p></div></>}{code && <pre className="dcode"><code>{code}</code></pre>}</article>; })}</div> : <div className="cgrid">{c.concepts.map(([a, b], k) => <div key={k}><h3>{a}</h3><p>{b}</p></div>)}</div>}</Block>
    <Block cls="flows" title={L.flow}>{t.d.map((d, k) => <figure key={k}><figcaption>{d.t}</figcaption>{d.steps ? <FlowViz d={d} x={t.fx && t.fx[k] && t.fx[k][lang]} lang={lang} /> : <CompareViz d={d} x={t.fx && t.fx[k] && t.fx[k][lang]} lang={lang} />}</figure>)}</Block>
    <Block cls="ai" title={L.ai}><p>{c.ai}</p></Block>
    <Block cls="ex" title={L.ex}><p>{c.ex}</p></Block>
    <Block cls="pit" title={L.pit}><ul>{c.pit.map((p, k) => <li key={k}>{p}</li>)}</ul></Block>
    <Block cls="qa2" title={L.qa}>{c.qa.map(([q, a], k) => <details key={k}><summary>{q}</summary><p>{a}</p></details>)}</Block>
    <Block cls="ck" title={L.ck}><ul>{c.ck.map((p, k) => <li key={k}>{p}</li>)}</ul></Block>
    <label className="mc-check"><input type="checkbox" checked={learned.includes(t.id)} onChange={() => toggle(t.id)} />{learned.includes(t.id) ? 'Completed · ' + t.n : 'Mark this topic complete'}</label>
    <nav className="pager">
      {prev ? <Link to={'/masterclass/frontend/' + prev.id}><small>Previous</small>{prev.n} · {prev.title}</Link> : <span />}
      {next ? <Link to={'/masterclass/frontend/' + next.id}><small>Next</small>{next.n} · {next.title}</Link> : <span />}
    </nav>
  </main></div>;
}
