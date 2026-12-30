import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEPTHS, ROLE_MAP, filterAreas } from '../src/data/roleMap.js';
import { resolve } from '../src/data/competencyResolve.js';
import { loadLinks } from './helpers/linkIndex.mjs';

const text = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const bankById = Object.fromEntries(['m1', 'm2', 'm3'].flatMap((f) => JSON.parse(text('src/data/interview-bank/' + f + '.json'))).map((m) => [m.id, m]));
const links = await loadLinks();
const rows = ROLE_MAP.areas.flatMap((a) => a.rows);

// The requested technical areas and expertise, copied from the request
const REQUEST = [
  ['Enterprise GenAI Architecture', 'HLD, LLD, AI gateways, control plane, architecture trade-offs'],
  ['RAG and Agentic RAG', 'Hybrid search, reranking, ingestion, retrieval, evaluation'],
  ['MCP and Tool Integration', 'MCP servers, tool discovery, secure execution, enterprise integration'],
  ['Multi-Agent Orchestration', 'LangGraph, A2A, state management, human-in-the-loop'],
  ['LLM Inference Architecture', 'Transformers, KV cache, token optimization, model routing'],
  ['AI Security', 'Zero Trust, ACL, tenant isolation, RBAC, ABAC, mTLS'],
  ['AI Guardrails and Governance', 'Prompt injection, DLP, PII protection, responsible AI'],
  ['LLMOps and Observability', 'OpenTelemetry, Langfuse, tracing, monitoring'],
  ['AI Evaluation', 'Recall@K, MRR, NDCG, groundedness, regression testing'],
  ['Cloud-Native AI', 'AWS Bedrock, Azure AI, Kubernetes, serverless'],
  ['Distributed Systems', 'Microservices, Kafka, event-driven architecture, resiliency'],
  ['AI FinOps', 'Token metering, caching, quotas, capacity planning'],
  ['Engineering and Integration', 'Python, Java, Spring Boot, Spring AI, Node.js, React'],
  ['DevSecOps', 'CI/CD, Terraform, automated AI quality gates'],
  ['Architecture Leadership', 'Technical strategy, engineering leadership, stakeholder management'],
];

test('every requested area and skill is on the map in the request wording', () => {
  assert.deepEqual(ROLE_MAP.areas.map((a) => [a.title, a.expertise]), REQUEST);
  let named = 0;
  REQUEST.forEach(([title, expertise], i) => {
    const skills = ROLE_MAP.areas[i].rows.flatMap((r) => r.skills.map((s) => s.toLowerCase()));
    for (const name of expertise.split(', ')) {
      assert.ok(skills.includes(name.toLowerCase()), title + ': ' + name);
      named++;
    }
  });
  assert.equal(named, 65);
  assert.ok(ROLE_MAP.areas[1].rows.some((r) => r.skills.includes('Agentic RAG')));
  assert.equal(rows.flatMap((r) => r.skills).length, 66);
});

test('ids are unique anchors and every row is complete', () => {
  const all = [...ROLE_MAP.areas.map((a) => a.id), ...rows.map((r) => r.id)];
  assert.equal(new Set(all).size, all.length);
  for (const id of all) assert.match(id, /^[a-z][a-z0-9-]*$/);
  for (const r of rows) {
    assert.ok(r.depth in DEPTHS, r.id);
    assert.ok(r.learn, r.id + ' needs a learn link');
    assert.ok('practise' in r && 'interview' in r, r.id);
    for (const ref of [r.learn, r.practise, r.interview]) {
      if (ref && ref.type !== 'interview') assert.ok(ref.label && ref.label.length <= 60, r.id + ' label ' + ref.label);
    }
  }
});

test('the link checker rejects things that do not exist', () => {
  for (const href of [
    '/nowhere', '/book/no-such-chapter', '/book/22-kafka#no-such-heading', '/kit/no-such-page', '/kit/43-kubernetes#no-such-heading',
    '/kit/mcp-06-spring-server#configure', '/problem/99', '/problem/guides/responsible-ai#no-such-heading',
    '/problem/notes/master-notes#q99-nothing', '/problem/federated-rag#fr-999', '/problem/gateway-routing#gw-999',
    '/problem/control-plane#cp-999', '/patterns/999', '/lab/rag#no-such-section', '/lab/approvals#ai09-99', '/lab/python#py99',
    '/masterclass/interview/principal-guide#q99', '/masterclass/interview/m01#q-9-9',
  ]) assert.equal(links.exists(href, 'x'), false, href);
  assert.equal(links.exists('/masterclass/interview/m01#q-0-2', 'not this question'), false);
  assert.equal(links.exists('/masterclass/interview/m01#q-0-2'), false, 'a question link needs a pin');
});

test('every link on the map exists, and each question link still points at its pinned question', () => {
  const broken = [];
  for (const a of ROLE_MAP.areas) {
    if (a.more && !links.exists(a.more.href)) broken.push(a.id + ' ' + a.more.href);
    for (const r of a.rows) for (const ref of [r.learn, r.practise, r.interview].filter(Boolean)) {
      if (ref.type === 'interview') assert.ok(ref.pin, r.id + ' needs a pin');
      const link = resolve(ref, bankById);
      if (!link?.title || !links.exists(link.href, ref.pin)) broken.push(r.id + ' ' + (link?.href ?? JSON.stringify(ref)));
    }
  }
  assert.deepEqual(broken, []);
});

test('the page is routed, listed in the menu and searchable', () => {
  assert.ok(text('src/App.jsx').includes('path="' + ROLE_MAP.path + '"'));
  assert.ok(text('src/TopNav.jsx').includes("['" + ROLE_MAP.path + "', 'Role map', '"));
  assert.ok(text('src/pages/LearningPaths.jsx').includes('to="' + ROLE_MAP.path + '"'));
  const hrefs = new Set(links.index.map((x) => x.href));
  assert.ok(hrefs.has(ROLE_MAP.path));
  for (const a of ROLE_MAP.areas) assert.ok(hrefs.has(ROLE_MAP.path + '#' + a.id), a.id);
  assert.equal(ROLE_MAP.areas[1].more.href, '/paths/rag');
});

test('the filter finds skills, aliases, area names and expertise', () => {
  const found = (q) => filterAreas(ROLE_MAP.areas, q).flatMap((a) => a.rows.map((r) => r.id));
  assert.equal(found('  ').length, rows.length);
  assert.deepEqual(found('mutual tls'), ['mtls']);
  assert.deepEqual(found('hitl'), ['human-in-the-loop']);
  assert.deepEqual(found('KAFKA'), ['kafka']);
  assert.deepEqual(found('iac'), ['terraform']);
  assert.equal(found('distributed systems').length, 4);
  assert.equal(found('kv cache, token').length, 4);
  assert.deepEqual(found('human in the loop'), ['human-in-the-loop']);
  assert.deepEqual(found('event driven architecture'), ['event-driven-architecture']);
  assert.deepEqual(found('approval'), ['human-in-the-loop']);
  assert.equal(found('multi agent').length, 4);
  assert.equal(found('zero-trust').length, 1);
  assert.deepEqual(found('graphrag'), []);
});

test('the data stays import-free with no personal names, private links, local paths or Devanagari', () => {
  assert.ok(!/^\s*import\b/m.test(text('src/data/roleMap.js')));
  const t = JSON.stringify(ROLE_MAP);
  assert.ok(!/Yagydev|Singh|KisaanMela|chatgpt\.com|\/Users\//i.test(t));
  assert.ok(!/[\u0900-\u097F]/.test(t));
});
