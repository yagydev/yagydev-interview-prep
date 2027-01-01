import type { Architecture } from '../core/types';
import { simulate, end } from '../core/engine';
import { defaults, type Settings } from '../inference/model';
export interface Question {
  prompt: string;
  answer: string;
  choices?: string[];
}
export function interview(graph: Architecture<Settings>): Question[] {
  const normal = simulate(graph, defaults, graph.scenarios[0], 'practice');
  const incident = simulate(graph, defaults, graph.scenarios[1], 'incident');
  const fault = incident.find((e) => e.error)!;
  const node = (id: string) => graph.nodes.find((n) => n.id === id)!;
  const target = node(fault.nodeId);
  const next = node(normal[1].nodeId);
  const slow = normal.reduce((a, b) => (a.metrics.durationMs >= b.metrics.durationMs ? a : b));
  const ms = Math.max(...normal.map(end));
  const capacity = Math.ceil((ms * 20) / 1000);
  function choices(answer: string) {
    return [...new Set([answer, ...graph.nodes.map((n) => n.label)])].slice(0, 4).sort();
  }
  return [
    {
      prompt:
        'Which component starts immediately after ' +
        node(graph.start).label +
        ' in a successful run? Choose one valid destination.',
      answer: next.label,
      choices: choices(next.label).filter(
        (label) =>
          label === next.label ||
          !normal.some((e) => e.start === normal[1].start && node(e.nodeId).label === label),
      ),
    },
    {
      prompt:
        'Incident: ' +
        fault.error +
        '. Which component reports this after ' +
        node(incident[fault.sequence - 1]?.nodeId ?? graph.start).label +
        '?',
      answer: target.label,
      choices: choices(target.label),
    },
    {
      prompt:
        'Which successful span takes the longest? For a tie use the first. ' +
        normal.map((e) => node(e.nodeId).label + ' ' + e.metrics.durationMs + ' ms').join(' · '),
      answer: node(slow.nodeId).label,
      choices: choices(node(slow.nodeId).label),
    },
    {
      prompt:
        'At 20 requests/s and ' +
        ms +
        ' ms mean end-to-end latency, estimate average requests in flight. Round up to a whole request.',
      answer: String(capacity),
      choices: [capacity + 1, Math.max(0, capacity - 1), capacity, capacity + 10].map(String),
    },
    {
      prompt:
        'Explain a design trade-off around ' +
        target.label +
        '. Name an alternative and when you would switch.',
      answer: target.tradeoff,
    },
    {
      prompt:
        'Defend your recovery plan for “' +
        fault.error +
        '”. Explain what must stop and how to resume safely.',
      answer: target.recovery,
    },
    {
      prompt:
        'Architecture review: what trust boundary would you enforce at ' +
        target.label +
        '? Describe a negative test and the audit evidence.',
      answer: target.security,
    },
  ];
}
