// Five architecture study notes, from a one-page cheat sheet to the full master notes.
import n1 from './notes/01-Architecture-Cheat-Sheet.md?raw';
import n2 from './notes/02-Architecture-Patterns-and-Decisions.md?raw';
import n3 from './notes/03-Enterprise-GenAI-Failure-Playbook.md?raw';
import n4 from './notes/04-Principal-Architect-Interview-QA.md?raw';
import n5 from './notes/05-Complete-Architecture-Master-Notes.md?raw';
import { slug } from '../dataCore.js';

export const notesPath = '/problem/notes';

const meta = [
  { id: 'cheat-sheet', level: 'L1', time: '5 minutes', title: 'Architecture cheat sheet', md: n1, depth: 2,
    use: 'Before every interview', summary: 'The pillars, the federated picture, quick decision comparisons, failure-to-recovery table and ten golden rules on a few pages.' },
  { id: 'patterns', level: 'L2', time: '30 minutes', title: 'Patterns and decisions', md: n2, depth: 2,
    use: 'To reason about trade-offs', summary: 'When to choose each security, resiliency, data, routing and optimization pattern, what it cannot guarantee, and how to verify it.' },
  { id: 'failure-playbook', level: 'L2', time: '25 minutes', title: 'GenAI failure playbook', md: n3, depth: 3,
    use: 'To rehearse failure stories', summary: 'Sixteen banking scenarios: the trigger, the recovery, what must never happen, and how to test it.' },
  { id: 'interview-qa', level: 'L2', time: '60 minutes', title: 'Interview questions and answers', md: n4, depth: 3,
    use: 'For mock interviews', summary: 'Fifty-two scenario questions, each with when to choose it, a model answer and how to validate it, plus three two-minute summaries.' },
  { id: 'master-notes', level: 'Reference', time: 'Deep reference', title: 'Complete master notes', md: n5, depth: 2,
    use: 'For the full detail', summary: 'Everything above in one place, with high and low level design, code sketches, sizing math, decision records and the production-readiness checklist.' },
];

// Contents: every heading of the chosen depth, with the same ids the reader renders.
const headings = (md, depth) => {
  const out = []; let fence = false;
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) { fence = !fence; continue; }
    if (fence) continue;
    const m = line.match(/^(#{2,3}) (.+)$/);
    if (m && m[1].length === depth) out.push({ id: slug(m[2]), title: m[2].replace(/[*`]/g, '') });
  }
  return out;
};

export const archNotes = meta.map((n) => ({ ...n, toc: headings(n.md, n.depth) }));
