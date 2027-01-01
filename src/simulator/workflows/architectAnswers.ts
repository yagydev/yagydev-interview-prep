import type { Topic } from './catalog';

interface Answer {
  definition: string;
  question: string;
  design: string;
  risk: string;
  measure: string;
}

export const architectAnswers: Record<Topic, Answer> = {
  'llm-inference': {
    definition: 'LLM inference is how a trained language model turns a prompt into output. Prefill processes the input tokens together. Decoding then generates the continuation one token at a time.',
    question: 'How would you keep an interactive assistant responsive under load?',
    design: 'I would separate queue time, prompt processing and decoding. For long prompts I would reuse eligible, isolated prompt prefixes. For slow streams I would tune batching and reserve capacity for active requests. A key-value (KV) cache avoids recomputing earlier attention state but consumes memory as each sequence grows.',
    risk: 'Large batches improve throughput but can stall individual streams. I would cap context and output length, admit work against available memory and retry on an approved fallback only before releasing text. After partial delivery I would signal an interruption instead of splicing two answers.',
    measure: 'Compare p95 time to first token, gaps between tokens, memory pressure and cost per completed answer at matched prompt lengths and concurrency.',
  },
  rag: {
    definition: 'Retrieval-augmented generation (RAG) gives a model relevant source passages at request time so its answer can be checked against current evidence.',
    question: 'How would you explain a decline code without exposing restricted policy text?',
    design: 'I would scope both searches to the caller and policy revision. Keyword search catches the exact code, while vector search finds related explanations. I would merge and rerank the results, then ask for a citation for each material claim.',
    risk: 'Two searches add latency. I would keep both only if they recover useful evidence. If a passage loses permission before use, I would discard it, recheck the remaining evidence and abstain if it cannot support the answer.',
    measure: 'Measure how often the right passage appears in the top results, then check citation support separately. Include permission changes in release tests and block any unauthorized disclosure.',
  },
  ingestion: {
    definition: 'Knowledge ingestion turns source revisions into searchable, permission-aware records. It determines which evidence a retrieval system can find and how quickly changes become visible.',
    question: 'How would you publish a policy update without mixing old and new rules?',
    design: 'I would key processing by document and revision, parse sections with their access labels, and stage chunks, embeddings and search records together. After checking completeness and permissions I would switch readers to one versioned manifest.',
    risk: 'Staging costs storage but keeps incomplete work invisible. I would reject late events that would replace newer data, quarantine failed chunks and enforce revocations immediately even when serving an older revision.',
    measure: 'Track source-to-search delay, missing chunks and the revision used in each answer. Replay duplicate and out-of-order updates and verify that readers see a consistent revision.',
  },
  'agentic-rag': {
    definition: 'Agentic RAG is a retrieval loop in which the system checks what evidence is missing and decides whether to search again, clarify the request or stop.',
    question: 'When is a second search worth the delay?',
    design: 'I would start with one retrieval. If the question asks about a locked account and the first passage only states a general cap, I would search specifically for the exception under the same permissions. I would require support for both the rule and its applicability.',
    risk: 'Repeated searches can amplify a misleading passage. I would stop on repeated evidence, a time or call limit, or an unresolved conflict. If a missing user detail would resolve the case, I would ask for it.',
    measure: 'Compare supported answers against a single-pass baseline on exception cases. Track extra calls, p95 latency and how often the loop stops without new evidence.',
  },
  mcp: {
    definition: 'The Model Context Protocol (MCP) defines how a host uses a client to connect to a server, negotiate capabilities and exchange structured requests for tools or context.',
    question: 'How would you let an assistant look up a payment safely?',
    design: 'I would initialize the connection, negotiate capabilities and discover available tools. The host would expose only approved read operations to the model. I would validate the proposed arguments, then have the server check the caller’s access to the specific payment before returning minimal fields.',
    risk: 'Discovery tells me what exists, not who may use it. A cached tool schema can become stale. I would refresh on change, reject incompatible calls and treat returned text as data rather than permission to act.',
    measure: 'Separate connection and discovery latency from execution time. Test revoked access, malformed arguments and schema changes, and trace denials without recording payment details.',
  },
  'multi-agent': {
    definition: 'Multi-agent orchestration coordinates specialized workers around a shared goal. A coordinator owns the task boundaries, evidence requirements and final decision.',
    question: 'Why use two investigators instead of a single agent?',
    design: 'I would parallelize independent checks, such as transaction history and policy eligibility. Each worker gets a narrow read scope and returns a finding with evidence references. The coordinator checks that both refer to the same case and time window.',
    risk: 'Parallel work can reduce elapsed time while increasing total cost. If one specialist times out, I would label its finding unknown. Conflicting evidence goes to review before any consequential action.',
    measure: 'Compare resolution accuracy, total model calls and tail latency against one worker. Inject a missing result and check that the coordinator never treats silence as approval.',
  },
  a2a: {
    definition: 'Agent-to-agent (A2A) delegation lets one agent assign a task to an independent agent and track its progress and returned work across a service boundary.',
    question: 'How would you handle a dispute investigation that outlives the original request?',
    design: 'I would verify the remote agent and its advertised capabilities, delegate only the permitted read scope and persist the task handle with the case. The caller can resume status checks and validate the returned artifact against the original request.',
    risk: 'Durable handles add retention and cleanup work. After a lost acknowledgement I would reconcile by correlation ID before resubmitting. I would reject stale artifacts and check current access before showing results.',
    measure: 'Track completion time, abandoned tasks and duplicate submissions. Test a caller restart, repeated completion notifications and revocation while a task is running.',
  },
  security: {
    definition: 'Enterprise AI security controls who may access each resource or perform each action across retrieval, model calls, tools and stored results.',
    question: 'Where would you enforce access when a user asks about an assigned case?',
    design: 'I would establish identity and tenant from a verified session, then evaluate the requested action against case ownership and policy. I would apply that scope to retrieval, enforce it again at the resource service and partition reusable results by access context.',
    risk: 'Repeated checks add latency, but a cached allow decision can outlive an assignment. I would invalidate on policy changes and deny protected reads when authorization cannot be established. Model output cannot grant access.',
    measure: 'Run cross-tenant and mid-session revocation tests. Check every denied path for leaked snippets, citations and logs, and monitor policy decision latency and audit coverage.',
  },
  guardrails: {
    definition: 'AI guardrails are checks on inputs, proposed actions and outputs that constrain what an AI system can process, execute or release.',
    question: 'How would you stream a summary without releasing sensitive or unsupported claims?',
    design: 'I would minimize the input, isolate retrieved content from instructions and verify tool actions independently. For sensitive summaries I would buffer the complete answer, check facts against approved evidence and screen for restricted details before release.',
    risk: 'Buffering delays the first visible token. Streaming unchecked fragments risks exposing information that a later check cannot retract. If a required check fails or times out, I would withhold the summary and offer review.',
    measure: 'Use labeled safe and unsafe examples to measure missed violations and unnecessary refusals separately. Include details split across token boundaries and track added release latency.',
  },
  llmops: {
    definition: 'LLMOps manages how model, prompt and retrieval changes reach production. Observability connects each outcome to the versions and execution steps that produced it.',
    question: 'How would you decide whether to roll back a prompt change?',
    design: 'I would record version identifiers and redacted timings across retrieval, generation and validation. I would send a small comparable cohort to the new prompt and keep the previous version available as a control and rollback target.',
    risk: 'A small canary limits exposure but may miss rare failures. I would preserve error traces under a retention policy, check for changes in traffic mix and stop the rollout immediately on a critical safety regression.',
    measure: 'Compare supported-answer rate, refusals, p95 latency and cost by cohort. After rollback, confirm the old version is serving and the affected segment has recovered.',
  },
  evaluation: {
    definition: 'AI evaluation measures whether a system meets defined quality, safety and performance criteria on representative tasks before and after release.',
    question: 'How would you tell whether a retrieval change deserves promotion?',
    design: 'I would run the baseline and candidate on the same held-out questions, source revisions and permissions. I would label relevant passages and acceptable answers independently so a retrieval miss can be distinguished from a generation error.',
    risk: 'A better average can hide regressions on rare cases. I would include unanswerable and restricted questions, calibrate automated judges against human review and block a release that exposes protected evidence.',
    measure: 'Compare recall at a fixed result count, claim support, correct abstention and latency by case type. Review disagreements and uncertainty before promoting a marginal win.',
  },
  finops: {
    definition: 'AI FinOps connects model and infrastructure spending to the teams and outcomes that consume it, so routing and budget choices reflect business value.',
    question: 'How would you prevent several concurrent requests from overspending one budget?',
    design: 'I would bind each request to a verified cost center and atomically reserve an estimate based on input size, output limit and model rate. I would reconcile it with metered usage under a unique request ID and release unused funds.',
    risk: 'Large reservations can reject affordable work. I would offer a cheaper approved route when it meets the quality target. After a timeout I would reconcile unknown usage before releasing the reservation or charging twice.',
    measure: 'Track cost per successful task, forecast error, outstanding reservations and budget rejections alongside quality. Include retries and failed calls in total spend.',
  },
  kafka: {
    definition: 'Kafka event processing uses a durable partitioned log to decouple producers from consumers. Consumers track their position and can replay events after a failure.',
    question: 'How would you prevent a replay from double-counting a settlement?',
    design: 'I would commit the settlement and its outbox record in one database transaction. A relay publishes with a stable event ID. The reporting consumer records that ID and updates the report atomically before advancing its offset.',
    risk: 'A crash after the database commit can cause redelivery. A unique event constraint makes that replay harmless for this table. I would bound retries and isolate persistent failures for audited replay, preserving order where required.',
    measure: 'Track consumer lag, duplicate suppression and the oldest unresolved event. Crash between commit and offset advancement, replay and reconcile the report against the settlement ledger.',
  },
  saga: {
    definition: 'A saga coordinates a business transaction across services through local commits and explicit recovery actions when later steps fail.',
    question: 'How would you recover an order when payment authorization times out?',
    design: 'I would persist each transition under an order ID. After reserving inventory I would request authorization with an idempotency key. A timeout leaves the result unknown, so I would query the payment status before retrying or releasing stock.',
    risk: 'Avoiding a global lock means intermediate states are visible. A confirmed decline triggers inventory release. A late authorization after cancellation may require a void. Failed compensation stays pending for reconciliation and review.',
    measure: 'Track time in pending states, orphan reservations and failed compensations. Replay late responses and verify that stock, payment and order status converge.',
  },
  resilience: {
    definition: 'A circuit breaker stops calls to an unhealthy dependency for a limited period, then admits a few probes to decide whether normal traffic can resume.',
    question: 'How would you protect an assistant when a status service keeps timing out?',
    design: 'I would set call deadlines within the overall response budget. With enough observations, sustained transient failures open the circuit for that dependency. After a cooldown, limited half-open probes test recovery before traffic ramps back up.',
    risk: 'Opening too early can hide a healthy service. I would exclude normal validation errors and bound retries across layers. For a read I might show a timestamped, permitted snapshot. For a decision requiring current status I would return unavailable.',
    measure: 'Track timeout rate, calls rejected by the breaker, fallback age and recovery time. Simulate a partial recovery and verify probes do not create a second overload.',
  },
};
