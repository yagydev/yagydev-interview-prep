import { architectAnswers } from './simulator/workflows/architectAnswers.ts';
import { catalog } from './simulator/workflows/catalog.ts';
import { ingestionTopics, ingestionPath } from './data/knowledgeIngestion.js';
import { federatedTopics, federatedPath } from './data/federatedRag.js';
import { gatewayTopics, gatewayPath } from './data/gatewayRouting.js';
import { cellTopics, cellPath } from './data/cellExecution.js';
import { controlPlaneTopics } from './data/controlPlaneLab.js';
import { storyParts, storyPath } from './data/platformStory.js';
import { evolutionPath, versions as evVersions, topics as evTopics } from './data/problemEvolution.js';
import { essenceGroups } from './data/essenceIndex.js';
import { archNotes, notesPath } from './data/archNotes.js';
import { guides, guidesPath } from './data/guides.js';
import { roadmapPath, weeks as roadmapWeeks } from './data/roadmap.js';
import { mindsetMd, mindsetPath } from './data/mindsetPage.js';
import platform from './data/platformV3.json';
import { book, story, glossary, patterns, slug, termId } from './dataCore.js';
import { ibModules } from './dataInterview.js';
import { mcTopics } from './dataMc.js';
import { kit } from './dataKit.js';
import { parseGuide } from './data/principalGuide.js';
import { makeSearch } from './searchCore.js';
import { LAB_NAV } from './data/labsNav.js';
import { DOMAINS } from './data/competencies.js';
import { ROLE_MAP } from './data/roleMap.js';
const pg = parseGuide().blocks;

