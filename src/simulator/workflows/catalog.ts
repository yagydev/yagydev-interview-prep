// Small navigation index shared by the simulator and global search.
export const catalog = [
  [
    'llm-inference',
    'LLM inference',
    '/lab/inference',
    'Prefill, KV memory, sampling and provider fallback',
  ],
  ['rag', 'Enterprise RAG', '/lab/rag', 'Hybrid search, access control and citations'],
  [
    'ingestion',
    'Knowledge ingestion',
    '/problem/knowledge-ingestion',
    'Kafka, parsing, chunking and index publication',
  ],
  ['agentic-rag', 'Agentic RAG', '/agent-flows?view=rag', 'Iterative retrieval and evidence checks'],
  [
    'mcp',
    'MCP lifecycle',
    '/lab/mcp-platform',
    'Initialization, discovery, tool selection and execution',
  ],
  [
    'multi-agent',
    'Multi-agent orchestration',
    '/lab/multi-agent',
    'Parallel investigations and evidence aggregation',
  ],
  ['a2a', 'Agent delegation', '/lab/a2a', 'A2A discovery, task handles and artifacts'],
  [
    'security',
    'Enterprise AI security',
    '/problem/9',
    'Identity, tenant boundaries and resource policy',
  ],
  ['guardrails', 'AI guardrails', '/lab/guardrails', 'Input screening, grounding and safe release'],
  [
    'llmops',
    'LLMOps and observability',
    '/lab/observability',
    'Trace sampling, drift and canary rollback',
  ],
  ['evaluation', 'AI evaluation', '/problem/10', 'Golden cases, scoring and release gates'],
  ['finops', 'AI FinOps', '/problem/12', 'Token spend, budgets and department chargeback'],
  [
    'kafka',
    'Kafka event processing',
    '/book/22-kafka',
    'Transactional outbox, retries, idempotency and dead letters',
  ],
  ['saga', 'Distributed Saga', '/lab/transactions', 'Local commits, compensation and reconciliation'],
  [
    'resilience',
    'Circuit breaker',
    '/patterns/26',
    'Timeouts, open circuit, recovery probes and fallback',
  ],
] as const;
export type Topic = (typeof catalog)[number][0];
