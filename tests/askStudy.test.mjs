import test from "node:test";
import assert from "node:assert/strict";
import { buildQuery, flowEdges } from "../src/ask/study.ts";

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
