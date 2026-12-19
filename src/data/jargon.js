import source from './jargonMasterclass.md?raw';

// English versions of the one-line module stories (the source line is Hinglish)
const STORY_EN = {
  1: 'The bank needs a Copilot that stays maintainable.',
  2: 'Morning traffic suddenly jumped.',
  3: 'The LLM provider became unavailable.',
  4: 'The bank’s regional nodes cannot talk to each other.',
  5: 'The payment was debited but a downstream service failed.',
  6: 'Payments and reporting need to evolve independently.',
  7: 'The payment event has to reach reporting.',
  8: 'Transaction data keeps growing.',
  9: 'Repeated policy queries are loading the database.',
  10: 'React needs a streaming answer.',
  11: 'An employee should see only the accounts they are allowed to.',
  12: 'Sensitive banking data must be protected.',
  13: 'The bank is designing its cloud deployment.',
  14: 'The Copilot containers must be deployed.',
  15: 'A new model gateway has to be released.',
  16: 'Production latency has gone up.',
  17: 'The primary region became unavailable.',
  18: 'A Spring Boot service under memory pressure must be investigated.',
  19: 'Risk checks must run in parallel.',
  20: 'Business services must be made modular.',
  21: 'The streaming UI must not freeze.',
  22: 'Several teams own parts of the Copilot UI.',
  23: 'An employee asks a policy question in natural language.',
  24: 'AI responses are slow and costly.',
  25: 'The Copilot needs a structured policy answer.',
  26: 'Policies are updated frequently.',
  27: 'A million policy chunks must be searched.',
  28: 'The Copilot will carry out a multi-step investigation.',
  29: 'Banking tools need standardised access.',
  30: 'The risk and payment agents collaborate.',
  31: 'The user continues a previous conversation.',
  32: 'Several model providers must be integrated.',
  33: 'A new prompt release must not degrade quality.',
  34: 'The bank uses managed foundation models.',
  35: 'An agent can perform sensitive business actions.',
  36: 'The model bill is exceeding the budget.',
  37: 'The legacy banking platform must be modernised.',
  38: 'Payment investigation must be accurate.',
  39: 'Teams must be brought onto a common platform.',
  40: 'Management wants low cost, high quality and fast response.',
};

const cells = (line) => line.split('|').slice(1, -1).map((c) => c.trim());

export const jargonModules = source
  .split(/^## /m)
  .slice(1)
  .map((block) => {
    const [head, ...rest] = block.split('\n');
    const m = head.match(/^TJ(\d+) — (.+)$/);
    if (!m) return null;
    const n = Number(m[1]);
    const body = rest.join('\n');
    const story = (body.match(/\*\*Story:\*\*\s*(.+)/) || [])[1] || '';
    const rows = body
      .split('\n')
      .filter((l) => l.startsWith('|'))
      .slice(2)
      .map(cells)
      .filter((c) => c.length === 4)
      .map(([term, hi, en, ex]) => ({ term, hi, en, ex }));
    return { n, id: 'tj-' + n, title: m[2], storyHi: story, storyEn: STORY_EN[n] || story, rows };
  })
  .filter(Boolean);

export const jargonCount = jargonModules.reduce((k, m) => k + m.rows.length, 0);
