import { useEffect, useMemo, useRef, useState } from 'react';
import { describeDiagram } from './diagramText.js';

/* ---------- Mermaid flowchart ---------- */
let mm;
// Render one diagram at a time and yield between them, so a page with dozens of
// diagrams never blocks the main thread for seconds.
let chain = Promise.resolve();
const turn = (job) => { const run = chain.then(job); chain = run.catch(() => {}).then(() => new Promise(r => setTimeout(r, 0))); return run; };
export default function Flow({ code, id }) {
  const ref = useRef(null); const [err, setErr] = useState('');
  const desc = useMemo(() => (code ? describeDiagram(code) : null), [code]); const [seen, setSeen] = useState(typeof IntersectionObserver === 'undefined');
  // only start drawing when the diagram is close to the viewport
  useEffect(() => {
    if (seen) return;
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  useEffect(() => {
    if (!seen) return;
    let live = true;
    (async () => {
      try {
        if (!live) return;
        if (!mm) { mm = (await import('mermaid')).default; mm.initialize({ startOnLoad: false, theme: 'base', securityLevel: 'strict', flowchart: { curve: 'basis', htmlLabels: true }, themeVariables: { fontFamily: 'Hanken Grotesk, system-ui, sans-serif', fontSize: '14px', primaryColor: '#263240', primaryTextColor: '#c4cdd6', primaryBorderColor: '#7db8aa', lineColor: '#4cc9f0', secondaryColor: '#223a39', tertiaryColor: '#1e2731', clusterBkg: '#10151b', clusterBorder: '#555', edgeLabelBackground: '#1e2731' } }); }
        // measure label widths with the real web font, otherwise text can be clipped inside the boxes
        try { if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); } catch { /* ignore */ }
        const { svg } = await turn(() => (live ? mm.render('mm' + id + Math.random().toString(36).slice(2, 7), code) : { svg: '' }));
        if (live && ref.current && svg) ref.current.innerHTML = svg;
      } catch (e) { if (live) setErr('Diagram could not be drawn.'); }
    })();
    return () => { live = false; };
  }, [code, id, seen]);
  return <>
    <div className="flow-box" style={seen ? undefined : { minHeight: 160 }}><div ref={ref} className="mm" role="img" aria-label={desc ? desc.summary : 'Flowchart'} />{err && <p className="rp-note">{err}</p>}</div>
    {desc && <details className="flow-desc"><summary>Describe this diagram</summary><p>{desc.summary}</p>{desc.steps.length > 0 && <ol>{desc.steps.map((t, i) => <li key={i}>{t}</li>)}</ol>}</details>}
  </>;
}