const strip = md => md.replace(/[*_`>#|]/g, ' ').replace(/\s+/g, ' ').trim();
function sections(md) {
  const out = []; const parts = ('\n' + md).split(/\n### /);
  out.push({ head: '', text: strip(parts[0]) });
  for (const p of parts.slice(1)) { const i = p.indexOf('\n'); out.push({ head: p.slice(0, i).trim(), text: strip(p.slice(i)) }); }
  return out;
}
export const index = [
  { kind: 'Lab', title: 'Enterprise AI system design', href: '/agent-flows?view=platform', text: 'Request flow access denied governance orchestration MCP model ingestion observability policy update' },
  { kind: 'Lab', title: 'Improve AI agents', href: '/agent-flows?view=improve', text: 'Fine-tuning LoRA agentic RAG skills reinforcement learning Agent Lightning' },
  { kind: 'Lab', title: 'Precision, recall and nDCG', href: '/agent-flows?view=metrics', text: 'RAG retrieval evaluation ranking quality top K search relevance discounted cumulative gain' },
  { kind: 'Lab', title: '8 AI model families', href: '/agent-flows?view=models', text: 'LLM LCM LAM MoE VLM SLM MLM SAM mixture of experts masked language segmentation' },
  { kind: 'Lab', title: 'Data engineering system design', href: '/agent-flows?view=engineering', text: 'Data pipeline capacity planning ingestion streaming quality lineage dashboard' },
  { kind: 'Lab', title: 'Prototype vs production agent', href: '/agent-flows?view=production', text: 'Recovery restart timeout observability permissions testing reliability' },
  { kind: 'Lab', title: '10 RAG architectures', href: '/agent-flows?view=rag', text: 'Interactive retrieval workflows standard agentic memory self-RAG adaptive corrective attention hybrid cost constrained explainable RAG' },
  { kind: 'Lab', title: 'Animated agent flows', href: '/agent-flows', text: 'Interactive architecture diagram banking workflow data flow agent to agent A2A MCP tools data pipeline payment investigation' },
  ...catalog.slice(1).map(([id, name, , description]) => ({ kind: 'Lab', title: 'Simulator · ' + name, href: '/simulator/' + id, text: [description, 'interview trace', ...Object.values(architectAnswers[id])].join(' ') })),
  { kind: 'Lab', title: 'Interactive architecture simulator · LLM inference', href: '/simulator/llm-inference', text: 'Tokenization sampling prefill KV cache decode streaming trace waterfall OpenTelemetry provider fallback GPU rate limits ' + Object.values(architectAnswers['llm-inference']).join(' ') },
  ...DOMAINS.flatMap(d => [
    { kind: 'Path', title: d.title + ' competencies', href: d.path, text: d.description },
    ...d.competencies.map(c => ({ kind: 'Path', title: d.title + ' competencies › ' + c.title, href: d.path + '#' + c.id, text: c.outcomes.join(' ') })),
  ]),
  { kind: 'Path', title: ROLE_MAP.title, href: ROLE_MAP.path, text: ROLE_MAP.description },
  ...ROLE_MAP.areas.map(a => ({ kind: 'Path', title: 'Role map › ' + a.title, href: ROLE_MAP.path + '#' + a.id, text: [a.expertise, ...a.rows.flatMap(r => [...r.skills, ...r.aliases])].join(' ') })),
  ...pg.map(b => ({ kind: 'Masterclass', title: 'Principal Engineer guide · ' + b.title, href: '/masterclass/interview/principal-guide#' + b.id, text: strip(b.parts.map(p => p.md).join(' ')) })),
  ...controlPlaneTopics.map(({ id, title, body }) => ({ kind: 'Problem', title: 'V5.02 · ' + title, href: '/problem/control-plane#' + id, text: strip(body.split('||EN||').pop()) })),
  { kind: 'Problem', title: 'V3 to V5.06 in one view · What changed in each version', href: evolutionPath + '#ev-versions', text: evVersions.map(v => [v.tag, v.name, v.question, ...v.changed, v.why, ...v.concepts, v.line].join(' ')).join(' ') },
  { kind: 'Problem', title: 'V3 to V5.06 in one view · Most-asked interview topics', href: evolutionPath + '#ev-topics', text: evTopics.map(t => t.t + ' ' + t.a).join(' ') },
  { kind: 'Problem', title: 'V3 to V5.06 in one view · Architecture map and technology used', href: evolutionPath + '#ev-map', text: 'architecture map layers experience entry execution cells gateways knowledge control plane stack Spring Boot Kafka PostgreSQL OpenSearch Kubernetes LangGraph' },
  ...essenceGroups.flatMap(g => g.rows.map(r => ({ kind: 'Problem', title: 'Essence · ' + g.tag + ' ' + (g.tag === 'V3' ? '' : '§' + r.n + ' ') + r.title, href: r.to, text: r.essence }))),
  ...sections(mindsetMd.replace(/^## /gm, '### ')).filter(s => s.head).map(s => ({ kind: 'Problem', title: 'Architecture mindset › ' + s.head, href: mindsetPath + '#' + slug(s.head), text: s.text })),
  ...roadmapWeeks.map(w => ({ kind: 'Problem', title: 'Study roadmap · Week ' + w.n + ' · ' + w.title, href: roadmapPath + '/' + w.n, text: w.objective + ' ' + w.assignment + ' ' + w.modules.map(m => m.id + ' ' + m.topic + ' ' + m.deliverable).join(' ') })),
  ...guides.map(g => ({ kind: 'Problem', title: 'Decision guides · ' + g.title, href: guidesPath + '/' + g.id, text: g.summary + ' ' + g.toc.map(t => t.title).join(' ') })),
  ...guides.flatMap(g => sections(g.md.replace(/^## /gm, '### ')).filter(s => s.head).map(s => ({ kind: 'Problem', title: 'Decision guides · ' + g.title + ' › ' + s.head, href: guidesPath + '/' + g.id + '#' + slug(s.head), text: s.text }))),
  ...archNotes.map(n => ({ kind: 'Problem', title: 'Architecture notes · ' + n.title, href: notesPath + '/' + n.id, text: n.summary + ' ' + n.toc.map(t => t.title).join(' ') })),
  ...sections(archNotes[4].md.replace(/^## /gm, '### ')).filter(s => s.head).map(s => ({ kind: 'Problem', title: 'Architecture notes · Master notes › ' + s.head, href: notesPath + '/master-notes#' + slug(s.head), text: s.text })),
  ...storyParts.map(({ id, title, body }) => ({ kind: 'Problem', title: 'The complete story · ' + title, href: storyPath + '#' + id, text: strip(body) })),
  ...ingestionTopics.map(({ id, title, body, story }) => ({ kind: 'Problem', title: 'V5.06 · ' + title, href: ingestionPath + '#' + id, text: story.join(' ') + ' ' + strip(body) })),
  ...federatedTopics.map(({ id, title, body, story }) => ({ kind: 'Problem', title: 'V5.05 · ' + title, href: federatedPath + '#' + id, text: story.join(' ') + ' ' + strip(body) })),
  ...gatewayTopics.map(({ id, title, body, story }) => ({ kind: 'Problem', title: 'V5.04 · ' + title, href: gatewayPath + '#' + id, text: story.join(' ') + ' ' + strip(body) })),
  ...cellTopics.map(({ id, title, body, story }) => ({ kind: 'Problem', title: 'V5.03 · ' + title, href: cellPath + '#' + id, text: story.join(' ') + ' ' + strip(body) })),
  ...platform.map((section, i) => ({
    kind: 'Problem', title: 'Enterprise AI Platform V3 · ' + section.title,
    href: i ? '/problem/' + i : '/problem/overview',
    text: section.blocks.flatMap(block => Object.values(block).flat(2)).join(' '),
  })),
  ...ibModules.map(m => ({ kind: 'Masterclass', title: 'Interview bank ' + m.num + ' · ' + m.title, href: '/masterclass/interview/' + m.id, text: [m.blurb, ...Object.values(m.round).flatMap(round => Object.values(round)), m.hi ? m.hi.t + ' ' + m.hi.b : '', ...m.sections.flatMap(x => x.rows.map(r => r[0] + ' ' + r[1] + ' ' + (r.x ? r.x.join(' ') : '') + ' ' + (r.hi ? r.hi.join(' ') : '') + ' ' + (r.hx ? r.hx.join(' ') : '')))].join(' ') })),
  ...book.flatMap(c => sections(c.md).map(s => ({ kind: 'Book', title: (c.num ? c.num + ' · ' : '') + c.title + (s.head ? ' › ' + s.head : ''), href: '/book/' + c.id + (s.head ? '#' + slug(s.head) : ''), text: s.text }))),
  ...story.flatMap(c => sections(c.md).map(s => ({ kind: 'Story', title: (c.num ? 'Chapter ' + c.num + ' · ' : '') + c.title + (s.head ? ' › ' + s.head : ''), href: '/story/' + c.id + (s.head ? '#' + slug(s.head) : ''), text: s.text }))),
  ...kit.flatMap(c => sections(c.md).map(s => ({ kind: 'Kit', title: c.title + (s.head ? ' › ' + s.head : ''), href: '/kit/' + c.id + (s.head && !/^mcp-(0[3-9]|1[0-2])/.test(c.id) ? '#' + slug(s.head) : ''), text: s.text }))),
  ...mcTopics.map(t => ({ kind: 'Masterclass', title: t.n + ' · ' + t.title, href: '/masterclass/frontend/' + t.id, text: [t.sum, t.hsum, ...['en', 'hi'].flatMap(l => [...(t.best && t.best[l] ? [t.best[l].say, t.best[l].tq, t.best[l].ta, ...t.best[l].pit, t.best[l].ai, t.best[l].take] : []), t[l].story, t[l].ai, t[l].ex, ...t[l].concepts.map(c => c.join(' ')), ...((t.deep && t.deep[l]) || []).map(d => [d.x, d.e, d.a].join(' ')), ...t[l].qa.map(q => q.join(' '))])].join(' ') })),
  ...patterns.map(p => ({ kind: 'Pattern', title: p.n + '. ' + p.name, href: '/patterns/' + p.n, text: [p.what, p.simple, p.story, p.prob, p.how, p.when, p.trade, p.ex].join(' ') })),
  ...LAB_NAV.flatMap(l => [
    { kind: 'Lab', title: l.name + ' lab', href: l.to, text: (l.tag || '') + ' ' + (l.secs || []).map(x => (Array.isArray(x) ? x[1] : x && x.title) || '').join(' · ') },
    ...(l.secs || []).map(x => Array.isArray(x) ? { kind: 'Lab', title: l.name + ' lab › ' + x[1], href: l.to + '#' + x[0], text: l.name + ' ' + x[1] } : null).filter(Boolean),
  ]),
  ...glossary.map(([t, d]) => ({ kind: 'Term', title: t, href: '/glossary#' + termId(t), text: d })),
];
let run = null;
export function search(q) {
  if (!run) run = makeSearch(index);
  return run(q);
}
