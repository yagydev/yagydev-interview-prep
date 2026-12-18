import { createContext, memo, useContext, useState } from 'react';
import Markdown from 'react-markdown';
import gfm from 'remark-gfm';
import { Dia } from './InferenceLab.jsx';

const LabId = createContext('a2a');

function Assignment({ node }) {
  const key = useContext(LabId) + '-assignment-' + node.position.start.line;
  const [done, setDone] = useState(() => {
    try { return localStorage.getItem(key) === 'true'; } catch { return false; }
  });
  return <input type="checkbox" checked={done}
    onChange={e => {
      setDone(e.target.checked);
      try { localStorage.setItem(key, String(e.target.checked)); } catch {}
    }} />;
}

const components = {
  li({ node, children }) {
    if (!node.properties.className?.includes('task-list-item')) return <li>{children}</li>;
    return <li><label><Assignment node={node} />{children}</label></li>;
  },
  input: () => null,
  pre({ children, node }) {
    const code = node.children[0];
    return code.properties.className?.includes('language-mermaid')
      ? <Dia code={code.children[0].value} id="lab" />
      : <pre className="il-code">{children}</pre>;
  },
  table: ({ children }) => <div style={{ overflowX: 'auto' }}><table>{children}</table></div>
};

export const Reading = memo(function Reading({ body, hi, lab = "a2a" }) {
  const text = body.split('\n').map(line => {
    const [original, english] = line.split(' ||EN|| ');
    return hi ? original : english ?? original;
  }).join('\n');
  return <LabId.Provider value={lab}><Markdown remarkPlugins={[gfm]} components={components}>{text}</Markdown></LabId.Provider>;
});

export function Scenario({ scenario, hi, t }) {
  const [step, setStep] = useState(0);
  const [story, first, second, ...outcomes] = scenario[hi ? 1 : 0];
  const stages = [t('Starting point', 'Shuruaat'), first, second];
  return <>
    <div className="il-story"><b>{t('Real-world example', 'Real-world kahani')}</b><p>{story}</p></div>
    <div className="il-card">
      <h3>{t('Run the simulation', 'Simulation chala kar dekho')}</h3>
      <p className="il-mute">{t('Change one condition at a time. Turn it off to compare the previous outcome.', 'Ek baar mein ek condition badlo. Pichhla result dekhne ke liye use off karo.')}</p>
      {[first, second].map((label, i) => <label className="il-tog" key={i}>
        <input type="checkbox" disabled={step < i} checked={step > i}
          onChange={e => setStep(e.target.checked ? i + 1 : i)} /> {label}
      </label>)}
      <div aria-live="polite" aria-atomic="true">
        <p className="il-mute">{stages.slice(0, step + 1).join(' → ')}</p>
        <p><b>{t('Outcome', 'Nateeja')} · {step + 1}/3</b> {outcomes[step]}</p>
      </div>
      <div className="il-chips2">
        <button type="button" onClick={() => setStep((step + 1) % 3)}>
          {step === 2 ? t('Start over', 'Phir se shuru karo') : t('Next step →', 'Agla step →')}
        </button>
      </div>
    </div>
  </>;
}
