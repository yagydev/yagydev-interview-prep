// Longer description for each book chapter, shown under "In one line".
// more: plain-English explanation · why: why an architect cares · check: what interviewers probe · hook: a memory line
const O = (more, why, check, hook) => ({ more, why, check: check.split('|'), hook });

export const OVERVIEW = {
  'how-to-use-this-book': O(
    'The book has 43 chapters: 42 with a poster each, plus Python AI orchestration. Each chapter starts with a one-line summary, then explains the concepts in depth, gives a real example, shows how an architect thinks about it, lists traps, and ends with interview answers you can practise saying out loud. Use the deep-dive panel on the right to compare tools and options for the topic.',
    'Interviews test whether you can explain a topic simply, choose between options and defend the choice, so every chapter is organised around those three skills.',
    'Can you give the one-line answer first?|Can you name the trade-offs?|Can you back it with a real example?',
    'Read the one line, say the answer, then open the deep dive.'),
  '1-aws-vs-azure': O(
    'AWS and Azure sell almost the same building blocks: model hosting, vector search, serverless compute, queues, storage, identity and monitoring. The names differ (Bedrock vs Azure OpenAI, OpenSearch vs AI Search, IAM vs Entra ID), but the architecture is the same. An architect designs in capabilities first, then maps each capability to the cloud the client already uses, because that is where their data, identity and approvals live.',
    'Clients rarely change cloud for one project; the fastest, safest path is usually the cloud they already trust.',
    'Map a RAG design to both clouds|Explain why you would pick one over the other|Name data residency, quota and identity concerns',
    'Think in capabilities, then translate the names.'),
  '2-rag-ingestion-pipeline': O(
    'Ingestion is the offline half of RAG. Files arrive from storage or business systems, are parsed (with OCR only for scanned pages), cleaned and split into chunks, tagged with metadata such as version and access groups, turned into vectors, and written to a search index. It runs once per document version, must be idempotent, and must delete old chunks when a document changes, or the system will quote outdated rules.',
    'Most bad RAG answers are ingestion problems: poor parsing, wrong chunk sizes, missing permissions or stale versions.',
    'Walk through the six steps|How do you handle updates and deletes?|How do you keep permissions on chunks?',
    'Source, Parse, Chunk, Metadata, Embed, Index: once per version.'),
  '3-rag-reference-architecture-three-planes': O(
    'A production RAG system splits into three planes. The ingestion plane fills and refreshes the index offline. The query plane takes a user question, retrieves the best chunks, builds the prompt and streams an answer within a latency budget. The control plane sits around both: security, guardrails, evaluation, tracing and cost tracking. Separating them lets each scale and fail independently.',
    'Drawing the three planes shows an interviewer you think about operations, not just the happy path.',
    'Draw the architecture end to end|Why separate ingestion from query?|Where do guardrails and evaluation live?',
    'Fill offline, answer online, watch everything.'),
  '4-agent-llm-frameworks': O(
    'An agent is a loop: the model decides on a step, calls a tool, reads the result and decides again. Frameworks such as LangGraph, CrewAI, LlamaIndex and Microsoft Agent Framework give you that loop with state, memory and tools; platforms such as Bedrock AgentCore or Azure AI Foundry run it securely at scale. You choose by how much control flow you need, how long tasks run, and which cloud the client uses.',
    'Picking a framework is a design decision with lock-in, so you must justify it with requirements, not popularity.',
    'Which framework would you pick and why?|Framework vs platform: what is the difference?|When would you not use an agent at all?',
    'Framework = how it thinks; platform = where it runs.'),
  '5-mcp-model-context-protocol': O(
    'The Model Context Protocol is an open standard for connecting AI applications to tools and data. A system is wrapped once as an MCP server that exposes tools, resources and prompts; any MCP host (Claude, an IDE, your own agent) can then use it. That turns M applications times N integrations into M plus N. Servers run locally or remotely, and remote servers should authenticate users with OAuth and use least-privilege scopes.',
    'MCP is quickly becoming the default way enterprises expose internal systems to AI, so you must know its security model.',
    'Explain host, client and server|MCP vs plain function calling|How do you secure a remote MCP server?',
    'One plug for every tool: M + N, not M × N.'),
  '6-fde-client-engagement-playbook': O(
    'A Forward Deployed Engineer works inside the client’s organisation. The job is to find the real, costly problem by watching users, agree one measurable outcome and a baseline with the sponsor, build a thin proof on real data, run a guarded pilot with real users, and hand over a system the client’s team can operate. Technical skill matters, but so do trust, communication and getting security and data access approved early.',
    'FDE interviews test judgement and client handling as much as code.',
    'How do you start an engagement?|How do you handle a sponsor who wants the biggest model?|How do you prove ROI?',
    'Start in their process, end with their team running it.'),
  '7-llm-evaluation-guardrails': O(
    'Evaluation proves the system works before release: a golden set of real questions, metrics for retrieval and for answers, and a gate in CI that blocks regressions. Guardrails keep it safe after release: input checks for prompt injection and PII, retrieval filtered by permissions, output checks for safety and grounding, and human approval for risky actions. Both are layered, because no single check catches everything.',
    'Without evaluation you can’t ship confidently; without guardrails you can’t ship safely.',
    'How do you know it’s good enough to ship?|What guardrails would you add and where?|How do you test for prompt injection?',
    'Prove it before shipping, protect it after.'),
  '8-llm-fundamentals': O(
    'A large language model reads text as tokens, turns each token into a vector, and passes them through many transformer layers where attention lets every token use context from earlier tokens. At the end it scores every possible next token, picks one according to the sampling settings, adds it to the text and repeats. Everything you control works on that loop: prompts and retrieval change the input, sampling changes how it picks, and fine-tuning changes the weights.',
    'Knowing the mechanics lets you explain cost (tokens), latency (one token at a time), hallucination (likely, not true) and the right adaptation choice.',
    'Explain temperature and top-p|Prompt vs RAG vs fine-tuning|Why do LLMs hallucinate?',
    'Tokens in, attention in the middle, one token out, repeat.'),
  '9-genai-system-design-resilience': O(
    'A GenAI service is a normal distributed system whose central dependency is slow, expensive and rate-limited. So the classic resilience tools matter even more: timeouts and retries with backoff, circuit breakers with a fallback model, queues for long work, caching of prompts and answers, rate limits by tokens, and idempotency for actions. Streaming keeps the user experience responsive while the model is still generating.',
    'Interviewers want to see that you design for the model failing, not just for it working.',
    'How do you handle provider rate limits?|What happens when the model is down?|Sync, streaming or async: when each?',
    'Treat the model like a flaky, expensive third-party API.'),
  '10-cost-latency-observability': O(
    'The cost of one request is input tokens times the input price plus output tokens times the output price, plus retrieval and tools. Levers to reduce it include shorter prompts, prompt caching, routing easy questions to smaller models, batch pricing for offline jobs and shorter answers. Latency splits into time to first token and time per output token. Tracing each step with tokens, cost and time turns guesses into facts.',
    'Cost and latency decide whether a GenAI feature survives past the pilot.',
    'What does one request cost?|How would you halve the bill?|What would you alert on first?',
    'Measure per request, pull the biggest lever, trace everything.'),
  '11-rag-glossary': O(
    'This chapter is the vocabulary of retrieval-augmented generation: chunks, embeddings, vector and keyword search, hybrid search, reranking, metadata filters, query rewriting, citations and the metrics used to judge retrieval. Each term has a plain meaning and a concrete example so you can use it precisely in an answer.',
    'Using the right term correctly signals experience; misusing one undermines an otherwise good answer.',
    'Define hybrid search and reranking|What is recall@k?|Explain parent-child retrieval',
    'Know the word, the meaning and one example.'),
  '12-llm-glossary': O(
    'The language of models: tokens, context windows, attention, KV cache, sampling settings, embeddings, fine-tuning methods, quantisation, distillation, serving terms and safety terms. Each is explained plainly with an example, grouped by how models work, how to steer them, how to adapt them, how to serve them and how to keep them safe.',
    'Precise vocabulary lets you explain trade-offs quickly to both engineers and business people.',
    'What is the KV cache and why does it matter?|LoRA vs full fine-tuning|What does quantisation trade?',
    'Work, steer, adapt, serve, protect.'),
  '13-mcp-agents-glossary': O(
    'The terms for MCP (hosts, clients, servers, tools, resources, prompts, transports, OAuth) and for agents (tools, memory, planning, ReAct, handoffs, guardrails, human-in-the-loop). Each is given a plain meaning so you can describe an agent system clearly and spot where its risks are.',
    'Agent interviews quickly move to security and control, which needs exact vocabulary.',
    'Tool vs resource in MCP|What is ReAct?|What is human-in-the-loop and where do you put it?',
    'Protocol words, agent words, security words.'),
  '14-system-design': O(
    'System design interviews follow a pattern: clarify requirements and scale, estimate the numbers, draw a simple design, then deepen the parts that matter, usually data, consistency and failure. The building blocks are load balancers, stateless services, caches, databases, queues, sharding and replication, and each brings trade-offs between latency, consistency, availability and cost.',
    'It is the most common architect interview; a calm, structured approach matters more than a clever design.',
    'Design a news feed or chat system|SQL vs NoSQL for this case|How do you handle a hot key?',
    'Requirements, numbers, simple design, then deepen.'),
  '15-java-architect-level': O(
    'At architect level, Java is about running services well: understanding the JVM memory model and garbage collectors, diagnosing production with JFR, heap and thread dumps, and using modern language features (records, sealed types, pattern matching, virtual threads) to keep code simple and scalable. It also means knowing Spring’s proxies well enough to avoid traps like self-invocation skipping @Transactional.',
    'Java remains the backbone of many enterprise systems that AI features must plug into.',
    'When would you use virtual threads?|How do you diagnose high CPU or a memory leak?|Why didn’t @Transactional work?',
    'Diagnose the JVM, simplify with modern Java, respect Spring’s proxies.'),
  '16-python-architect-level': O(
    'Python is the main language of AI services. An architect knows how the GIL affects threads, when to use asyncio for many concurrent I/O calls, when to use processes for CPU work, how to profile and speed up code, and how to structure services with typed contracts, dependency injection and reproducible packaging.',
    'Most LLM back ends are Python, so its concurrency model directly affects latency and cost.',
    'How does the GIL affect your design?|asyncio vs threads vs processes|How do you structure a large Python service?',
    'asyncio for waiting, processes for computing, types for safety.'),
  '17-javascript-typescript-and-node': O(
    'Node runs JavaScript on one thread with an event loop and non-blocking I/O, so it handles many waiting connections cheaply but suffers if any code blocks the loop. TypeScript adds static types that keep large codebases safe, and runtime validation (such as Zod) protects the boundaries. Frameworks range from minimal Express to structured NestJS.',
    'Node is common for gateways, streaming proxies and full-stack teams building AI front ends.',
    'Explain the event loop|How do you handle CPU-heavy work in Node?|Why TypeScript at scale?',
    'One loop, never block it, types everywhere.'),
  '18-react-architect-level': O(
    'React renders UI as a function of state. Architecture decisions are where state lives (local, global or server cache), where code runs (server components or the client), and how to keep rendering cheap (splitting state, memoisation, code splitting). Frameworks like Next.js add server rendering and streaming, which matter for SEO, slow networks and AI chat interfaces.',
    'Front-end architecture decides perceived speed, which users judge before answer quality.',
    'Where should this state live?|Server vs client components|How do you stop unnecessary re-renders?',
    'State placement, render location, render cost.'),
  '19-design-patterns': O(
    'Design patterns are named, reusable solutions. Code-level patterns (Strategy, Adapter, Observer, Factory) organise classes. Distributed patterns (circuit breaker, saga, outbox, CQRS) organise services. AI-system patterns (RAG, routing, guardrails, evaluator loops) organise LLM applications. The skill is choosing the simplest pattern that solves the problem and recognising when a pattern is overkill.',
    'Patterns give a shared vocabulary for design reviews and show you’ve seen problems before.',
    'Which pattern for pluggable model providers?|Explain circuit breaker|When is a pattern overkill?',
    'Name the problem, then the pattern, then the cost.'),
  '20-python-core': O(
    'The everyday Python language: built-in types and their costs, control flow, functions and arguments, comprehensions, exceptions, files and the most useful standard-library modules. The chapter highlights common traps interviewers like, such as mutable default arguments, shallow copies, integer caching and late binding in closures.',
    'Coding rounds often test these basics under time pressure, even for senior roles.',
    'list vs tuple vs set vs dict|What is wrong with a mutable default argument?|Explain shallow vs deep copy',
    'Know the types, their costs and the classic traps.'),
  '21-python-oop-and-advanced': O(
    'Advanced Python covers classes and the data model (dunder methods), decorators, generators, context managers, descriptors, metaclasses, typing with protocols, async programming and testing. These are the features that power frameworks such as FastAPI and Pydantic, so understanding them explains how those frameworks work.',
    'Senior Python interviews probe whether you understand the language’s machinery, not just its syntax.',
    'Write a decorator with arguments|Generators vs lists|How does a context manager work?',
    'The machinery behind the frameworks.'),
  '22-kafka': O(
    'Kafka stores events in topics split into partitions, replicated across brokers. Producers append events; consumer groups read them at their own pace and track their position with offsets. Ordering is guaranteed only within a partition, and events stay for a retention period so new consumers can replay history. Delivery can be at-most-once, at-least-once or exactly-once, with idempotent consumers as the usual safe choice.',
    'Event streams decouple services and feed analytics, audit and AI pipelines.',
    'How do partitions and consumer groups work?|How do you get exactly-once?|How do you choose a partition key?',
    'An append-only log many readers replay at their own pace.'),
  '23-aws-services-for-genai': O(
    'On AWS, a GenAI system usually uses Bedrock to call foundation models, SageMaker to host or fine-tune your own, Lambda, ECS Fargate or EKS for compute, S3 for documents, SQS, SNS and EventBridge for events, OpenSearch or Aurora PostgreSQL with pgvector for retrieval, and IAM, KMS and VPC endpoints for security. AgentCore adds a managed runtime for agents.',
    'Naming the right AWS service for each capability, with reasons, is a standard architect question.',
    'Design a RAG system on AWS|Bedrock vs SageMaker|How do you keep data private?',
    'Bedrock to rent models, SageMaker to own them, serverless to glue.'),
  '24-devops-docker-kubernetes-terraform-ci-cd': O(
    'Modern delivery has four parts. Docker packages an app into an immutable image. Kubernetes or ECS runs those images at scale with health checks and autoscaling. Terraform creates infrastructure from reviewed code. CI/CD pipelines build, test, scan and deploy small changes, and for AI apps include evaluation gates and canary releases for prompts and models.',
    'An architect must show how changes reach production safely and repeatably.',
    'Kubernetes or ECS?|How do you deploy a prompt change safely?|How do you manage Terraform state?',
    'Package, run, provision, ship: all from code.'),
  '25-sql': O(
    'SQL answers questions with joins, aggregation, window functions and common table expressions. Making it fast means the right indexes, reading execution plans and avoiding N+1 queries. Making it correct means understanding transactions and isolation levels, which control what concurrent transactions can see and which anomalies are possible.',
    'Data correctness and query speed underpin almost every system design answer.',
    'Write a top-N per group query|Why is this query slow?|Explain isolation levels',
    'Ask with SQL, speed up with indexes, stay correct with isolation.'),
  '26-spring-boot-3': O(
    'Spring Boot 3 combines auto-configuration and starters so a production service needs little setup. Key areas are the bean lifecycle and dependency injection, declarative transactions, Spring Data, Spring Security, Actuator and Micrometer for observability, virtual threads for concurrency, native images for fast start-up, and Spring AI for LLM features. Each has traps, mostly from proxies and hidden queries.',
    'Spring Boot is the default enterprise Java stack, so many AI integrations live inside it.',
    'How does auto-configuration work?|Why did a transaction not roll back?|MVC with virtual threads vs WebFlux',
    'Fast to start, but know the proxies.'),
  '27-nestjs': O(
    'NestJS gives Node a Spring-like structure: modules group features, dependency injection wires services, and decorators define controllers. Each request passes through a clear pipeline: middleware, guards for auth, interceptors for cross-cutting logic, pipes for validation, the handler, and exception filters. It suits larger TypeScript teams that need consistency.',
    'Structure becomes essential once several teams share a Node codebase.',
    'Explain the request pipeline|Guards vs interceptors vs pipes|NestJS vs Express',
    'Middleware, guards, interceptors, pipes, handler, filters.'),
  '28-fastapi': O(
    'FastAPI turns Python type hints into request validation, OpenAPI documentation and dependency injection. Async endpoints let one worker handle many concurrent LLM calls, streaming responses send tokens as they arrive, and Pydantic models act as contracts for inputs and outputs, including validating model-generated JSON.',
    'It is the most common framework for Python AI services.',
    'How does Depends work?|How do you stream LLM output?|What blocks the event loop in FastAPI?',
    'Types become validation, docs and injection.'),
  '29-rest-api-design': O(
    'Good REST APIs model resources as nouns, use HTTP methods for actions, return meaningful status codes, and publish an OpenAPI contract so teams can work independently. Production concerns include idempotency keys for safe retries, cursor pagination, versioning without breaking clients, consistent error bodies and rate limiting. GraphQL and gRPC are alternatives for flexible clients and internal calls.',
    'APIs are long-lived contracts; mistakes are expensive to undo.',
    'Design an API for this resource|How do you make POST idempotent?|How do you version an API?',
    'Nouns, verbs, codes, contracts.'),
  '30-cqrs-saga-and-transactional-outbox': O(
    'In microservices each service owns its data, so cross-service consistency needs patterns. CQRS separates the write model from read models built for queries. A saga runs a business transaction as local steps with compensating actions on failure, coordinated by an orchestrator or by events. The transactional outbox writes an event in the same database transaction as the change, so events are never lost.',
    'These patterns replace distributed transactions, which rarely work at scale.',
    'How do you keep data consistent across services?|Orchestration vs choreography|What problem does the outbox solve?',
    'Separate reads, compensate steps, never lose an event.'),
  '31-oauth-2-and-jwt': O(
    'OAuth 2 lets an application get a limited access token to call an API on a user’s or its own behalf. OpenID Connect adds an ID token that says who the user is. JWTs are signed, self-contained tokens APIs can verify locally by checking signature, issuer, audience, expiry and scopes. Flows include authorisation code with PKCE for users, client credentials for services, and token exchange for acting on behalf of users.',
    'Agents and APIs acting for users make identity a core architecture topic.',
    'Explain the authorisation code flow with PKCE|OAuth vs OIDC|How do you revoke a JWT?',
    'OAuth for access, OIDC for identity, JWT to carry it.'),
  '32-llm-application-architecture': O(
    'A production LLM application is a set of layers around the model: the client, an API gateway, an orchestration layer that runs the flow, a context layer that adds retrieved documents, memory and tool results, the model itself, safety checks on input and output, and an evaluation and observability loop. Each layer can be built or bought, and clear boundaries keep it replaceable.',
    'Interviewers want a full picture, not just “call the model”.',
    'Draw the layers of an LLM app|Where does caching go?|Build vs buy for each layer',
    'The model is one box; the system is everything around it.'),
  '33-langchain-langgraph-and-langsmith': O(
    'LangChain provides building blocks: model interfaces, prompts, retrievers, tools and many integrations. LangGraph runs those blocks as a stateful graph with loops, branches, checkpoints and interrupts for human approval, which suits production agents. LangSmith traces each run and manages datasets and evaluations so you can debug and measure.',
    'This is the most widely used open-source agent ecosystem, so expect detailed questions.',
    'LangChain vs LangGraph|How do you add human approval to an agent?|How do you debug an agent run?',
    'Blocks, graph, traces.'),
  '34-autogen-semantic-kernel-and-the-openai-agents-sdk': O(
    'Three agent SDKs with different focuses. AutoGen models multi-agent conversations. Semantic Kernel brings plugins, filters and enterprise patterns to .NET, Java and Python apps. The OpenAI Agents SDK offers a minimal set of agents, tools, handoffs, guardrails and tracing. Microsoft has merged AutoGen and Semantic Kernel into the Microsoft Agent Framework for new work.',
    'Clients on Microsoft or OpenAI stacks will expect you to know these trade-offs.',
    'Compare the three SDKs|When would you pick Semantic Kernel?|What is a handoff?',
    'Conversations, plugins, handoffs.'),
  '35-claude-code-and-ai-assisted-migration': O(
    'Claude Code is an agentic coding tool that reads a repository, edits files and runs commands. An architect sets it up with project rules (CLAUDE.md), skills, subagents, hooks and MCP tools, and uses permissions to limit what it may do. For large migrations, combine deterministic codemods with the agent, work in small batches with tests, and review every pull request.',
    'AI-assisted engineering is now an expected skill, and governance of it is an architect’s job.',
    'How would you run a large migration with AI?|How do you keep AI changes safe?|What goes in CLAUDE.md?',
    'Rules, small batches, tests, review.'),
  '36-embeddings-hybrid-search-and-vector-databases': O(
    'Embeddings turn text into vectors so similar meanings are close together. Approximate nearest-neighbour indexes such as HNSW find close vectors quickly. Hybrid search adds keyword matching for exact terms, and a reranker reorders the top results for precision. The vector store, from pgvector to OpenSearch or a dedicated database, is chosen by scale, filtering needs and operations.',
    'Retrieval quality is the biggest lever on RAG answer quality.',
    'pgvector or a dedicated vector DB?|Why hybrid search?|How do you measure retrieval?',
    'Vectors for meaning, keywords for exactness, rerank for the top.'),
  '37-evaluation-in-practice': O(
    'Evaluation is a continuous loop. Build a golden set of real questions, measure retrieval (recall, precision) and answers (faithfulness, relevance), gate every change in CI, sample production traffic for online quality, and turn each failure into a new test. LLM-as-judge scales scoring but must be calibrated against human labels.',
    'Evaluation is what turns “it seems fine” into evidence a client can trust.',
    'How do you build a golden set?|How reliable is LLM-as-judge?|Offline vs online evaluation',
    'Golden set, metrics, gate, sample, learn.'),
  '38-ml-foundations-and-fine-tuning-lora': O(
    'Classic ML covers supervised learning, features, overfitting, metrics such as precision and recall, and models like gradient boosting for tabular data. For LLMs, fine-tuning changes behaviour, format or narrow skills; LoRA and QLoRA train small adapters cheaply on a few thousand high-quality examples. Fine-tune only after prompting and RAG fall short, and evaluate on held-out data.',
    'You must be able to talk to data scientists and know when fine-tuning is worth it.',
    'When would you fine-tune instead of using RAG?|Explain LoRA|Precision vs recall',
    'Prompt first, RAG for facts, LoRA for behaviour.'),
  '39-agent-frameworks-the-landscape': O(
    'Every agent framework wraps the same loop: the model chooses an action, a tool runs, the result is observed, and the loop repeats. Frameworks differ in how much control flow you define, how they keep state, whether they support multiple agents, and how well they integrate with a cloud. LangGraph, CrewAI, LlamaIndex, PydanticAI, the OpenAI Agents SDK and the cloud SDKs each fit different needs.',
    'Choosing by problem rather than hype is the judgement interviewers look for.',
    'Compare three frameworks|Which would you choose for a regulated client?|What do all frameworks provide?',
    'Same loop, different control.'),
  '40-agent-frameworks-patterns': O(
    'Start with the simplest thing: one model call. If that isn’t enough, use a workflow where code decides the path: chaining, routing, parallel calls, or an evaluator loop. Move to agents, where the model decides the path, only when steps truly vary, and to multiple agents only when roles or permissions differ. Each step up trades predictability and cost for flexibility.',
    'Over-engineered agents are a common failure; restraint shows seniority.',
    'Workflow vs agent: when each?|Explain orchestrator-workers|When is multi-agent justified?',
    'Simplest pattern that works, then add autonomy.'),
  '41-agent-frameworks-cloud-platforms-and-others': O(
    'Each cloud offers a managed agent runtime and its own SDK. AWS has Bedrock Agents, AgentCore and Strands; Azure has AI Foundry Agent Service, Microsoft Agent Framework and Copilot Studio; Google has Vertex AI Agent Engine and ADK. Open-source frameworks can run on any of them, and open protocols (MCP for tools, A2A for agent-to-agent) help avoid lock-in.',
    'Clients ask whether to use their cloud’s platform or bring their own framework.',
    'Managed platform or self-hosted framework?|How do MCP and A2A differ?|How do you avoid lock-in?',
    'Each cloud has a runtime; protocols keep you portable.'),
  '42-agent-frameworks-production': O(
    'A demo agent becomes a production agent by adding limits on steps, time and cost; durable state so runs survive failures; narrow, idempotent tools; least-privilege identity that acts on behalf of the user; guardrails and human approval for risky actions; full tracing; scenario-based evaluation; and a staged rollout from shadow mode to assisted to autonomous for low-risk actions.',
    'This is where most agent projects fail, so interviewers probe it hard.',
    'What does it take to move an agent to production?|How do you limit an agent’s blast radius?|Which metrics decide go or no-go?',
    'Bound it, prove it, then trust it step by step.'),
};
