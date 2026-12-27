import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { book, glossary, patterns, POSTER, posterFile } from '../dataCore.js';
import { ibModules } from '../dataInterview.js';
import { topics } from '../data/problemEvolution.js';

import essence from '../data/essenceIndex.json';

const library = {

  Chapters: book.filter(c=>c.num).map(c=>({ title:c.title, body:c.md, num:+c.num })),
  Interviews: ibModules.flatMap(m=>m.sections.flatMap(s=>s.rows.map(([title,body])=>({ title, body })))),
  Architecture: topics.map(t=>({title:t.t,body:t.a})),
  'Platform notes': Object.entries(essence).map(([id, body]) => ({title: id.toUpperCase() + ' · ' + body.slice(0, 63) + '…', body})),
  Patterns: patterns.map(p=>({title:p.name,body:[p.simple,p.how,p.when,p.trade].join('\n\n')})),
  Glossary: glossary.map(([title,body])=>({title,body}))
};
const components = {
  a: ({ children }) => <span>{children}</span>,
  table: ({children})=><div className="tbl"><table>{children}</table></div>,
  img: ({alt})=><span>{alt}</span>
};

export default function HomeReading({ chapter }) {
  const [kind,setKind] = useState('Chapters');
  const [query,setQuery] = useState('');
  const [chosen,setChosen] = useState(library.Chapters.find(c=>c.num===chapter));
  const words = query.trim().toLowerCase().split(/\s+/);
  const matches = library[kind].filter(item=>words.every(word=>(item.title+' '+item.body).toLowerCase().includes(word)));
  const item = matches.includes(chosen) ? chosen : matches[0];
  return <div className="rh-read">
    <div className="rh-search">
      <select aria-label="Collection" value={kind} onChange={e=>{setKind(e.target.value);setQuery('');}}>
        {Object.keys(library).map(k=><option key={k}>{k}</option>)}
      </select>
      <input type="search" aria-label="Search collection" placeholder={'Search '+kind.toLowerCase()} value={query} onChange={e=>setQuery(e.target.value)}/>
    </div>
    <small role="status">{matches.length} results</small>
    {item && <>
      <select aria-label="Choose reading" value={matches.indexOf(item)} onChange={e=>setChosen(matches[e.target.value])}>
        {matches.map((x,i)=><option key={i} value={i}>{x.title}</option>)}
      </select>
      <h3>{item.title}</h3>
      {item.num && item.num<=42 && <details key={item.num}><summary>View chapter poster</summary><img loading="lazy" src={POSTER+posterFile(item.num)} alt={'Poster for '+item.title}/></details>}
      <div className="md"><ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{item.body}</ReactMarkdown></div>
    </>}
  </div>;
}
