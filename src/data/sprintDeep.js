// Interactive story scenes and sub-topic maps for the 15-day sprint (original content; names are invented).
import { DEEP_A } from './sprintDeepA.js';
import { DEEP_B } from './sprintDeepB.js';
import { DEEP_C } from './sprintDeepC.js';
// Authoring keeps the right option second; rotate per scene so the answer position varies.
const mix = d => Object.fromEntries(Object.entries(d).map(([n, day]) => [n, { ...day, scenes: day.scenes.map((s, i) => { const k = (+n + i) % s.opts.length; const opts = s.opts.map((_, j) => s.opts[(j - k + s.opts.length) % s.opts.length]); return { ...s, opts, a: opts.indexOf(s.opts[s.a]) }; }) }]));
export const DEEP = mix({ ...DEEP_A, ...DEEP_B, ...DEEP_C });
