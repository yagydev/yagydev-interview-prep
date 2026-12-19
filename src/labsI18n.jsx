import { createContext, useContext } from 'react';
import { MAP } from './data/labsHinglishUi.js';
import { WALKS } from './data/flowWalks.js';

// Hinglish layer for the English-first labs (P01.03 inference, AI01 gateway).
// English strings stay in the page and data files; this maps each one to its Hinglish text.
export const LangCtx = createContext(false);
const LK = 'labs-lang';
export const initHi = () => { try { return localStorage.getItem(LK) !== 'en'; } catch { return true; } };
export const saveLang = hi => { try { localStorage.setItem(LK, hi ? 'hi' : 'en'); } catch { /* ignore */ } };
export const makeH = hi => s => (hi && MAP[s]) || s;
export const useH = () => makeH(useContext(LangCtx));
export const useHi = () => useContext(LangCtx);

const deep = v => typeof v === 'string' ? (MAP[v] ?? v) : Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;
// translate every string in a data module except diagrams, code, registries and interview answers (those have their own Hinglish)
export const translateNs = (ns, skip = []) => Object.fromEntries(Object.entries(ns).map(([k, v]) => [k, skip.includes(k) ? v : deep(v)]));

export function LangToggle({ hi, setHi }) {
  return <div className="il-tabs" role="group" aria-label="Language">
    <button type="button" aria-pressed={!hi} className={!hi ? 'on' : ''} onClick={() => { setHi(false); saveLang(false); }}>English</button>
    <button type="button" aria-pressed={hi} className={hi ? 'on' : ''} onClick={() => { setHi(true); saveLang(true); }}>Hinglish</button>
  </div>;
}

// which lab's walkthroughs the Sec components below should show
export const WalkCtx = createContext(null);
export function FlowWalk({ lab, id }) {
  const hi = useHi(); const w = WALKS[lab]?.[id]?.[hi ? 'hi' : 'en'];
  if (!w) return null;
  return <details className="il-walk" open>
    <summary>{hi ? 'Architect ki nazar se flow: kadam-dar-kadam' : 'Architect’s flow walkthrough, step by step'}</summary>
    <ol>{w.steps.map((t, i) => <li key={i}>{t}</li>)}</ol>
    <p className="il-walkcall"><b>{hi ? 'Architect ka faisla: ' : 'Architect’s call: '}</b>{w.call}</p>
  </details>;
}
