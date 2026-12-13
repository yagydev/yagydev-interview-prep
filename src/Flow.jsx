import { useEffect, useRef, useState } from 'react';

/* ---------- Mermaid flowchart ---------- */
let mm;
export default function Flow({ code, id }) {
  const ref = useRef(null); const [err, setErr] = useState('');
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        if (!mm) { mm = (await import('mermaid')).default; mm.initialize({ startOnLoad: false, theme: 'base', securityLevel: 'strict', flowchart: { curve: 'basis', htmlLabels: true }, themeVariables: { fontFamily: 'Hanken Grotesk, system-ui, sans-serif', fontSize: '14px', primaryColor: '#1d1c19', primaryTextColor: '#f1efe8', primaryBorderColor: '#ffd60a', lineColor: '#4cc9f0', secondaryColor: '#2a2300', tertiaryColor: '#161614', clusterBkg: '#121210', clusterBorder: '#555', edgeLabelBackground: '#161614' } }); }
        const { svg } = await mm.render('mm' + id + Math.random().toString(36).slice(2, 7), code);
        if (live && ref.current) ref.current.innerHTML = svg;
      } catch (e) { if (live) setErr('Diagram could not be drawn.'); }
    })();
    return () => { live = false; };
  }, [code, id]);
  return <div className="flow-box"><div ref={ref} className="mm" role="img" aria-label="Flowchart" />{err && <p className="rp-note">{err}</p>}</div>;
}

