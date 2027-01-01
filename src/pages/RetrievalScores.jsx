import { useState } from 'react';
import { Link } from 'react-router-dom';
import { documents, retrievalScores } from '../data/retrievalScores.js';

const percent = n => Math.round(n*100)+'%';

export default function RetrievalScores() {
  const [rows,setRows] = useState(documents);
  const [k,setK] = useState(5);
  const {points,dcg,ideal,hits,relevant,precision,recall,ndcg} = retrievalScores(rows,k);
  const missed = rows.slice(k).filter(([,grade])=>grade).map(([name])=>name);
  function move(i,offset) {
    const next = [...rows];
    next.splice(i+offset,0,...next.splice(i,1));
    setRows(next);
  }
  const scores = [
    ['Precision',percent(precision),hits+' useful / '+k+' returned','How much of the result set helps?'],
    ['Recall',percent(recall),hits+' found / '+relevant+' useful','How much useful evidence did we find?'],
    ['nDCG',ndcg.toFixed(2),dcg.toFixed(2)+' points / '+ideal.toFixed(2)+' ideal','Did the strongest evidence appear first?']
  ];
  return <>
    <p>“Why did payment P17 fail, and when does the limit reset?” Search six documents and send only the top <b>{k}</b> to the assistant.</p>
    <div className="rs-tools">
      <label>Top K <select value={k} onChange={e=>setK(Number(e.target.value))}>{documents.map((row,i)=><option key={row[0]}>{i+1}</option>)}</select></label>
      <button onClick={()=>setRows([...rows.slice(0,k).reverse(),...rows.slice(k)])}>Reverse top {k}</button>
      <button onClick={()=>setRows([...documents].sort((a,b)=>b[1]-a[1]))}>Ideal order</button>
      <button onClick={()=>{setRows(documents);setK(5);}}>Reset</button>
    </div>
    <div className="rs-scores" aria-live="polite">
      {scores.map(([label,value,ratio,question],i)=><div key={label}>
        <strong>{label}@{k}</strong>
        <b>{value}</b>
        <span><i style={{width:percent([precision,recall,ndcg][i])}}/></span>
        <small>{ratio}</small><p>{question}</p>
      </div>)}
    </div>
    <h2>Rank the evidence</h2>
    <p>Move a document up or down. Grades range from 0 (irrelevant) to 3 (direct evidence). Every positive grade counts as useful.</p>
    <ol className="rs-list">{rows.map(([name,grade],i)=>
      <li key={name} className={i<k?'returned':''}>
        <b>{i+1}</b><div>{name}<small>Grade {grade} · {i<k?points[i].toFixed(2)+' points':grade?'Missed':'Outside top '+k}</small></div>
        {[-1,1].map(d=><button key={d} disabled={!rows[i+d]} aria-label={'Move '+name+(d===1?' down':' up')} onClick={()=>move(i,d)}>{d===1?'↓':'↑'}</button>)}
      </li>)}</ol>
    <p aria-live="polite"><b>Missing evidence</b> · {missed.join(', ') || 'All useful documents are in the result set.'}</p>
    <h2>Why the scores change</h2>
    <p>Reset and reverse the top five. The same three useful documents stay inside the cutoff, so precision and recall hold steady. The decline record moves to fifth place and loses much of its ranking credit. Now move the reset notice above the cutoff to improve coverage.</p>
    <p>Normalized discounted cumulative gain (nDCG) compares the current ranking with the best possible ranking from all six documents. Each result earns <code>(2^grade − 1) / log₂(rank + 1)</code> points, starting at rank 1. The totals use unrounded values.</p>
    <p>These scores evaluate retrieval for one judged query. Check the generated answer separately for accuracy and support.</p>
    <Link className="rs-link" to="/lab/rag">Explore the enterprise RAG lab →</Link>
  </>;
}
