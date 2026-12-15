import a from './a.js'; import b from './b.js'; import c from './c.js'; import d from './d.js';
import { FRAMEWORKS, FW_CATS, FW_MATRIX, FW_VS, FW_PROD, FW_SOURCE } from '../frameworks.js';

const catName = Object.fromEntries(FW_CATS.map(([k, n]) => [k, n]));
export const frameworksDeep = {
  title: 'LLM frameworks', intro: 'The 10 worth knowing for interviews, when to pick each, and how they compare.',
  items: FRAMEWORKS.map(f => ({ ...f, tag: f.cats.map(c => catName[c]).join(' · '), facts: [['Language', f.lang], ['Licence', f.lic], ['Learning curve', f.curve]] })),
  matrix: FW_MATRIX.map(([n, x, y]) => [n, x.replace('MS Agent', 'Microsoft Agent'), y]),
  vs: FW_VS, prod: FW_PROD, source: FW_SOURCE,
  types: FW_CATS.map(([, n, d]) => [n, d]),
};

export const DEEP = { ...a, ...b, ...c, ...d, '4-agent-llm-frameworks': frameworksDeep, '39-agent-frameworks-the-landscape': frameworksDeep, frameworks: frameworksDeep };
