import { useState } from 'react';
import { Link } from 'react-router-dom';
import { patterns } from '../data.js';
import { reviews, references } from '../data/designReviews.js';
import { useLang } from '../useLang.js';

export function Review({ n, hi }) {
  const entry = reviews[n];
  const [question, answer] = hi ? entry.hi : entry.en;
  const [label, url] = references[entry.source];
  return <div className="review-case" lang={hi ? 'hi-Latn' : 'en'}>
    <strong>{hi ? 'Design review · Apna faisla samjhao' : 'Design review · Defend your decision'}</strong>
    <h3>{question}</h3>
    <p>{hi ? 'Pehle constraint batao. Kya badloge aur kaise test karoge?' : 'Name the constraint. What would you change, and how would you test it?'}</p>
    <details>
      <summary>{hi ? 'Faisla aur test dekho' : 'Reveal the decision and test'}</summary>
      <p>{answer}</p>
      <a href={url} target="_blank" rel="noreferrer">{hi ? 'Aur padho' : 'Further reading'} · {label} ↗</a>
    </details>
  </div>;
}

export function Practice() {
  const [index, setIndex] = useState(0);
  const [lang, setLang] = useLang();
  const hi = lang === 'hi';
  const current = patterns[index];
  return <section className="review-practice">
    <div className="review-actions">
      <b>{hi ? 'Architect interview ki practice' : 'Architect interview practice'} · {index + 1}/{patterns.length}</b>
      <div className="langtog">{['English','Hinglish'].map((name,i) =>
        <button key={name} type="button" className={hi===!!i?'on':''} aria-pressed={hi===!!i} onClick={()=>setLang(i?'hi':'en')}>{name}</button>)}</div>
    </div>
    <select aria-label="Design review topic" value={index} onChange={e=>setIndex(Number(e.target.value))}>
      {patterns.map((p,i)=><option key={p.n} value={i}>{p.n}. {p.name}</option>)}
    </select>
    <Review key={current.n} n={current.n} hi={hi}/>
    <div className="review-actions">
      <Link to={'/patterns/'+current.n}>{hi?'Poora chapter':'Full chapter'} · {current.name}</Link>
      <button type="button" onClick={()=>setIndex((index+1)%patterns.length)}>{hi?'Agla case':'Next case'} →</button>
    </div>
  </section>;
}
