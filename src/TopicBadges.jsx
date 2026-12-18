import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from './useLang.js';

// Clickable topic badges for a book chapter. Each opens a dialog with a summary,
// the best way to understand it, key points, when to pick it, and a short story.
function Architecture({item,t,hi}) {
  return <section className="tb-architecture">
    <h4>{hi?'Architecture ka flow':'Architecture flow'}</h4>
    <ol style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:'26px 28px',padding:0,listStyle:'none'}}>
      {item.route.map((stage,i)=><li key={stage} style={{position:'relative',gridColumn:[1,2,2,1][i],gridRow:i<2?1:2,background:'var(--panel2)',border:'1px solid var(--line)',borderRadius:10,padding:'10px 12px',lineHeight:1.45,overflowWrap:'anywhere'}}>
        <b style={{color:'var(--cy)'}}>0{i+1} </b>{stage}
        {i<3&&<span aria-hidden="true" style={{position:'absolute',color:'var(--cy)',fontSize:18,...[ {right:-23,top:'calc(50% - 13px)'},{bottom:-27,left:'48%'},{left:-23,top:'calc(50% - 13px)'} ][i]}}>{['→','↓','←'][i]}</span>}
      </li>)}
    </ol>
    <h4>{hi?'Design ka faisla aur trade-offs':'Design decision and trade-offs'}</h4>
    <p>{t.design}</p>
    <div className="tdlg-card u"><h4>{hi?'Numbers ke saath example':'Worked example · illustrative assumptions'}</h4><p>{t.example}</p></div>
    <h4>{hi?'Architect interview mein kya bologe?':'Defend your design'}</h4>
    <p>{t.question}</p>
    <details style={{border:'1px solid var(--line)',borderRadius:10,padding:14,marginBlock:14}}>
      <summary style={{cursor:'pointer',color:'var(--cy)',fontWeight:700}}>{hi?'Jawab aur wajah dekho':'Reveal answer and reasoning'}</summary>
      <p>{t.answer}</p>
    </details>
  </section>
}

export default function TopicBadges({ data }) {
  const [lang, setLang] = useLang(); const hi = lang === 'hi';
  const [open, setOpen] = useState(null); // item id
  const ref = useRef(null); const opener = useRef(null);
  const all = data.groups.flatMap(g => g.items.map(it => ({ ...it, color: g.color, group: g })));
  const cur = all.find(x => x.id === open);
  const idx = cur ? all.indexOf(cur) : -1;

  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (cur && !d.open) { d.showModal(); document.body.style.overflow = 'hidden'; d.scrollTop = 0; }
    if (!cur && d.open) d.close();
    return () => { document.body.style.overflow = ''; };
  }, [cur]);

  useEffect(() => { if(open && ref.current) ref.current.scrollTop=0; },[open]);
  const close = () => { setOpen(null); opener.current?.focus?.(); };
  const t = cur ? (hi ? cur.hi : cur.en) : null;
  const L = (en, h) => (hi ? h : en);

  return (
    <section className="tbadges" aria-label={L(data.title, data.title_hi)}>
      <h2 className="tb-h">{L(data.title, data.title_hi)}</h2>
      <p className="tb-intro">{L(data.intro, data.intro_hi)}</p>
      {data.groups.map(g => (
        <div key={g.id} className="tb-group">
          <h3>{L(g.title, g.title_hi)}</h3>
          <div className="tb-row">
            {g.items.map(it => (
              <button key={it.id} type="button" className={'tbadge c-' + g.color} aria-haspopup="dialog"
                onClick={e => { opener.current = e.currentTarget; setOpen(it.id); }}>
                <b>{it.name}</b><span>{L(it.tag, it.tag_hi)}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <dialog ref={ref} className="tdlg" aria-labelledby="tdlg-title"
        onClose={() => setOpen(null)}
        onClick={e => { if (e.target === ref.current) close(); }}>
        {cur && t && <div className={'tdlg-in c-' + cur.color}>
          <div className="tdlg-top">
            <div className="langtog" role="group" aria-label="Language">
              <button type="button" className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
              <button type="button" className={lang === 'hi' ? 'on' : ''} aria-pressed={lang === 'hi'} onClick={() => setLang('hi')}>Hinglish</button>
            </div>
            <button type="button" className="tdlg-x" onClick={close} aria-label={L('Close', 'Band kijiye')}>✕</button>
          </div>
          <p className="tdlg-kind">{L(cur.group.title, cur.group.title_hi)}</p>
          <h2 id="tdlg-title">{cur.name}</h2>
          <p className="tdlg-tag">{L(cur.tag, cur.tag_hi)}</p>
          <p className="tdlg-sum">{t.summary}</p>
          {/^py\d{2}$/.test(cur.id) && <p><Link to={'/lab/python#' + cur.id} onClick={close}>{L('Open this simulation', 'Yeh simulation kholo')} →</Link></p>}
          {cur.route && t.design && <Architecture key={cur.id} item={cur} t={t} hi={hi}/>}
          <div className="tdlg-card u"><h4>{L('Best way to understand it', 'Samajhne ka sabse achha tareeka')}</h4><p>{t.understand}</p></div>
          <h4>{L('Key points', 'Mukhya baatein')}</h4>
          <ul>{t.points.map(p => <li key={p}>{p}</li>)}</ul>
          <div className="tdlg-two">
            <div className="pick"><h4>{L('Use it when', 'Kab use karein')}</h4><p>{t.pick}</p></div>
            <div className="skip"><h4>{L('Watch out when', 'Kab saavdhan rahein')}</h4><p>{t.skip}</p></div>
          </div>
          <div className="tdlg-story"><h4>📖 {t.story_title}</h4><p>{t.story}</p>
            <small>{L('An illustrative story, not a real client case.', 'Ek kaalpanik kahani hai, asli client case nahi.')}</small></div>
          {cur.code && <div className="tdlg-code"><h4>{L('Python example', 'Python example')}</h4><pre><code>{cur.code}</code></pre></div>}
          {t.failures && t.failures.length > 0 && <div className="tdlg-fail"><h4>{L('Production failure analysis', 'Production failure ka vishleshan')}</h4>
            <table><thead><tr><th>{L('Failure', 'Failure')}</th><th>{L('Design response', 'Design ka jawab')}</th></tr></thead>
              <tbody>{t.failures.map(f => <tr key={f.n}><td>{f.n}</td><td>{f.r}</td></tr>)}</tbody></table></div>}
          {t.bank && <div className="tdlg-card u"><h4>{L('In an enterprise banking application', 'Enterprise banking application mein')}</h4><p>{t.bank}</p></div>}
          {t.lab && <div className="tdlg-card u"><h4>{L('Hands-on assignment', 'Hands-on assignment')}</h4><p>{t.lab}</p></div>}
          {cur.refs && cur.refs.length > 0 && <div className="tdlg-refs"><h4>{L('Sources to read', 'Padhne ke liye sources')}</h4>
            <ul>{cur.refs.map(u => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer">{u.replace(/^https?:\/\//, '')}</a></li>)}</ul></div>}
          <div className="tdlg-nav">
            <button type="button" className="ghost" disabled={idx <= 0} onClick={() => setOpen(all[idx - 1].id)}>← {idx > 0 ? all[idx - 1].name : ''}</button>
            <span>{idx + 1} / {all.length}</span>
            <button type="button" className="ghost" disabled={idx >= all.length - 1} onClick={() => setOpen(all[idx + 1].id)}>{idx < all.length - 1 ? all[idx + 1].name : ''} →</button>
          </div>
        </div>}
      </dialog>
    </section>
  );
}
