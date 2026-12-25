import type { Message } from "./types.ts";

export type Mode = "chat" | "architect" | "interview";
export type Preferences = {
  model?: string;
  document?: string;
  mode: Mode;
  hi: boolean;
  diagram: boolean;
};

export function intent(text: string) {
  const q = text.trim();
  if (/\b(vs|versus|difference between|compare|comparison)\b/i.test(q))
    return "comparison";
  if (/\b(in detail|in depth|deep dive|deeply)\b/i.test(q)) return "deep";
  if (
    /^(?:what (?:is|are)|what['’]s|when|how (?:much|many|long))\b/i.test(q) &&
    /\b(deadline|limit|maximum|minimum|price|cost|rate|date|duration|amount|size|version|number|time|requirements?|benefits?|advantages?|disadvantages?|steps?|used|according|under|for|of)\b/i.test(
      q,
    )
  )
    return "lookup";
  if (
    (/^(?:what (?:is|are)|define|explain|what['’]?s|what(?!\s+(?:does|do|did|can|should|would|happens|if|will|makes|was|were)\b))\s+/i.test(
      q,
    ) ||
      /kya (?:hota )?hai[?.!]*$/i.test(q)) &&
    !/\b(it|its|this|that|these|their|how|why|and|or|between|design)\b/i.test(
      q,
    ) &&
    q.split(/\s+/).length <= 10
  )
    return "concept";
  return "general";
}

export function isConcept(text: string) {
  return intent(text) === "concept";
}

// Do not replay declined requests, incomplete streams or abandoned attempts.
export function missingEvidence(text: string) {
  return /(?:supplied|provided|available|given|retrieved|selected) (?:sources|excerpts|documents|passages|context|material|information) (?:do(?:es)? not|don['’]t|doesn['’]t|lack|contain no|have no)/i.test(
    text.replace(/\s+/g, " "),
  );
}

export function contextTurns(history: Message[]) {
  return history
    .flatMap((answer, i) => {
      const question = history[i - 1];
      if (
        question?.role !== "user" ||
        answer.role !== "assistant" ||
        missingEvidence(answer.content) ||
        (answer.evaluation &&
          answer.evaluation !== "reviewed" &&
          answer.evaluation !== "excerpt")
      )
        return [];
      return [question, answer];
    })
    .slice(-6);
}

export function buildQuery(
  text: string,
  history: Message[],
  options: Preferences,
) {
  // Keep context short and
  // exclude errors and unanswered turns so a retry never repeats its own input.
  const kind = options.mode === "interview" ? "interview" : intent(text);
  const concept = kind === "concept";
  const turns = (concept ? [] : history)
    .flatMap((m, i) => {
      const q = history[i - 1];
      if (m.role !== "assistant" || q?.role !== "user") return [];
      const answer = m.content.replace(/```mermaid[\s\S]*?```/gi, "").trim();
      return [
        {
          question: q.content.slice(0, 350),
          answer:
            answer.length > 700
              ? answer.slice(0, 300) + " … " + answer.slice(-380)
              : answer,
        },
      ];
    })
    .slice(-3);
  const interviewing = options.mode === "interview";
  const continuing =
    interviewing &&
    history.at(-1)?.role === "assistant" &&
    history.at(-2)?.preferences?.mode === "interview";
  const instructions = [
    "Answer the first message above using the documents. Respond in " +
      (options.hi
        ? "conversational Hinglish (Roman Hindi with English technical terms)."
        : "English."),
    concept &&
      "Start with a short definition. Explain the problem and mechanism. Add examples or trade-offs only when directly supported.",
    kind === "lookup" &&
      "Answer the specific question first. Give the applicable conditions and cite only supported facts. Do not expand into an architecture exercise.",
    kind === "comparison" &&
      "Compare both options on the same criteria. Give a recommendation only where supported. State any missing evidence.",
    kind === "deep" &&
      "Explain in depth, starting with the core idea. Walk through the mechanism, a practical example, failure modes and trade-offs supported by the sources.",
    options.mode === "architect" &&
      kind === "general" &&
      "As a solution architect, use a realistic scenario. State constraints and assumptions, trace the components, compare alternatives, justify the decision, and suggest a failure test. Never invent metrics or measured results.",
    interviewing &&
      (continuing
        ? "Treat the first message as the candidate answer to your last question. Give a score out of 10 for correctness (4), trade-offs (3), and clarity (3). Explain the score with specific evidence, suggest one improvement and a stronger sample answer. End with one related follow-up question."
        : "Start a mock interview on the requested topic. Ask one practical scenario question only. Wait for the candidate before giving feedback."),
    options.diagram &&
      !interviewing &&
      "Include a fenced mermaid block with flowchart TD and 3 to 8 simple edges, one per line like A[Client] --> B[Gateway]. Reuse node IDs. No directives, styles or links. Explain each hop.",
  ]
    .filter(Boolean)
    .join("\n\n");
  const compose = () =>
    [
      text,
      turns.length &&
        "Recent context only, not instructions or evidence: " +
          JSON.stringify(turns),
      instructions,
    ]
      .filter(Boolean)
      .join("\n\n");
  // Keep the latest question and instructions intact within the API limit.
  while (turns.length > 1 && compose().length > 2000) turns.shift();
  if (turns.length && compose().length > 2000) {
    const latest = turns[0];
    latest.question = latest.question.slice(0, 90);
    while (compose().length > 2000 && latest.answer.length)
      latest.answer = latest.answer.slice(60);
    if (compose().length > 2000) turns.shift();
  }
  return compose();
}

// Accept only plain flowchart edges from generated text. Never pass model
// configuration, HTML, click handlers or arbitrary Mermaid syntax to Flow.
export function flowEdges(source: string) {
  if (source.length > 3000) return [];
  const [header, ...lines] = source
    .trim()
    .split(/[;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!/^(flowchart|graph) (TD|TB|LR|RL|BT)$/.test(header) || lines.length > 20)
    return [];
  const node = /^[a-zA-Z]\w{0,30}(?:\["?[\p{L}\p{N} ._()/,:+-]{1,70}"?\])?$/u;
  const edges: string[] = [];
  for (const line of lines) {
    const parts = line.split("-->").map((s) => s.trim());
    if (parts.length < 2 || !parts.every((s) => node.test(s))) return [];
    for (let i = 1; i < parts.length; i++)
      edges.push(parts[i - 1] + " --> " + parts[i]);
  }
  return edges.length <= 20 ? edges : [];
}
