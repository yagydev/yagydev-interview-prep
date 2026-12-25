import test from "node:test";
import assert from "node:assert/strict";
import { buildQuery, contextTurns, flowEdges } from "../src/ask/study.ts";

const prefs = { mode: "chat", hi: false, diagram: false };
const pair = (text, preferences = prefs) => [
  { role: "user", content: text, preferences },
  { role: "assistant", content: "reply " + text },
];
test("Ask sends three recent completed turns, omitting failed attempts", () => {
  const history = [
    ...pair("old"),
    ...pair("one"),
    ...pair("two"),
    ...pair("three"),
    { role: "user", content: "failed" },
    { role: "error", content: "error" },
  ];
  const q = buildQuery("why?", history, prefs);
  assert.match(q, /reply one.*reply two.*reply three/);
  assert.doesNotMatch(q, /old|failed|error/);
  assert.doesNotMatch(buildQuery("new", [], prefs), /reply/);
});
test("interviews start with one question and then request scoring", () => {
  const mock = { ...prefs, mode: "interview", hi: true };
  assert.match(buildQuery("RAG", pair("other"), mock), /Start a mock/);
  assert.match(
    buildQuery("candidate", pair("topic", mock), mock),
    /Hinglish.*\n\n.*score out of 10/,
  );
  assert.match(
    buildQuery("RAG", [], { ...prefs, mode: "architect", diagram: true }),
    /solution architect[\s\S]*mermaid/,
  );
});
test("step replay supports branches and rejects directives and markup", () => {
  assert.deepEqual(flowEdges("flowchart TD\nA[Client] --> B --> C\nB --> D"), [
    "A[Client] --> B",
    "B --> C",
    "B --> D",
  ]);
  for (const line of [
    'click A "link"',
    "A[<img>] --> B",
    "%%{init}%%",
    "A --> B\n".repeat(21),
  ])
    assert.deepEqual(flowEdges("graph LR\n" + line), []);
});
test("API budget retains the latest interview question and full answer", () => {
  const mock = { mode: "interview", hi: true, diagram: false };
  const history = [...pair("a".repeat(500)), ...pair("b".repeat(500), mock)];
  history.at(-1).content = "feedback ".repeat(200) + "What about latency?";
  const answer = "x".repeat(1050);
  const query = buildQuery(answer, history, mock);
  assert.ok(query.length <= 2000);
  assert.ok(query.startsWith(answer));
  assert.match(query, /What about latency/);
});

test("a fresh concept drops unrelated history and architect design boilerplate", () => {
  const architect = { ...prefs, mode: "architect" };
  for (const question of ["What is Kafka?", "Kafka kya hai?"]) {
    const query = buildQuery(question, pair("Bedrock"), architect);
    assert.match(query, /short definition/);
    assert.doesNotMatch(query, /Bedrock|failure test/);
  }
  assert.match(
    buildQuery("What are its trade-offs?", pair("Kafka"), architect),
    /reply Kafka/,
  );
});

test("declined questions cannot contaminate the next retrieval", () => {
  const declined = pair("rejected");
  declined[1].evaluation = "blocked";
  assert.deepEqual(
    contextTurns([
      ...pair("valid"),
      ...declined,
      { role: "user", content: "aborted" },
    ]),
    pair("valid"),
  );
});

test("architect answers follow requested depth and task", () => {
  const architect = { ...prefs, mode: "architect" };
  for (const [question, expected] of [
    ["Explain Kafka in detail", /Explain in depth/],
    ["What is the refund deadline?", /specific question first/],
    ["What is the difference between Kafka and SQS?", /Compare both options/],
    ["What is Kafka used for?", /specific question first/],
  ]) {
    const prompt = buildQuery(question, [], architect);
    assert.match(prompt, expected);
    assert.doesNotMatch(prompt, /short definition|suggest a failure test/);
  }
});

test("short definition requests do not inherit unrelated context", () => {
  for (const question of [
    "what attention",
    "whats transformar",
    "what's an LLM?",
  ]) {
    const query = buildQuery(question, pair("Bedrock"), prefs);
    assert.match(query, /short definition/);
    assert.doesNotMatch(query, /Bedrock/);
  }
  const old = pair("what attention");
  old[1].content =
    "The supplied excerpts do not contain any information about attention.";
  old[1].evaluation = "reviewed";
  assert.deepEqual(contextTurns(old), []);
});
