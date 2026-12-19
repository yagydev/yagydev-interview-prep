import { paymentTopics } from './paymentLab.js';
import { controlPlaneTopics } from './controlPlaneLab.js';
import python from './book-topics/t43.json';
import { approvalTopics } from './approvalLab.js';
import { guardrailTopics } from './guardrailLab.js';
import { memoryTopics } from './memoryLab.js';
import { lessons } from './toolLab.js';
import { sections } from './a2a.js';
// Section index of every lab, used by the Labs sidebar.
export const LAB_NAV = [
 {
  "to": "/lab/inference",
  "tag": "P01.03",
  "name": "LLM inference",
  "secs": [
   [
    "story",
    "What is inference? The banking analyst"
   ],
   [
    "modes",
    "Training, fine-tuning, inference and RAG"
   ],
   [
    "journey",
    "One banking request, end to end"
   ],
   [
    "tokens",
    "Tokenisation, embeddings and the token budget"
   ],
   [
    "attn",
    "Attention: query, key and value"
   ],
   [
    "sampling",
    "Logits, next-token prediction and decoding"
   ],
   [
    "latency",
    "Prefill, decode, TTFT and end-to-end time"
   ],
   [
    "memory",
    "KV cache, weights and GPU memory"
   ],
   [
    "batching",
    "Concurrency and batching"
   ],
   [
    "cost",
    "Cost, token budgets and capacity planning"
   ],
   [
    "optim",
    "Inference optimisation toolbox"
   ],
   [
    "fail",
    "Production failure scenarios"
   ],
   [
    "host",
    "Serving architecture, managed versus self-hosted, and code"
   ],
   [
    "qa",
    "Principal architect interview answers"
   ],
   [
    "lab",
    "Quick check, hands-on assignments and cheat sheet"
   ]
  ]
 },
 {
  "to": "/lab/gateway",
  "tag": "AI01",
  "name": "Multi-LLM gateway",
  "secs": [
   [
    "story",
    "The story: Banking Copilot’s production problem"
   ],
   [
    "who",
    "LLM gateway, MCP gateway or API gateway?"
   ],
   [
    "req",
    "Requirements"
   ],
   [
    "hld",
    "High-level design: control plane and data plane"
   ],
   [
    "route",
    "Model routing lab"
   ],
   [
    "lld",
    "Low-level design"
   ],
   [
    "api",
    "The unified inference API"
   ],
   [
    "seq",
    "One chat message, many model calls"
   ],
   [
    "stream",
    "React and streaming architecture"
   ],
   [
    "fail",
    "Failure: the primary provider is unavailable"
   ],
   [
    "cost",
    "Token budgets, cost and one lakh users"
   ],
   [
    "sec",
    "Security architecture"
   ],
   [
    "data",
    "Database and caching architecture"
   ],
   [
    "eval",
    "Observability and model evaluation"
   ],
   [
    "tech",
    "Technology choices and trade-offs"
   ],
   [
    "qa",
    "Principal architect interview"
   ],
   [
    "lab",
    "Quiz, project and the whole story in one table"
   ]
  ]
 },
 {
  "to": "/lab/rag",
  "tag": "AI02",
  "name": "Enterprise RAG",
  "secs": [
   [
    "story",
    "Why an enterprise needs RAG"
   ],
   [
    "ingest",
    "Architecture, multi-source ingestion and lifecycle"
   ],
   [
    "drive",
    "Google Drive sync and the revocation story"
   ],
   [
    "chunk",
    "Chunking: preserve meaning"
   ],
   [
    "embed",
    "Embeddings and vector databases"
   ],
   [
    "hybrid",
    "Hybrid search, RRF and reranking"
   ],
   [
    "runtime",
    "Runtime flow, grounded answers and permissions"
   ],
   [
    "design",
    "Low-level design, Java/Spring AI and Python workers"
   ],
   [
    "scale",
    "Scale, latency and cost"
   ],
   [
    "eval",
    "RAG evaluation"
   ],
   [
    "sec",
    "Threats, failures and versioning"
   ],
   [
    "deploy",
    "AWS deployment and Azure options"
   ],
   [
    "agentic",
    "RAG, fine-tuning, MCP, agentic RAG and the AI01 + AI02 + MCP picture"
   ],
   [
    "road",
    "Implementation roadmap"
   ],
   [
    "qa",
    "Principal architect interview"
   ],
   [
    "lab",
    "Quiz, assignments, cheat sheet"
   ]
  ]
 },
 {
  "to": "/lab/hallucination",
  "tag": "AI03",
  "name": "Hallucination-resistant assistant",
  "secs": [
   [
    "story",
    "The Banking Copilot story"
   ],
   [
    "what",
    "What is a hallucination?"
   ],
   [
    "layers",
    "Root causes and the ten-layer defence"
   ],
   [
    "hld",
    "High-level design and risk routing"
   ],
   [
    "ground",
    "Grounding and the evidence quality gate"
   ],
   [
    "tools",
    "Deterministic tools instead of LLM reasoning"
   ],
   [
    "gen",
    "Grounded prompts, structured output and claim verification"
   ],
   [
    "abst",
    "Confidence, uncertainty and abstention"
   ],
   [
    "e2e",
    "The complete execution flow"
   ],
   [
    "lld",
    "Low-level design: Spring Boot, Spring AI, rules and Python"
   ],
   [
    "ui",
    "Trustworthy UX and streaming"
   ],
   [
    "sec",
    "Corrective RAG, security and failure recovery"
   ],
   [
    "scale",
    "Scalability, capacity and cost"
   ],
   [
    "eval",
    "Evaluation and the golden dataset"
   ],
   [
    "obs",
    "Observability and audit"
   ],
   [
    "adr",
    "Architecture decisions"
   ],
   [
    "qa",
    "Principal architect interview"
   ],
   [
    "lab",
    "Quiz, assignments and GRAVES"
   ]
  ]
 },
 {
  "to": "/lab/mcp",
  "tag": "MCP.10",
  "name": "MCP security",
  "secs": [
   [
    "proto",
    "Function calling vs MCP vs A2A"
   ],
   [
    "tools",
    "Design tools for the model, not for the REST API"
   ],
   [
    "authz",
    "Two independent authorisation layers"
   ],
   [
    "oauth",
    "OAuth and the confused deputy"
   ],
   [
    "threat",
    "Enterprise threat model"
   ],
   [
    "arch",
    "Complete enterprise MCP architecture"
   ],
   [
    "scale",
    "Operating MCP at scale"
   ],
   [
    "fail",
    "Failure scenarios and recovery"
   ],
   [
    "eval",
    "Tool-selection accuracy and evaluation"
   ],
   [
    "obs",
    "Enterprise audit and observability"
   ],
   [
    "qa",
    "Principal architect interview"
   ],
   [
    "lab",
    "Quiz, project and final mental model"
   ]
  ]
 },
 {
  "to": "/lab/transactions",
  "tag": "SD53",
  "name": "Distributed transactions",
  "secs": [
   [
    "story",
    "The bad night: why one transaction cannot span services"
   ],
   [
    "arch",
    "Architecture overview"
   ],
   [
    "saga",
    "Saga: the wedding planner"
   ],
   [
    "idem",
    "Idempotency: the receipt number"
   ],
   [
    "outbox",
    "Transactional outbox: the diary"
   ],
   [
    "cb",
    "Circuit breaker, retries and bulkheads: the MCB"
   ],
   [
    "recon",
    "Reconciliation: passbook versus tracker"
   ],
   [
    "client",
    "Payment lifecycle and what the client sees"
   ],
   [
    "ops",
    "End to end, operations and the better ending"
   ],
   [
    "qa",
    "Principal architect interview"
   ],
   [
    "lab",
    "Quiz, exercises and revision"
   ]
  ]
 },
 {
  "to": "/lab/mcp-platform",
  "tag": "AI04",
  "name": "Enterprise MCP platform",
  "secs": [
   [
    "story",
    "The business problem: one line, ten systems"
   ],
   [
    "why",
    "What problems an enterprise MCP platform solves"
   ],
   [
    "basics",
    "MCP fundamentals, host, client and server"
   ],
   [
    "proto",
    "Protocol: JSON-RPC, lifecycle and transport"
   ],
   [
    "req",
    "Requirements"
   ],
   [
    "hld",
    "High-level design"
   ],
   [
    "plane",
    "Control plane, data plane and the gateway"
   ],
   [
    "disc",
    "Registry and dynamic tool discovery"
   ],
   [
    "lld",
    "Low-level design and database"
   ],
   [
    "code",
    "Java and Python MCP servers"
   ],
   [
    "front",
    "React frontend, LangGraph and MCP"
   ],
   [
    "sec",
    "Authentication, authorization, approval and multi-tenancy"
   ],
   [
    "res",
    "Resilience and distributed transactions"
   ],
   [
    "scale",
    "Scalability, capacity and observability"
   ],
   [
    "test",
    "MCP Inspector, testing and evaluation"
   ],
   [
    "deploy",
    "AWS deployment and architecture decisions"
   ],
   [
    "qa",
    "Principal architect interview"
   ],
   [
    "lab",
    "Quiz, roadmap, assignments and revision"
   ]
  ]
 },
 {
  to: '/lab/python',
  tag: 'PY',
  name: 'Python AI orchestration',
  secs: python[43].groups.flatMap(g => g.items.map(item => [item.id, item.name]))
 },
 {
  "to": "/lab/frontend",
  "tag": "FE",
  "name": "Frontend and AI",
  "secs": [
   [
    "f01",
    "Advanced JavaScript Internals"
   ],
   [
    "f02",
    "Advanced TypeScript"
   ],
   [
    "f03",
    "Browser Rendering Architecture"
   ],
   [
    "f04",
    "React Internals and Fiber"
   ],
   [
    "f05",
    "Concurrent React"
   ],
   [
    "f06",
    "Advanced Hooks and Design Patterns"
   ],
   [
    "f07",
    "React Rendering Optimization"
   ],
   [
    "f08",
    "Enterprise State Management"
   ],
   [
    "f09",
    "CSR, SSR, SSG, ISR and RSC"
   ],
   [
    "f10",
    "Microfrontend Architecture"
   ],
   [
    "f11",
    "Bundlers and Build Architecture"
   ],
   [
    "f12",
    "API and BFF Architecture"
   ],
   [
    "f13",
    "Real-time Communication"
   ],
   [
    "f14",
    "GenAI Frontend Architecture"
   ],
   [
    "f15",
    "Agentic AI Frontend Architecture"
   ],
   [
    "f16",
    "Frontend Performance Engineering"
   ],
   [
    "f17",
    "Frontend Security and Authentication"
   ],
   [
    "f18",
    "Enterprise Design Systems"
   ],
   [
    "f19",
    "Accessibility"
   ],
   [
    "f20",
    "Testing Architecture"
   ],
   [
    "f21",
    "Observability and Reliability"
   ],
   [
    "f22",
    "CI/CD and Cloud Deployment"
   ],
   [
    "f23",
    "Scalability and Architecture Decisions"
   ],
   [
    "f24",
    "Frontend System Design Case Studies"
   ],
   [
    "all",
    "Every interview question in one place"
   ]
  ]
 },
 {
  "to": "/lab/multi-agent",
  "tag": "AI05",
  "name": "Multi-agent orchestration",
  "secs": [
   [
    "story",
    "The business problem: one request, many departments"
   ],
   [
    "single",
    "Traditional, single agent or multi-agent?"
   ],
   [
    "agent",
    "What exactly is an AI agent?"
   ],
   [
    "patterns",
    "Orchestration patterns and workflow versus agentic"
   ],
   [
    "hld",
    "High-level design and request lifecycle"
   ],
   [
    "plan",
    "The supervisor, the plan and the DAG"
   ],
   [
    "state",
    "Memory, shared state and checkpoints"
   ],
   [
    "design",
    "Agent communication, MCP, A2A, LLD and data"
   ],
   [
    "code",
    "LangGraph, Spring Boot and Spring AI code"
   ],
   [
    "stream",
    "Kafka workers and the React dashboard"
   ],
   [
    "gov",
    "Human approval and security"
   ],
   [
    "fail",
    "Failures, loops and duplicate payments"
   ],
   [
    "cost",
    "Cost, tokens and capacity"
   ],
   [
    "ops",
    "Observability and evaluation"
   ],
   [
    "adr",
    "Frameworks, ADRs and roadmap"
   ],
   [
    "qa",
    "Principal architect interview"
   ],
   [
    "lab",
    "Quiz, roadmap and assignments"
   ]
  ]
 },
 {
  to: '/lab/a2a',
  tag: 'AI06',
  name: 'Agent-to-agent delegation',
  secs: sections.map(({ id, title }) => [id, title])
 },
 {
  to: '/lab/tool-selection',
  tag: 'AI07',
  name: 'Tool selection and evaluation',
  secs: lessons.map(({ id, title }) => [id, title])
 },
 {
  to: '/lab/memory',
  tag: 'AI08',
  name: 'Conversation memory and context',
  secs: memoryTopics.map(({ id, title }) => [id, title])
 },
 {
  to: '/lab/approvals',
  tag: 'AI09',
  name: 'Human-in-the-loop and AI approvals',
  secs: approvalTopics.map(({ id, title }) => [id, title])
 },
 {
  to: '/lab/guardrails',
  tag: 'AI10',
  name: 'Enterprise AI guardrails and safety',
  secs: guardrailTopics.map(({ id, title }) => [id, title])
 }
,
 {
  to: '/lab/observability',
  tag: 'AI11',
  name: 'AI observability and LLMOps',
  secs: [["story", "The problem: green dashboards, wrong answers"], ["basics", "Traditional versus AI observability, and the six signals"], ["slo", "Requirements, SLOs and evidence"], ["hld", "The four planes of the platform"], ["trace", "Request lifecycle and distributed tracing"], ["otel", "OpenTelemetry and GenAI conventions"], ["metrics", "Metrics, logs and audit"], ["ai", "Tracing LLM calls, agents and RAG"], ["proto", "Observing MCP and A2A"], ["kafka", "Kafka telemetry and an idempotent ledger"], ["lld", "Platform LLD, schema and APIs"], ["code", "Implementation sketches"], ["eval", "Evaluation: offline, online, judges and statistics"], ["release", "Versioning and LLMOps release gates"], ["cost", "Token tracking and cost attribution"], ["cap", "Capacity planning and sampling at scale"], ["sec", "Security, privacy and governance"], ["fail", "Failure scenarios and disaster recovery"], ["inc", "Production incident: release v18"], ["adr", "Twenty proposed ADRs"], ["qa", "Principal architect interview"], ["lab", "Quiz, assignments and one-page revision"]]
 },
 {
  to: '/lab/payments',
  tag: 'PAY',
  name: 'Resilient banking payments',
  secs: paymentTopics.map(({ id, title }) => [id, title])
 },
 {
  to: '/lab/control-plane',
  tag: 'V5.02',
  name: 'Centralized AI control plane',
  secs: controlPlaneTopics.map(({ id, title }) => [id, title])
 }
];
