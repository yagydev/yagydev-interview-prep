// Short forms people type. A word matches itself or any of its long forms.
export const ALIASES = {
  hitl: ['human in the loop', 'human-in-the-loop'], slo: ['service level objective'], sla: ['service level agreement'],
  rag: ['retrieval augmented', 'retrieval-augmented'], mcp: ['model context protocol'], a2a: ['agent to agent', 'agent-to-agent'],
  ttft: ['time to first token'], tpm: ['tokens per minute'], adr: ['architecture decision record'], kv: ['key value'],
  pii: ['personal data', 'personally identifiable'], llmops: ['llm operations'], hld: ['high level design'], lld: ['low level design'],
  finops: ['cost optimisation', 'cost optimization'], dr: ['disaster recovery'], rbac: ['role based access'], abac: ['attribute based access'],
  idp: ['identity provider', 'document processing'], cdc: ['change data capture'], cqrs: ['command query'], oidc: ['openid connect'],
  eval: ['evaluation'], evals: ['evaluation'], lora: ['low rank adaptation'], moe: ['mixture of experts'], sse: ['server sent events'],
};
const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// A word counts when it starts a word in the text: "act" no longer matches "exact", "ai" no longer matches "maintain".
const starts = w => new RegExp('(^|[^a-z0-9])' + esc(w), 'g');
const whole = w => new RegExp('(^|[^a-z0-9])' + esc(w) + '($|[^a-z0-9])', 'g');
const count = (re, s) => { re.lastIndex = 0; let n = 0; while (re.exec(s) && n < 6) n++; return n; };

export function makeSearch(index) {
  let prepared = null; // lowercase copies are built once, not on every query
  return function search(q) {
    const t = q.trim().toLowerCase().replace(/\s+/g, ' '); if (t.length < 2) return [];
    const words = t.split(' ');
    if (!prepared) prepared = index.map(e => ({ e, T: e.title.toLowerCase(), X: e.text.toLowerCase() }));
    // Each query word becomes a list of forms; short words (up to 3 letters) must match a whole word.
    const forms = words.map(w => [w, ...(ALIASES[w] || [])].map(f => ({ f, re: f.length <= 3 && !f.includes(' ') ? whole(f) : starts(f) })));
    const out = [];
    for (const { e, T, X } of prepared) {
      let score = 0, ok = true, first = -1;
      for (const alts of forms) {
        let best = 0;
        for (const { f, re } of alts) {
          const inT = count(re, T), inX = count(re, X);
          if (!inT && !inX) continue;
          const wholeT = inT && count(whole(f), T) ? 4 : 0;
          const s = (inT ? 8 + wholeT : 0) + Math.min(inX, 4);
          if (s > best) best = s;
          if (first < 0 && inX) { re.lastIndex = 0; const m = re.exec(X); if (m) first = m.index + m[1].length; }
        }
        if (!best) { ok = false; break; }
        score += best;
      }
      if (!ok) continue;
      if (words.length > 1) {
        if (T.includes(t)) score += 30; // the whole phrase in the title
        if (X.includes(t)) { score += 15; first = X.indexOf(t); } // the whole phrase in the text
      }
      if ((e.kind === 'Term' || e.kind === 'Pattern') && T.replace(/^\d+\.\s*/, '') === t) score += 50;
      if (e.kind === 'Lab' && T.includes(' › ')) score -= 8; // a lab section should not crowd out the lab itself or a lesson
      const i = first < 0 ? 0 : first;
      out.push({ ...e, score, snip: (i > 60 ? '…' : '') + e.text.slice(Math.max(0, i - 60), i + 160) + '…' });
    }
    return out.sort((a, b) => b.score - a.score).slice(0, 60);
  };
}
