import { useEffect, useState } from 'react';

const LK = 'labs-lang';
const getLang = () => { try { return localStorage.getItem(LK) === 'hi' ? 'hi' : 'en'; } catch { return 'en'; } };

// Interview Q&A with an English / Hinglish toggle, a 45 s speak-first timer and the two-minute whiteboard story.
export default function LangQA({ en, hi, twoEn, twoHi, lang: forced }) {
  const [own, setLang] = useState(getLang); const lang = forced || own; const [open, setOpen] = useState(-1); const [t, setT] = useState(0); const [run, setRun] = useState(false);
  const pick = l => { setLang(l); try { localStorage.setItem(LK, l); } catch {} };
  useEffect(() => { if (!run) return; const h = setInterval(() => setT(x => { if (x <= 1) { setRun(false); return 0; } return x - 1; }), 1000); return () => clearInterval(h); }, [run]);
  const hinglish = lang === 'hi'; const list = hinglish ? hi : en;
  return <>
    {!forced && <div className="il-tabs" role="group" aria-label="Language">
      <button type="button" aria-pressed={!hinglish} className={!hinglish ? 'on' : ''} onClick={() => pick('en')}>English</button>
      <button type="button" aria-pressed={hinglish} className={hinglish ? 'on' : ''} onClick={() => pick('hi')}>Hinglish</button>
    </div>}
    <div className="il-card" lang={hinglish ? 'hi-Latn' : 'en'}>{list.map((x, i) => <div key={i} className={'il-qa' + (open === i ? ' open' : '')}><button type="button" aria-expanded={open === i} onClick={() => { setOpen(open === i ? -1 : i); setRun(false); }}><span>{i + 1}</span>{x[0]}</button>{open === i && <div><button type="button" className="ghost" onClick={() => { setT(45); setRun(true); }}>{run ? `⏱ ${t}s` : (hinglish ? '🎙 Pehle 45 s mein bolke dekho' : '🎙 Say it in 45 s first')}</button><blockquote>{x[1]}</blockquote></div>}</div>)}</div>
    <h3>{hinglish ? 'Do minute ka whiteboard answer' : 'Two-minute whiteboard answer'}</h3>
    <blockquote className="il-story" lang={hinglish ? 'hi-Latn' : 'en'}>{hinglish ? twoHi : twoEn}</blockquote>
  </>;
}
