import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sec, Slider } from './InferenceLab.jsx';
import { Reading, Scenario } from './LabReading.jsx';
import { parts, lessons } from '../data/toolLab.js';
import cases from '../data/toolCases.json';

const candidates = [
  ['Payment Status API', .96, .99, .85, .90],
  ['Transaction Search', .83, .98, .95, .95],
  ['Settlement Service', .90, .94, .60, .80]
];

function Calculation({ n, t }) {
  const configs = {
    10: ['Reciprocal rank fusion', ['Semantic rank', 'Keyword rank'], [1,3], [50,50]],
    11: [t('Rank eligible tools','Allowed tools ki ranking'), ['Relevance','Reliability','Latency utility','Cost utility'], [60,25,10,5], [100,100,100,100]],
    29: [t('Evaluate predictions','Predictions check karo'), ['True positives','False positives','False negatives'], [85,10,5], [200,200,200]],
    36: [t('Monthly tool context cost','Har mahine ka tool context kharcha'), ['Requests/day','Catalog size','Tokens/tool','Top K','USD per million tokens'], [200000,2000,200,5,2], [1000000,10000,1000,100,20]]
  };
  const [title,labels,defaults,limits] = configs[n];
  const [values, set] = useState(defaults);
  const [a,b,c,k,price] = values;
  const pct = (x,y) => y ? (100*x/y).toFixed(2)+'%' : t('Undefined','Defined nahi hai');
  const money = value => value.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
  let results;
  if (n === 10) {
    results = [['RRF · k = 60', (1/(60+a)+1/(60+b)).toFixed(5)]];
  } else if (n === 11) {
    const sum = values.reduce((x,y) => x+y,0);
    results = sum ? candidates.map(([name,...scores]) => [
      name, (scores.reduce((total,x,i) => total+x*values[i],0)/sum).toFixed(4)
    ]).sort((x,y) => y[1]-x[1]) : [];
  } else if (n === 29) {
    results = [['Precision', pct(a,a+b)], ['Recall', pct(a,a+c)], ['F1', pct(2*a,2*a+b+c)]];
  } else {
    const cost = count => count*c*a*30*price/1e6;
    const limit = Math.min(b,k);
    results = [['Full catalog',money(cost(b))],['Shortlist',money(cost(limit))],['Savings',money(cost(b-limit))],['Tokens/request',limit*c]];
  }
  return <div className="il-card"><h3>{title}</h3>
    {labels.map((label,i) => <Slider key={label} label={label} min={n===36 && i===0 ? 1000 : n===10 || n===36 ? 1 : 0} max={limits[i]}
      step={n===36 && i===0 ? 1000 : 1} v={values[i]} set={v => set(values.map((x,j) => i===j ? v : x))} />)}
    {n===11 && <p>{t('Weights are normalized. Payment Admin is excluded before ranking.','Weights normalize honge. Ranking se pehle Payment Admin hataya gaya hai.')}</p>}
    {n===36 && <p>{t('One injection per request over 30 days. Top K is capped at the catalog size.','30 din, har request par ek injection. Top K catalog size tak limited hai.')}</p>}
    <div className="il-kpis" aria-live="polite">{results.length ? results.map(([label,v],i) =>
      <div key={label}><small>{n===11 ? (i+1)+'. ' : ''}{label}</small><b>{v}</b></div>) :
      <p>{t('Set at least one positive weight.', 'Kam se kam ek weight zero se bada rakho.')}</p>}</div>
    <button className="ghost" type="button" onClick={() => set(defaults)}>{t('Reset inputs','Inputs reset karo')}</button>
  </div>;
}

export default function ToolLab() {
  const [hi, setHi] = useState(() => { try { return localStorage.getItem('labs-lang') !== 'en'; } catch { return true; } });
  const t = (en,h) => hi ? h : en;
  return <div className="wrap il" lang={hi ? 'hi-Latn' : 'en'} style={{overflowWrap:'anywhere'}}>
    <div className="crumb"><Link to="/">Home</Link> › Tool selection and evaluation</div>
    <header className="il-hero">
      <small>AI07 · AI System Design Masterclass · Principal Architect</small>
      <h1 className="page">Tool Selection and Evaluation Engine</h1>
      <div className="il-tabs" role="group" aria-label="Language">
        {['Hinglish','English'].map((label,i) => <button key={label} type="button" aria-pressed={hi === !i} className={hi === !i ? 'on' : ''}
          onClick={() => { setHi(!i); try { localStorage.setItem('labs-lang', i ? 'en' : 'hi'); } catch {} }}>{label}</button>)}
      </div>
      <p className="lead">{t('A customer sees a ₹50,000 debit. The beneficiary is still waiting. Choose from 2,000 tools, check access and verify what happened before answering.', 'Customer ke ₹50,000 kat gaye par beneficiary ko paise nahi mile. 2,000 tools mein se sahi tool chuno, access check karo aur jawab se pehle evidence verify karo.')}</p>
      <p className="il-mute">{t('Fictional bank, illustrative prices and code examples.','Bank fictional hai. Prices aur code examples practice ke liye hain.')} <Link to="/lab/a2a">← AI06 Agent-to-agent delegation</Link></p>
      <nav className="il-toc" aria-label="Parts">{parts.map(({label,topics},i) => <button key={label} type="button"
        onClick={() => document.getElementById(topics[0].id)?.scrollIntoView({behavior:'smooth'})}>{i+1}. {label}</button>)}</nav>
    </header>
    {lessons.map(({n,id,title,body}) => <Sec key={id} id={id} n={n} title={title}>
      <Scenario scenario={cases[n-1]} hi={hi} t={t} />
      {[10,11,29,36].includes(n) && <Calculation n={n} t={t} />}
      {n === 38 ? body.split(/^### /m).filter(q => q.trim()).map(q =>
        <details className="il-card" key={q.split('\n')[0]}>
          <summary style={{cursor:'pointer'}}>{q.split('\n')[0]}</summary>
          <Reading lab="ai07" body={q.slice(q.indexOf('\n'))} hi={hi} />
        </details>) : <Reading lab="ai07" body={body} hi={hi} />}
    </Sec>)}
  </div>;
}
