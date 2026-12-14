import questionsText from './architectQuestions.txt?raw';
import {useState} from 'react';
import source from './architectStories.txt?raw';
import practice from './architectPractice.txt?raw';

export const hinglishPractice=practice.trim().split('\n').map(row=>row.split('|'));
const stories=source.trim().split(/^# /m).slice(1).map(part=>{
  const [title,en,hi,...lines]=part.trim().split('\n');
  const sections=[];
  for(let i=0;i<lines.length;i+=3) sections.push(lines.slice(i,i+3));
  return {title:title.split(' / '),en,hi,sections};
});

// Each question points to one or more numbered sections of its case.
const questionGroups=questionsText.trim().split('\n#\n').map(group=>group.split('\n'));
const reading={
  3:['12','123','13','3','3','2','4','4','3','34'],
  4:['123','2','2','2','1','23','12'],
  5:['123','2','2','1','2','2','3','23','13','23'],
  6:['12','1','2','2','3','1','1','14','4','12'],
  7:['12','2','1','1','12','1','2'],
  8:['12','2','2','1','12','3','3'],
  9:['12','2','1','3','3','3','3'],
  10:['12','2','2','3','2','12'],
  11:['123','2','12','3','12','3']
};
const checklist=[
'Transformer aur LLM ka flow samjha sakta hoon.',
'LLM gateway ka design bana sakta hoon.',
'Enterprise RAG pipeline bana sakta hoon.',
'Vector search aur reranking ka fark dikha sakta hoon.',
'User ke access ke hisaab se evidence la sakta hoon.',
'Tool use karne wala agent bana sakta hoon.',
'Kai agents ka kaam coordinate kar sakta hoon.',
'React, Spring Boot aur AI services jod sakta hoon.',
'Streaming aur reconnect ka flow dikha sakta hoon.',
'Enterprise AI integrations secure kar sakta hoon.',
'AI quality naapne ke metrics tay kar sakta hoon.',
'Production mein traces, metrics aur alerts laga sakta hoon.',
'Model aur infrastructure ka kharcha nikaal sakta hoon.',
'Cloud par scale hone wala AI platform design kar sakta hoon.',
'Leadership ke saamne apne decisions aur trade-offs samjha sakta hoon.'
];
export {checklist};

export function Language({hi,set}){
  return <div className="arc-lang" role="group" aria-label="Story and practice language">
    <button aria-pressed={!hi} onClick={()=>set(false)}>English</button>
    <button aria-pressed={hi} onClick={()=>set(true)}>Hinglish</button>
  </div>
}
export default function ArchitectStory({n,hi,raw}){
  const story=stories[n-1];
  const [open,change]=useState([0]);
  const sectionText=hi?2:1;
  const questions=reading[n]?raw.split('##### Interview questions')[1].split('\n\n')[1].split('\n'):[];
  const all=open.length===story.sections.length;
  return <section className="arc-story">
    <small>{hi?'Bank ki kahaani · Kalpanik case':'Banking story · Fictional case'} C42 / {String(n).padStart(2,'0')}</small>
    <h2>{story.title[hi?1:0]}</h2>
    <p>{hi?story.hi:story.en}</p>
    <div className="arc-row"><strong>{hi?'Aap architect ho. Kya karoge?':'Your call as architect'}</strong>
      <button onClick={()=>change(all?[]:story.sections.map((_,i)=>i))}>{hi?(all?'Sab band karo':'Sab kholo'):(all?'Collapse all':'Expand all')}</button>
    </div>
    {story.sections.map((part,i)=><div className="arc-part" key={i}>
      <button aria-expanded={open.includes(i)} aria-controls={'step-'+i} onClick={()=>change(open.includes(i)?open.filter(k=>k!==i):[...open,i])}>
        <span>{i+1}. {part[0]}</span><span aria-hidden="true">{open.includes(i)?'−':'+'}</span>
      </button>
      <p id={'step-'+i} hidden={!open.includes(i)}>{part[sectionText]}</p>
    </div>)}
    {questions.length>0&&<details className="arc-drills"><summary>{hi?'Interview mein bolkar dekho':'Rehearse the chapter questions'} · {questions.length}</summary>
      {questions.map((q,i)=><details key={q}><summary>{hi?(i+1)+". "+questionGroups[n-3][i]:q}</summary>{hi&&<p><em>{q}</em></p>}
        {reading[n][i].split('').map(k=><p key={k}>{story.sections[Number(k)-1][sectionText]}</p>)}
      </details>)}
    </details>}
    {[1,5,9].includes(n)&&<div className="arc-real"><strong>{hi?'Asli example · Morgan Stanley':'Real deployment · Morgan Stanley'}</strong>
      <p>{hi?'Morgan Stanley ke advisors internal documents mein jawaab dhundhne ke liye AI assistant use karte hain. Debrief ki testing mein team ne alag tarah ki meetings lekar check kiya ki zaroori action items sahi capture hue ya nahi. C42 mein bhi alag scan types par missing items test karo.':'Morgan Stanley’s advisors use an assistant to search internal knowledge. For its Debrief product, the team tested whether key tasks were captured across different types of meetings. Apply that idea to C42 by testing missed requirements separately for each scan type.'}</p>
      <a href="https://openai.com/index/morgan-stanley/" target="_blank" rel="noreferrer">OpenAI · Morgan Stanley case study ↗</a>
    </div>}
  </section>
}
