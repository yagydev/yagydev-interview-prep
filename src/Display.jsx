import { useState } from 'react';

const get = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
export function applyDisplay() {
  const r = document.documentElement; const th = get('ud-theme', 'dark'), fs = get('ud-fs', 'md');
  r.dataset.theme = th === 'auto' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : th; r.dataset.fs = fs;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = r.dataset.theme === 'light' ? '#f6f3ee' : '#161c23';
}
// Theme and text size, saved in this browser and applied before the page paints (see index.html).
export default function DisplayControls() {
  const [th, setTh] = useState(() => get('ud-theme', 'dark')); const [fs, setFs] = useState(() => get('ud-fs', 'md'));
  const set = (k, v, f) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } f(v); applyDisplay(); };
  const B = ({ cur, v, set: s, children }) => <button type="button" aria-pressed={cur === v} onClick={() => s(v)}>{children}</button>;
  return (
    <div className="disp">
      <div role="group" aria-label="Theme"><span>Theme</span>
        <B cur={th} v="dark" set={v => set('ud-theme', v, setTh)}>Dark</B><B cur={th} v="light" set={v => set('ud-theme', v, setTh)}>Light</B><B cur={th} v="auto" set={v => set('ud-theme', v, setTh)}>Match device</B></div>
      <div role="group" aria-label="Text size"><span>Text size</span>
        <B cur={fs} v="sm" set={v => set('ud-fs', v, setFs)}>A−</B><B cur={fs} v="md" set={v => set('ud-fs', v, setFs)}>A</B><B cur={fs} v="lg" set={v => set('ud-fs', v, setFs)}>A+</B><B cur={fs} v="xl" set={v => set('ud-fs', v, setFs)}>A++</B></div>
    </div>
  );
}
