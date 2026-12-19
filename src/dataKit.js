const kitRaw = import.meta.glob('./data/kit/*.md', { query: '?raw', import: 'default', eager: true });
const kitOrder = ['FDE interview (Microsoft style)', 'Case studies and role plays', 'Your project stories', 'Hands-on projects', 'Question bank', 'LLM and Transformer (topic-wise)', 'Core .NET, cloud and architecture (Q&A)', 'Study plans'];
const gi = g => { const i = kitOrder.indexOf(g); return i < 0 ? kitOrder.length : i; };
export const kit = Object.entries(kitRaw).sort(([a], [b]) => a.localeCompare(b)).map(([path, raw]) => {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = {}; (m ? m[1] : '').split('\n').forEach(l => { const i = l.indexOf(':'); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
  return { id: path.split('/').pop().replace(/\.md$/, ''), title: (meta.title || '').replace(/^"|"$/g, ''), group: meta.group, summary: meta.summary, md: m ? m[2] : raw };
}).sort((a, b) => gi(a.group) - gi(b.group));
export const kitGroups = [...new Set(kit.map(k => k.group))].map(name => ({ name, items: kit.filter(k => k.group === name) }));
