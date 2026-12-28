import md from './mindset.md?raw';
import { slug } from '../dataCore.js';

export const mindsetPath = '/problem/mindset';
export const mindsetMd = md;

// Contents: every second-level heading, with the ids the reader renders.
export const mindsetToc = (() => {
  const out = []; let fence = false;
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) { fence = !fence; continue; }
    const m = !fence && line.match(/^## (.+)$/);
    if (m) out.push({ id: slug(m[1]), title: m[1] });
  }
  return out;
})();
