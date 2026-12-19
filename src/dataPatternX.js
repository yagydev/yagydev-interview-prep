// Extra per-pattern content (Hinglish etc.). Imported for its side effect by the Patterns page only.
import { patterns } from './dataCore.js';
const pexRaw = import.meta.glob('./data/pattern-extra/*.json', { eager: true, import: 'default' });
const pex = Object.assign({}, ...Object.values(pexRaw));
for (const p of patterns) p.x = pex[p.n] || null;
