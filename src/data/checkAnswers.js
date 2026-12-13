// Model answers for the "Interviewers check" questions on every chapter, in the same order as OVERVIEW[id].check.
export const CHECK_ANS = {
  'how-to-use-this-book': [
    'Yes, always lead with one sentence that answers the question directly, then expand. Example: “RAG retrieves relevant documents at question time and grounds the model’s answer in them, with citations.” Interviewers decide in the first ten seconds whether you understand; the detail that follows then reads as depth rather than searching for the answer.',
    'Name at least one real trade-off with its cost on both sides: “Hybrid search improves recall on product codes and names, but adds a second index and tuning work.” Architects are hired to choose, so show the option you rejected, why, and the condition under which you would change your mind.',
    'Close with one concrete example from your work: the problem, what you built, and a measurable result, such as “search went from 25 seconds to under one after an HNSW index”. Keep it specific, honest and short, and avoid internal names; the interviewer should be able to picture it.',
  ],
  '1-aws-vs-azure': [
    'Keep the same capabilities and swap services: Cognito/IAM Identity Center ↔ Entra ID, API Gateway ↔ API Management, ECS Fargate ↔ Container Apps, Bedrock ↔ Azure OpenAI/AI Foundry, OpenSearch or pgvector ↔ Azure AI Search, S3 ↔ Blob Storage, Lambda/Step Functions ↔ Functions/Durable Functions, CloudWatch ↔ Azure Monitor. Prompts, chunking, evals and the gateway interface stay identical.',
    'Pick the cloud the client already runs on, because identity, data, approvals and skills live there. Then check: model availability and quota in their region, residency and compliance, cost at expected volume, and integration needs, such as Microsoft 365 favouring Azure or broad model choice favouring Bedrock.',
    'Data residency: models and indexes must run in an approved region, with no cross-region inference unless allowed. Quota: request capacity early, plan provisioned throughput and a second region. Identity: use the enterprise identity provider, pass the user’s identity for permission filtering, and use managed identities or IAM roles instead of keys.',
  ],
  '2-rag-ingestion-pipeline': [
    'Source (events plus nightly catch-up, registry with ID, version and hash) → parse (text extraction, OCR only for scans, keep structure) → clean and chunk (by structure, 300–600 tokens, small overlap) → metadata (doc ID, version, page, ACL) → embed in batches → index into hybrid search. Queue, idempotency, dead-letter queue and reconciliation around it.',
    'Compare the content hash with the registry: unchanged means skip; changed means re-chunk, re-embed and delete old chunks by doc ID in the same job. Source deletions trigger chunk removal, and nightly reconciliation catches missed events. Large rebuilds go blue-green with an alias swap after the golden set passes.',
    'Copy the document’s access groups onto every chunk at ingestion, then filter by the user’s groups inside the search query, before ranking, never after generation. Permission changes trigger a metadata update, and a scheduled sync compares source ACLs with the index. Test it with users who must see nothing.',
  ],
  '3-rag-reference-architecture-three-planes': [
    'Ingestion plane: sources → parse → chunk → metadata → embed → hybrid index. Query plane: user → auth → rewrite → hybrid retrieve with permission filter → rerank → grounded prompt → model → streamed answer with citations, plus a no-answer path. Governance plane around both: gateway, guardrails, tracing, cost, evaluation in CI.',
    'They have different goals and scaling: ingestion needs throughput, correctness and retries; query needs low latency and availability. Separating them means an OCR failure does not stop chat, each scales independently, expensive work happens once per document version, and the index can be rebuilt blue-green.',
    'Guardrails sit at the gateway and around the model call: input checks (PII, injection, topic) before retrieval and generation, output checks (grounding, PII, format) before the user sees anything. Evaluation lives in CI as a golden-set gate, and in production as sampled scoring and feedback dashboards.',
  ],
  '4-agent-llm-frameworks': [
    'LangGraph for production agents that need explicit control, checkpoints and human approval; LlamaIndex for retrieval-heavy work; CrewAI for quick role-based prototypes; Microsoft Agent Framework for Azure and .NET clients. I decide by control flow, state, team skills and the client’s cloud, and keep prompts, tools and evals portable.',
    'A framework is a library you run in your own code, such as LangGraph or CrewAI. A platform is a managed service that hosts and operates agents, such as Bedrock AgentCore or Azure AI Foundry Agent Service, providing runtime, identity, memory and scaling. You often combine them: framework logic on a managed runtime.',
    'When the steps are known in advance: use a deterministic workflow or a single LLM call with tools in fixed order. Agents add cost, latency and unpredictability, so I only use one when the next step genuinely depends on intermediate results and the task cannot be scripted.',
  ],
  '5-mcp-model-context-protocol': [
    'The host is the AI application the user works in, such as Claude Desktop or your chat app; it owns the model, consent and policy. Inside it, one client per connection speaks MCP to a server. The server exposes tools, resources and prompts for one system, such as a database or ticketing tool.',
    'Function calling is how one model asks one application to run a function; definitions live inside that app. MCP standardises how tools are published, so any compliant host can reuse the same server. Use function calling for a few private tools; MCP when tools are shared across apps or teams.',
    'OAuth 2.1 with short-lived, scoped tokens per user; no shared keys. Least-privilege tools, input validation, an approved registry of servers, a gateway with audit logs and rate limits, TLS, and treating tool output as untrusted data. Require user confirmation for writes, and red-team for prompt injection through tool results.',
  ],
  '6-fde-client-engagement-playbook': [
    'Shadow real users in week one, map the process, and pick one costly, frequent, measurable pain point. Agree a success metric and baseline with the sponsor, start data access and security review immediately, then build a thin proof of concept on real data and measure it against a golden set.',
    'Agree on outcomes, not models. Show a small benchmark on their own data: quality, latency and cost per request for the big model versus a smaller or routed setup. Often the routed design meets the quality bar at a fraction of the cost; keep the big model as an option for hard cases.',
    'Measure the baseline before building, such as minutes per task, error rate or cost per case. After the pilot, compare the same metric for the same users, multiply by volume, and subtract run costs including tokens, infrastructure and support. Report adoption and quality too, so the gain is credible.',
  ],
  '7-llm-evaluation-guardrails': [
    'Agree a quality bar with the business first, build a golden set of real questions, measure retrieval recall and answer faithfulness, relevance and correctness, plus safety, latency and cost. Ship when it beats the bar and the baseline, ideally after a pilot; keep the suite as a CI gate.',
    'Input: authentication, rate limits, PII masking, prompt-injection and topic checks. Retrieval: permission filters. Output: grounding check, PII scan, format validation and policy filters. Actions: allow-lists, confirmation for risky steps. Size them to risk, because each guardrail adds latency and false blocks.',
    'Maintain a red-team set of direct and indirect injections, including instructions hidden in documents, web pages and tool outputs. Run it in CI and before releases, measure the attack success rate, and verify that tools cannot be misused even when the model is fooled, through least privilege and confirmations.',
  ],
  '8-llm-fundamentals': [
    'Temperature reshapes the probability distribution: 0 picks the most likely token, higher values make output more varied. Top-p samples only from the smallest set of tokens whose probabilities add up to p. Use low temperature for factual or structured work, higher for creative tasks, and usually tune only one.',
    'Prompting changes instructions and examples: fastest and cheapest, try it first. RAG adds knowledge at query time: for private, changing or citable facts. Fine-tuning changes behaviour: format, tone, domain style or cost reduction via a smaller model. Many production systems combine RAG with a lightly fine-tuned model.',
    'The model predicts plausible next tokens rather than retrieving verified facts, so gaps in knowledge or context are filled with fluent guesses. Mitigate with grounding in retrieved sources, instructions to abstain, citations, low temperature for facts, grounding checks on output, and evaluation of faithfulness.',
  ],
  '9-genai-system-design-resilience': [
    'Count tokens, not just requests: rate-limit per user and tenant, retry 429s with exponential backoff and jitter, queue non-interactive work, cache repeated answers, route easy requests to smaller models, and spread load across regions or providers. Request provisioned throughput for steady traffic.',
    'Timeouts detect it, a circuit breaker stops hammering it, and traffic fails over to a second region, another provider or a smaller model. If nothing is available, return a cached answer or a clear degraded message, and queue non-urgent work to process later. Test failover regularly.',
    'Sync for short calls under a few seconds, such as classification. Streaming for chat and long answers, so users see the first tokens quickly. Async with a job ID and webhook or polling for long jobs, such as document processing, batch summaries or agent runs taking minutes.',
  ],
  '10-cost-latency-observability': [
    'Input tokens × input price + output tokens × output price, plus embeddings, reranking, vector search and infrastructure. Example: 3,000 input and 400 output tokens on a mid-tier model is roughly a cent or two per request; multiply by daily volume to get the monthly bill.',
    'Measure first by feature. Then route easy requests to a smaller model, cache repeated answers and long prompt prefixes, trim retrieved context to fewer, better chunks, cap output length, batch offline work, and remove redundant agent steps. Track quality on the golden set so savings do not reduce accuracy.',
    'Model error and timeout rate first, because it means users are getting broken answers now. Then p95 time to first token, spend against budget, and quality signals such as negative feedback, escalations and guardrail blocks as daily trends.',
  ],
  '11-rag-glossary': [
    'Hybrid search runs keyword search (BM25) and vector search together and merges the results, often with reciprocal rank fusion, so exact terms such as product codes and paraphrased meaning are both found. Reranking then takes the top 30–50 candidates and reorders them with a cross-encoder that reads query and chunk together, keeping the best five or so.',
    'Recall@k is the share of questions where at least one correct chunk appears in the top k retrieved results. For example, recall@5 of 0.9 means 90% of golden-set questions had the right source in the top five. It measures retrieval separately from generation.',
    'You index small child chunks for precise matching, but when one matches you send its larger parent section to the model. This gives precise search plus enough surrounding context for a complete answer. It helps with long policies and manuals where a single paragraph lacks context.',
  ],
  '12-llm-glossary': [
    'During generation the model stores the attention keys and values of earlier tokens so it does not recompute them for every new token. It makes generation fast but uses a lot of GPU memory, which limits context length and concurrent users. Prompt caching reuses it across requests with the same prefix.',
    'Full fine-tuning updates all model weights: expensive, needs large GPUs, and produces a full copy per variant. LoRA freezes the base model and trains small low-rank adapter matrices: far cheaper, fast to train, small to store, and swappable per use case, with quality close to full fine-tuning for most tasks.',
    'Quantisation stores weights in fewer bits, such as 8 or 4 instead of 16. It cuts memory and cost and often speeds up inference, letting larger models fit on smaller GPUs. The trade is some loss of accuracy, especially at 4 bits on reasoning tasks, so evaluate before adopting.',
  ],
  '13-mcp-agents-glossary': [
    'A tool is an action the model can request, such as create_ticket, and may have side effects. A resource is read-only context identified by a URI, such as a file or record, that the application can attach. Tools are model-controlled with host approval; resources are application-controlled.',
    'ReAct (reason and act) is a loop where the model thinks about the next step, calls a tool, observes the result, and repeats until it can answer. It is the basic pattern behind most agents. Bound it with step limits and validation so it cannot loop forever.',
    'A person reviews or approves before the agent continues. Put it before irreversible, financial, external or high-risk actions, such as sending emails, payments or data changes, and when confidence is low. Use durable checkpoints so the agent can wait hours for approval and resume.',
  ],
  '14-system-design': [
    'Clarify requirements and scale, estimate traffic and storage, sketch the simple design, then deep-dive. Feed: hybrid fan-out on write with cached timelines, and pull for celebrities. Chat: WebSockets via a gateway, messages partitioned by conversation, sequence numbers for ordering, offline delivery through push notifications.',
    'SQL when you need transactions, joins and strong consistency, such as payments or orders. NoSQL when access patterns are simple and known, scale is huge and flexible schema helps, such as timelines or chat messages by conversation. Many systems use both, each for its own data.',
    'A hot key is one key receiving far more traffic than others. Cache it in memory close to clients, replicate reads, split the key into sub-keys and merge results, add jitter to expiries, and use request coalescing so only one request rebuilds the cache.',
  ],
  '15-java-architect-level': [
    'For I/O-heavy services, such as REST APIs calling databases and model APIs, where many requests wait. They give huge concurrency with simple blocking code. Not for CPU-bound work. Watch for pinning in synchronized blocks on older JDKs and remember connection pools still limit throughput.',
    'High CPU: take several thread dumps or a JFR recording, and find the hot threads and methods with async-profiler. Memory leak: watch heap after GC trending upward, take a heap dump, and analyse dominators in Eclipse MAT. Common causes are unbounded caches, static collections and listeners never removed.',
    'Usually self-invocation within the same class bypassing the proxy, a non-public method, a checked exception that Spring does not roll back by default, an exception caught and swallowed, or work done in another thread. Fix by calling through the proxy, using rollbackFor, or rethrowing.',
  ],
  '16-python-architect-level': [
    'Only one thread runs Python bytecode at a time, so threads do not speed up CPU-bound Python. Use asyncio for I/O-heavy work such as model calls, multiple processes for CPU-heavy work, and several worker processes per container to use all cores.',
    'asyncio: thousands of concurrent I/O waits in one thread, best for API calls. Threads: I/O with blocking libraries that have no async version. Processes: true parallel CPU work, such as parsing or preprocessing, at the cost of memory and serialisation.',
    'Layers: API routers, services with business logic, repositories or clients for external systems, and Pydantic schemas as contracts. Dependency injection for clients, configuration from environment, typed code checked by mypy, tests per layer, and a pinned, reproducible build with uv or Poetry.',
  ],
  '17-javascript-typescript-and-node': [
    'Node runs JavaScript on one thread. Synchronous code runs first, then all microtasks such as promise callbacks, then the next macrotask such as timers or I/O callbacks. Non-blocking I/O is handled by the system and libuv, so one thread can serve many concurrent connections.',
    'Move it off the main thread: worker threads for in-process CPU work, a job queue with separate workers for heavy tasks, or a dedicated service in Python or Go. Otherwise one CPU-heavy request blocks every other request. Monitor event-loop lag.',
    'Types catch errors at compile time, make refactoring safe across large codebases, document APIs, and enable shared contracts between front end and back end. Use strict mode, and validate untrusted input at runtime with Zod, because types disappear when the code runs.',
  ],
  '18-react-architect-level': [
    'As close as possible to where it is used. Server data in a query cache such as TanStack Query; URL state for filters and pages; local state for UI details; a small global store only for truly shared client state such as the signed-in user. Form state in a form library.',
    'Server components render on the server, can access data directly and ship no JavaScript, which is good for static and data-heavy content. Client components run in the browser for interactivity and state. Keep most of the tree on the server, with small client islands.',
    'Measure with the React Profiler first. Keep state local, split contexts, pass components as children, use selectors on stores, then React.memo, useMemo and useCallback where it shows cost. Virtualise long lists, and batch streaming token updates.',
  ],
  '19-design-patterns': [
    'Strategy plus Adapter: one model interface, with an adapter per provider such as Bedrock, Azure OpenAI or a local model, and a strategy or router that chooses which to call. A Factory creates them from configuration. Business code never imports a vendor SDK directly.',
    'It wraps a remote call and tracks failures. Closed: calls pass. After too many failures it opens: calls fail fast or use a fallback without hitting the struggling service. After a cooldown it goes half-open and lets a few trial calls through; success closes it again.',
    'When it solves a problem you do not have yet, adds indirection for a single implementation, or makes simple code harder to read. Introduce a pattern when the need appears twice, such as a second provider, and document why.',
  ],
  '20-python-core': [
    'List: ordered and mutable, for sequences that change. Tuple: ordered and immutable, hashable, for fixed records and dict keys. Set: unique items with fast membership, for de-duplication. Dict: key-to-value mapping with fast lookup, for indexes and counting.',
    'Default values are evaluated once, when the function is defined, so a list default is shared between all calls and keeps growing. Use None as the default and create a new list inside the function.',
    'A shallow copy creates a new outer container but shares the inner objects, so changing a nested list affects both. A deep copy, via copy.deepcopy, copies everything recursively, so the copies are independent. Deep copies are slower.',
  ],
  '21-python-oop-and-advanced': [
    'Three levels: an outer function takes the arguments, such as retries=3, and returns the decorator; the decorator takes the function and returns a wrapper; the wrapper calls the function with the extra behaviour. Use functools.wraps to keep the original name and docstring.',
    'A list stores all items in memory at once. A generator produces items one at a time on demand with yield, using constant memory, ideal for large files, streams and pipelines. A generator can only be iterated once.',
    'The with statement calls __enter__ at the start and __exit__ at the end, even if an exception occurs, so resources such as files, locks, connections or spans are always released. Write one with a class or with contextlib.contextmanager around a yield.',
  ],
  '22-kafka': [
    'A topic is split into partitions, each an ordered log. Within a consumer group, each partition is read by exactly one consumer, so parallelism equals the number of partitions. Different groups read the same data independently, each with its own offsets.',
    'Idempotent producer to avoid duplicate writes, transactions for read-process-write within Kafka, and idempotent consumers for external side effects using event IDs, upserts or deduplication tables. In practice, end-to-end exactly-once is at-least-once plus idempotent processing.',
    'Use the entity whose events must stay in order, such as order ID or customer ID. Check that it spreads load evenly; avoid keys with a few very hot values. Changing partition count remaps keys, so choose enough partitions up front.',
  ],
  '23-aws-services-for-genai': [
    'S3 for documents, events triggering Lambda or Step Functions ingestion with Textract for scans, Bedrock embeddings into OpenSearch or Aurora pgvector, or Bedrock Knowledge Bases for managed RAG. Query: API Gateway → ECS Fargate API → retrieval → Bedrock model with Guardrails. Cognito or IAM Identity Center, CloudWatch and X-Ray.',
    'Bedrock: managed, serverless access to foundation models through one API; no infrastructure, pay per token, quick to start. SageMaker: train, fine-tune and host your own or open models on instances you choose; more control, more operational work. Start with Bedrock and move a workload to SageMaker when you need it.',
    'Use Bedrock, which does not use your data for training; VPC endpoints so traffic stays private; KMS encryption; IAM least privilege; data in your chosen region; PII masking via Guardrails or Comprehend; logging without sensitive content; and permission filters on retrieval.',
  ],
  '24-devops-docker-kubernetes-terraform-ci-cd': [
    'ECS (especially Fargate) for most AWS teams: simpler, less to operate, deeply integrated. Kubernetes (EKS) when you need portability, a large ecosystem of operators, GPU scheduling, complex networking, or already have a platform team.',
    'Version it in Git, run the eval suite in CI as a gate, review, then release behind a feature flag to a small canary percentage. Compare quality, cost and latency with control; roll forward gradually, or flip the flag back instantly.',
    'Remote state in S3 with locking, encrypted and versioned. Separate state per environment and component, plan in CI with review before apply, never edit state by hand except with terraform state commands, and keep secrets out of state where possible.',
  ],
  '25-sql': [
    'Aggregate first in a CTE, then use ROW_NUMBER(), RANK() or DENSE_RANK() OVER (PARTITION BY group ORDER BY metric DESC), and filter the rank ≤ N in the outer query. Choose the function based on how ties should be handled.',
    'Run EXPLAIN ANALYZE. Look for sequential scans on large tables, estimate-versus-actual row mismatches meaning stale statistics, sorts spilling to disk, functions on indexed columns, and N+1 patterns from the ORM. Fix with the right index, a rewrite or ANALYZE, then measure again.',
    'Read committed: no dirty reads, the common default. Repeatable read: the same row reads the same within the transaction. Serializable: transactions behave as if run one at a time. Higher levels prevent more anomalies, such as lost updates or phantoms, but cost more locking or retries.',
  ],
  '26-spring-boot-3': [
    'Spring Boot reads auto-configuration classes listed in AutoConfiguration.imports. Each is guarded by conditions such as @ConditionalOnClass or @ConditionalOnMissingBean, so beans are created only when a library is present and you have not defined your own. Properties tune them, and --debug shows the report.',
    'Self-invocation bypassing the proxy, a non-public method, a checked exception which does not roll back by default, a caught and swallowed exception, work on another thread, or a REQUIRES_NEW inner transaction. Enable transaction debug logging to confirm.',
    'MVC with virtual threads: simple blocking code with high concurrency, easy debugging, the default choice for most I/O-bound services. WebFlux: reactive, best for streaming and back-pressure, or end-to-end reactive stacks, but harder to write and debug.',
  ],
  '27-nestjs': [
    'Middleware → guards → interceptors (before) → pipes → controller handler → interceptors (after) → exception filters for errors. Each stage has one job: generic request handling, authorisation, cross-cutting logic, validation and transformation, business logic, then error shaping.',
    'Guards decide whether a request may proceed, used for authentication and roles. Interceptors wrap the handler to add logic before and after, used for logging, caching and response mapping. Pipes validate and transform input, such as DTO validation and type conversion.',
    'Express is a minimal library: flexible but you design the structure yourself. NestJS is a framework on top of Express or Fastify with modules, dependency injection, decorators and a clear pipeline, which gives consistency and testability for larger teams.',
  ],
  '28-fastapi': [
    'Depends declares a dependency, a function or class, that FastAPI calls before the endpoint and injects the result. Dependencies can depend on others, are cached per request, can use yield for cleanup, and can be overridden in tests. Use it for auth, DB sessions and clients.',
    'Return a StreamingResponse or EventSourceResponse wrapping an async generator that yields tokens from the model client as server-sent events. Set appropriate headers, handle client disconnects to cancel the model call, and send a final event with citations or usage.',
    'Any blocking call inside an async def endpoint: synchronous HTTP clients, time.sleep, blocking database drivers, file I/O or CPU-heavy work. Use async libraries, plain def endpoints which run in a thread pool, run_in_threadpool, or separate worker processes.',
  ],
  '29-rest-api-design': [
    'Identify resources and nouns, use standard methods (GET, POST, PUT/PATCH, DELETE), clear status codes, cursor pagination, filtering, consistent error bodies, authentication with scopes, idempotency for creates, and 202 Accepted with a job resource for long work. Write the OpenAPI contract first.',
    'The client sends an Idempotency-Key header. The server stores the key with the request hash and response; a retry with the same key returns the stored response instead of creating a duplicate. Keys expire after a time window; a different body with the same key is rejected.',
    'Version in the URL, such as /v1, or a header; avoid breaking changes by adding optional fields. Run old and new versions side by side, publish a deprecation date, track who still calls the old version, and remove it only after clients migrate.',
  ],
  '30-cqrs-saga-and-transactional-outbox': [
    'Each service owns its data. Use the transactional outbox to publish events reliably, idempotent consumers, sagas with compensating actions for multi-step business transactions, and CQRS read models for cross-service queries. Accept eventual consistency, and keep strong invariants inside one service.',
    'Choreography: services react to each other’s events with no central coordinator, simple for a few steps but the flow is hard to see. Orchestration: a coordinator such as Temporal or Step Functions tells each service what to do, easier to monitor and change for complex flows.',
    'The dual-write problem: updating the database and publishing an event are separate operations, so one can succeed while the other fails. The outbox writes the event to a table in the same transaction as the data, and a relay publishes it afterwards.',
  ],
  '31-oauth-2-and-jwt': [
    'The client creates a random code verifier and sends its hash (the challenge) with the login redirect. After the user signs in, the authorisation server returns a one-time code. The client exchanges the code plus the original verifier for tokens; the server checks they match, so an intercepted code is useless.',
    'OAuth 2.0 is for authorisation: it gives an app an access token to call APIs. OpenID Connect adds authentication on top: an ID token that says who the user is, plus a userinfo endpoint. Use OIDC for login and OAuth access tokens for API calls.',
    'JWTs are valid until expiry, so keep them short-lived, five to fifteen minutes, and revoke the refresh token. For immediate revocation, keep a deny-list of token IDs checked at the gateway, use introspection for sensitive APIs, or rotate signing keys in emergencies.',
  ],
  '32-llm-application-architecture': [
    'Clients → API gateway (auth, rate limits) → orchestration (workflows or agents) → context layer (retrieval, memory, tools/MCP) → AI gateway (model routing, retries, caching, cost) → models. Safety guardrails around input and output, ingestion keeping the index fresh, and observability and evaluation across everything.',
    'At several layers: a semantic or exact cache in front of the model for repeated questions, prompt caching for long fixed prefixes, caches for embeddings of repeated queries and retrieval results, and normal HTTP caching for static data. Include the user’s permissions in cache keys.',
    'Buy commodity layers: models, managed vector search, observability tools and identity. Build what differentiates you: domain prompts, retrieval tuning, orchestration logic and evaluation sets. Wrap bought components behind your own interfaces so you can switch providers.',
  ],
  '33-langchain-langgraph-and-langsmith': [
    'LangChain provides building blocks and integrations: model wrappers, loaders, retrievers and simple chains. LangGraph builds stateful, controllable agents as graphs with checkpoints, loops, branches and human-in-the-loop. Use LangChain components inside LangGraph nodes.',
    'Add an interrupt before the risky node. LangGraph saves the state to a checkpointer such as Postgres and pauses; the UI shows the proposed action; when the person approves, edits or rejects, the graph resumes from the same state with their decision.',
    'Open the trace in LangSmith or your OpenTelemetry tool: every node, prompt, model response, tool call, token count and latency. Find the first wrong step, replay it from the checkpoint with a changed prompt or tool, and add the case to the evaluation set.',
  ],
  '34-autogen-semantic-kernel-and-the-openai-agents-sdk': [
    'AutoGen: research-oriented multi-agent conversations. Semantic Kernel: enterprise SDK with plugins, filters and strong .NET support. Both now converge into Microsoft Agent Framework. OpenAI Agents SDK: minimal Python SDK with agents, tools, handoffs, guardrails and tracing, best on OpenAI models.',
    'When the client is a .NET or Microsoft-centred enterprise that wants plugins, filters and Azure integration in a supported SDK. For new projects, I would now point to Microsoft Agent Framework, its successor, which includes those capabilities.',
    'A handoff transfers the conversation from one agent to another specialist agent, with the context, such as triage handing a billing question to the billing agent. The receiving agent continues with its own instructions and tools. Log handoffs to trace decisions.',
  ],
  '35-claude-code-and-ai-assisted-migration': [
    'Prepare tests and a migration plan, run deterministic codemods such as OpenRewrite for the mechanical bulk, then use an AI agent with project memory, skills and sub-agents for the rest. Work one module per pull request with automated gates and human review; measure time and defects per module.',
    'Small pull requests, no direct pushes to main, no access to secrets or production, hooks that run builds, tests, linters and security scans after each edit, visual and accessibility checks for UI, human review, and automatic rollback when a gate fails.',
    'Project conventions and architecture, build and test commands, coding standards, patterns to follow and to avoid, directory structure, and rules such as “never edit generated files”. Keep it short and accurate; it is loaded every session, so it guides every change.',
  ],
  '36-embeddings-hybrid-search-and-vector-databases': [
    'pgvector if you already run PostgreSQL and have up to tens of millions of vectors: one database, SQL filters, transactions and row-level security. A dedicated store such as OpenSearch, Qdrant or Pinecone for hundreds of millions of vectors, very high throughput or heavy filtering. Decide with a benchmark on your data.',
    'Vector search finds meaning but misses exact terms such as codes, names and acronyms; keyword search finds exact terms but misses paraphrases. Hybrid combines both, usually with reciprocal rank fusion, and consistently improves recall on enterprise data.',
    'Build a golden set with the expected source chunks per question, then compute recall@k, MRR and nDCG for each retrieval change. Check filtered queries and permissions too. Re-run after changing chunking, embeddings, hybrid weights or reranking.',
  ],
  '37-evaluation-in-practice': [
    'Collect a few hundred real user questions from logs or experts, cover common intents, edge cases and out-of-scope questions, label the expected sources and key facts with domain experts, version the set, and keep adding production failures. Keep a held-out slice to avoid overfitting.',
    'Reasonably reliable when calibrated: clear rubric, pass/fail or small scales, a strong judge model, and comparison with human labels to measure agreement. Watch for position, length and self-preference bias. Use exact checks where possible, and re-validate the judge periodically.',
    'Offline: run the golden set before release to catch regressions under controlled conditions. Online: measure real traffic after release with feedback, escalations, sampled judge scores and A/B tests. Offline gates releases; online finds new failures that feed back into the golden set.',
  ],
  '38-ml-foundations-and-fine-tuning-lora': [
    'When the problem is behaviour, not knowledge: consistent format, tone, domain conventions, or a smaller and cheaper model for a narrow high-volume task. Only after prompting and RAG plateau on the eval set. Use RAG for facts that change or need citations.',
    'LoRA freezes the base model and trains two small low-rank matrices added to selected weight layers. Only these adapters are trained, so it needs far less GPU memory and storage, and adapters can be swapped per use case. QLoRA does the same on a 4-bit quantised base.',
    'Precision: of the items predicted positive, how many are correct. Recall: of all actual positives, how many were found. Fraud detection or retrieval usually favours recall, while auto-actions favour precision. F1 balances both; choose by the cost of each error.',
  ],
  '39-agent-frameworks-the-landscape': [
    'LangGraph: explicit graph, checkpoints, human approval, best control. CrewAI: role-based crews, fastest to prototype, less control. Microsoft Agent Framework: .NET and Python, Azure-integrated enterprise choice. Others include OpenAI Agents SDK for simplicity and LlamaIndex for retrieval-heavy agents.',
    'LangGraph, or Microsoft Agent Framework on Azure, because regulated clients need explicit, auditable control flow, durable state, human approval gates, full tracing and deterministic steps where possible, plus deployment inside their own cloud.',
    'A loop calling the model with tools, tool schemas and execution, state or memory, orchestration of steps or multiple agents, streaming, and tracing hooks. They differ in how explicit the control is, how state is persisted, and how they integrate with clouds.',
  ],
  '40-agent-frameworks-patterns': [
    'Workflow when the steps are known in advance: predictable, cheaper, easier to test, such as extract, validate and store. Agent when the next step depends on results and cannot be scripted, such as open-ended research or troubleshooting. Most production systems are mostly workflow with agentic steps.',
    'A central orchestrator model breaks a task into sub-tasks at run time, sends them to worker models or agents, often in parallel, and combines their results. Good when sub-tasks cannot be predicted in advance, such as researching several sources or changing several files.',
    'When roles need genuinely different instructions, tools or permissions, when work can run in parallel, or when a single prompt has become too large and confused. Prove it with evals against a single-agent baseline, because each agent adds cost, latency and failure points.',
  ],
  '41-agent-frameworks-cloud-platforms-and-others': [
    'Managed, such as Bedrock AgentCore or Foundry Agent Service, when you want identity, memory, scaling and security handled and you are committed to that cloud. Self-hosted framework on containers when you need full control, portability, custom infrastructure or multi-cloud.',
    'MCP connects an agent to tools and data: agent-to-tool. A2A (agent-to-agent) lets independent agents, possibly from different vendors, discover each other, delegate tasks and exchange results: agent-to-agent. They complement each other.',
    'Keep agent logic in an open framework, expose tools via MCP, use a model gateway so providers can change, keep prompts and eval sets in your repository, use OpenTelemetry for traces, and wrap managed services behind your own interfaces.',
  ],
  '42-agent-frameworks-production': [
    'Bound it: step, time and cost limits, narrow idempotent tools, on-behalf-of identity, guardrails and human approval for risky actions, durable checkpoints. Prove it: scenario evals in CI, red-team tests, full tracing, dashboards, and a staged rollout from shadow to assisted to autonomous.',
    'Least-privilege tools and scoped short-lived tokens, allow-lists per agent, read-only by default, human approval for writes and irreversible actions, spending and step limits, sandboxed execution, idempotency keys, rate limits, and a kill switch per agent and tool.',
    'Task success rate on scenario evals, human intervention or override rate, error and escalation rates, safety incidents and red-team pass rate, cost per task and latency against target. Go when they meet the agreed thresholds in shadow and assisted modes over a sustained period.',
  ],
};
