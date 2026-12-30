// Fifteen decision guides for the topics an AI solution architect is asked about beyond the build itself:
// rules, vendors, people, models, measurement, money and communication.
import g1 from './guides/01-regulation-and-compliance.md?raw';
import g2 from './guides/02-build-vs-buy.md?raw';
import g3 from './guides/03-operating-model.md?raw';
import g4 from './guides/04-model-selection.md?raw';
import g5 from './guides/05-evaluation-end-to-end.md?raw';
import g6 from './guides/06-monitoring-and-slos.md?raw';
import g7 from './guides/07-discovery-roi.md?raw';
import g8 from './guides/08-prompt-management.md?raw';
import g9 from './guides/09-data-architecture.md?raw';
import g10 from './guides/10-responsible-ai.md?raw';
import g11 from './guides/11-templates.md?raw';
import g12 from './guides/12-cloud-mapping.md?raw';
import g13 from './guides/13-prompt-injection-and-red-teaming.md?raw';
import g14 from './guides/14-vetting-ai-tools.md?raw';
import g15 from './guides/15-technical-strategy-and-leadership.md?raw';
import { slug } from '../slug.js';

export const guidesPath = '/problem/guides';

export const guideGroups = [
  { id: 'justify', name: 'Frame and justify', line: 'Is it worth doing, and how do you say so.' },
  { id: 'decide', name: 'Decide', line: 'Models, vendors, clouds and who runs it.' },
  { id: 'prove', name: 'Prove and keep safe', line: 'Rules, measurement, security, fairness and drift.' },
  { id: 'run', name: 'Run it', line: 'Data and change control after launch.' },
];

const meta = [
  { id: 'discovery-roi', group: 'justify', title: 'Business discovery, ROI and the cost of one successful task', md: g7,
    summary: 'Six discovery questions, a baseline, an honest business case with a realisation factor, and the unit that makes AI costs comparable.' },
  { id: 'templates', group: 'justify', title: 'Architect templates: ADR, design review, risk register, executive paragraph', md: g11,
    summary: 'Four short templates with filled examples, so decisions are recorded and the ask to an executive fits in one paragraph.' },
  { id: 'model-selection', group: 'decide', title: 'Choosing a model: open-weight, hosted, reasoning and small', md: g4,
    summary: 'A method that picks the cheapest model that clears your bar, and when open-weight, sovereignty or reasoning models are the right call.' },
  { id: 'build-vs-buy', group: 'decide', title: 'Build, buy or borrow: choosing a vendor and keeping an exit', md: g2,
    summary: 'Decide layer by layer, score vendors on your own evaluation, compare three-year cost, and write the exit plan at selection time.' },
  { id: 'vetting-ai-tools', group: 'decide', title: 'Vetting an AI tool: approve, approve with conditions, or block', md: g14,
    summary: 'Block if a hard gate fails. Approve with conditions if gaps can be closed by named controls with an owner and a date. Approve only for the stated plan, use and data.' },
  { id: 'cloud-mapping', group: 'decide', title: 'Mapping one design across AWS, Azure and Google Cloud', md: g12,
    summary: 'Design by capability, map to services second, and know the questions that differ by provider.' },
  { id: 'operating-model', group: 'decide', title: 'Operating model and adoption: who owns what after launch', md: g3,
    summary: 'Team shapes, decision rights, funding, run budget and an adoption plan that changes the work, not just the tool.' },
  { id: 'technical-strategy-and-leadership', group: 'decide', title: 'Technical strategy and engineering leadership for an AI platform', md: g15,
    summary: 'Evidence, principles with their trade-offs, sequencing, review triggers and how to lead engineers without line authority, with a four-quarter worked example.' },
  { id: 'regulation-and-compliance', group: 'prove', title: 'Regulation and compliance: turning rules into controls', md: g1,
    summary: 'Classify the use case by risk, map each obligation to a control, owner and evidence, and design for audit from day one.' },
  { id: 'evaluation-end-to-end', group: 'prove', title: 'Evaluation from golden set to feedback loop', md: g5,
    summary: 'Golden sets, regression gates, agent trajectory checks, online sampling and the loop that keeps the test set honest.' },
  { id: 'prompt-injection-and-red-teaming', group: 'prove', title: 'Prompt injection, data exfiltration and red teaming', md: g13,
    summary: 'Assume the model will be tricked: close the exfiltration channels, cap what the model can do, red-team it with a regression suite and know the first hour of an incident.' },
  { id: 'responsible-ai', group: 'prove', title: 'Responsible AI you can show: fairness, explanation and human oversight', md: g10,
    summary: 'Make each principle observable: per-segment quality, checkable explanations, oversight that works and a system card.' },
  { id: 'monitoring-and-slos', group: 'prove', title: 'Drift, monitoring and AI service levels', md: g6,
    summary: 'Service levels for quality, safety and cost, the kinds of drift, a probe set, error budgets and runbooks.' },
  { id: 'data-architecture', group: 'run', title: 'Data architecture for AI: lineage, quality, contracts and graphs', md: g9,
    summary: 'Source register, lineage, quality gates, contracts, permissions that travel with the data, and when a graph earns its cost.' },
  { id: 'prompt-management', group: 'run', title: 'Prompt, model and config management: versions, tests and rollback', md: g8,
    summary: 'Treat prompt, model, retrieval and policy as one release unit with tests, staged release and one-step rollback.' },
];

// Contents: every second-level heading, with the ids the reader renders.
const headings = (md) => {
  const out = []; let fence = false;
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) { fence = !fence; continue; }
    if (fence) continue;
    const m = line.match(/^## (.+)$/);
    if (m) out.push({ id: slug(m[1]), title: m[1].replace(/[*`]/g, '') });
  }
  return out;
};
const minutes = (md) => Math.max(3, Math.round(md.split(/\s+/).length / 200));

export const guides = meta.map((g) => ({ ...g, minutes: minutes(g.md), toc: headings(g.md) }));
