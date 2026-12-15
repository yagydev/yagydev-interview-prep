// The most-asked AI Architect interview topics, each explained at depth.
// Fields: why (why interviewers ask), say (1-minute answer), decide (decision framework: [if, then]),
// flow (Mermaid), table ({cols, rows}), numbers, pitfalls, follow ([q, a]), links.

const T = o => o;

export const HOT = [
  T({
    id: 'rag-vs-finetune', name: 'RAG vs fine-tuning', icon: '⚖️', tier: 'Top 3', color: '#ffd6e0',
    why: 'It tests whether you separate knowledge from behaviour and choose the cheapest method that meets the bar.',
    say: 'I separate knowledge from behaviour. Knowledge that is private, changing or must be cited goes into RAG, because updating an index is cheap and answers can show sources. Behaviour, meaning format, tone, domain style or a narrow skill, is what fine-tuning changes. I climb a ladder and only move up when evals show the step below has plateaued: prompting first, then RAG, then a LoRA fine-tune, and rarely full fine-tuning or preference training. They also combine well: a fine-tuned small model that follows our format, grounded by RAG for facts. The cost of fine-tuning is curated data, retraining for every change and model versioning, so I need a measured reason before doing it.',
    decide: [['Facts change weekly or are private', 'RAG'], ['Must cite the source', 'RAG'], ['Output format or tone keeps drifting', 'Prompt, then LoRA'], ['Prompts are huge and costly every call', 'Fine-tune to bake in instructions'], ['One narrow task at very high volume', 'Distil into a small model'], ['Model lacks domain reasoning entirely', 'Consider continued pre-training (rare)']],
    flow: `flowchart TB
  Q{"What is wrong<br/>with the answers?"} -->|"missing / stale facts"| RAG["RAG<br/>index + retrieval"]
  Q -->|"wrong format or tone"| P["Better prompt<br/>+ examples"]
  P --> E{"Evals pass?"}
  E -->|"no"| L["LoRA fine-tune"]
  Q -->|"too slow / costly"| D["Distil to small model"]
  E -->|"yes"| S["Ship"]
  L --> S
  RAG --> S
  D --> S`,
    table: { cols: ['Approach', 'Changes', 'Time to ship', 'Fresh data', 'Best for'], rows: [['Prompting', 'Instructions', 'Hours', 'No', 'Everything first'], ['RAG', 'Facts available', 'Days', 'Yes', 'Knowledge, citations'], ['LoRA', 'Behaviour (adapter)', '1–3 weeks', 'No', 'Format, style, narrow skill'], ['Full FT / DPO', 'All weights', 'Weeks+', 'No', 'Deep behaviour change']] },
    numbers: ['LoRA trains well under 1% of weights', 'A few thousand high-quality examples is usually enough for LoRA', 'Re-index takes minutes; re-training takes hours to days'],
    pitfalls: ['Fine-tuning to “teach facts”: they go stale and can’t be cited', 'Skipping evals, so you can’t prove fine-tuning helped', 'Training on noisy, unreviewed data'],
    follow: [['Can you use both?', 'Yes: fine-tune for format and domain style, RAG for facts. Common in production.'], ['How do you know fine-tuning worked?', 'Same golden set before and after, plus held-out data never used in training.'], ['What about long-context models instead of RAG?', 'Fine for small corpora, but cost, latency and “lost in the middle” make RAG better for large or permissioned data.']],
    links: [['/book/38-ml-foundations-and-fine-tuning-lora', 'Fine-tuning and LoRA'], ['/sprint/7', 'Sprint day 7']],
  }),
  T({
    id: 'hallucination', name: 'Hallucination', icon: '🤥', tier: 'Top 3', color: '#ffe7a3',
    why: 'Every client fears confidently wrong answers; they want to see layered, measurable controls.',
    say: 'Hallucination happens because a language model is trained to produce plausible text, not true text, so when a fact is missing, outdated or buried in noisy context it still answers fluently. I treat it as a system problem with layers. Ground answers in retrieved sources and require citations. Give the model explicit permission to say “I don’t know”, and add a no-answer path when retrieval confidence is low. Use low temperature and structured outputs for factual tasks. Verify high-risk answers with a faithfulness check or a second-pass judge, and keep humans in the loop for high-impact decisions. Finally, measure it: faithfulness on a golden set gates releases, and user feedback adds new test cases every week.',
    decide: [['Answer must be factual and cited', 'RAG + citations + faithfulness check'], ['Retrieval score below threshold', 'Say not found, offer a human'], ['Numbers, dates, IDs', 'Fetch with a tool, never generate'], ['High-impact decision', 'Human approval'], ['Creative task', 'Higher temperature is fine']],
    flow: `flowchart LR
  Q["Question"] --> R["Retrieve sources"]
  R --> C{"Confident<br/>retrieval?"}
  C -->|"no"| N["Say not found<br/>offer human"]
  C -->|"yes"| G["Generate with<br/>citations, temp low"]
  G --> V{"Faithful to<br/>sources?"}
  V -->|"no"| N
  V -->|"yes"| A["Answer"]
  A --> F["Feedback → golden set"]`,
    table: { cols: ['Control', 'Stops', 'Cost'], rows: [['Grounding + citations', 'Made-up facts', 'Retrieval latency'], ['Abstain threshold', 'Guessing when nothing found', 'More “I don’t know”'], ['Tools for exact data', 'Wrong numbers/IDs', 'Integration work'], ['Faithfulness judge', 'Unsupported claims', 'Extra model call'], ['Human review', 'High-impact errors', 'People time']] },
    numbers: ['Track faithfulness on a golden set (aim for 95%+ on policy answers)', 'Sample 1–5% of production answers for judging'],
    pitfalls: ['Believing a bigger model removes hallucination', 'No “I don’t know” path', 'Letting the model compute money or dates'],
    follow: [['Does RAG eliminate hallucination?', 'No; the model can still misread or over-generalise sources, so verify faithfulness.'], ['How do you detect it in production?', 'Faithfulness checks on sampled traffic, user feedback, and citation validation.']],
    links: [['/book/7-llm-evaluation-guardrails', 'Evaluation and guardrails'], ['/sprint/1', 'Sprint day 1']],
  }),
  T({
    id: 'rag-architecture', name: 'Production RAG architecture', icon: '📚', tier: 'Top 3', color: '#c9f2f2',
    why: 'The most common design question: it checks ingestion, retrieval quality, permissions, freshness and evaluation.',
    say: 'I split production RAG into three planes. The ingestion plane runs offline: connectors pull documents, a parser extracts text with OCR only where needed, chunks follow document structure, and each chunk gets metadata such as version, page and access groups before embedding into a hybrid index, with a registry for idempotency and delete-on-update. The query plane runs online: authenticate, rewrite the question, retrieve with keyword plus vector search filtered by permissions, rerank, assemble a grounded prompt and stream a cited answer, with a no-answer path. The governance plane wraps both: guardrails, tracing, cost tracking and a golden-set evaluation that gates every change. Separating them lets each scale and fail independently.',
    decide: [['Under a few thousand pages, standard docs', 'Managed RAG first'], ['Strict permissions or exact codes', 'Custom hybrid + ACL filters'], ['Answers cite wrong docs', 'Add reranking'], ['Multi-step questions across sources', 'Agentic RAG, only if evals demand']],
    flow: `flowchart LR
  subgraph ING["Ingestion"]
    S["Sources"] --> P["Parse/OCR"] --> CH["Chunk + metadata"] --> E["Embed"] --> IX[("Hybrid index")]
  end
  subgraph QRY["Query"]
    U["User"] --> RW["Rewrite"] --> RT["Hybrid + ACL"] --> RR["Rerank"] --> PR["Prompt"] --> A["Cited answer"]
  end
  IX --> RT
  GOV["Governance: guardrails, traces, evals, cost"] -.-> QRY`,
    table: { cols: ['Stage', 'Key decision', 'Metric'], rows: [['Parse', 'Which parser/OCR', 'Text accuracy on worst docs'], ['Chunk', 'Structure-aware size', 'Recall@k'], ['Retrieve', 'Hybrid, filters', 'Recall@k, MRR'], ['Rerank', 'Cross-encoder', 'Precision@5'], ['Generate', 'Prompt + citations', 'Faithfulness, relevance']] },
    numbers: ['Chunks of 300–600 tokens with 10–15% overlap as a start', 'Retrieve 30–50, rerank to top 3–5', 'p95 latency target: first token under ~2 s'],
    pitfalls: ['Stale versions still in the index', 'Permissions enforced only in the prompt', 'No evaluation set, so changes are guesses'],
    follow: [['How do you handle updates?', 'Content hash, delete old chunks by doc_id, nightly reconciliation, blue-green rebuilds.'], ['How do you evaluate it?', 'Golden set; recall@k for retrieval, faithfulness and relevance for answers; CI gate.']],
    links: [['/book/3-rag-reference-architecture-three-planes', 'Three planes'], ['/book/2-rag-ingestion-pipeline', 'Ingestion pipeline'], ['/sprint/5', 'Sprint day 5']],
  }),
  T({
    id: 'chunking', name: 'Chunking strategy', icon: '✂️', tier: 'Frequent', color: '#d6f5d6',
    why: 'Shows hands-on RAG experience; chunking often matters more than the model.',
    say: 'Chunking decides what the retriever can find and what the model can read, so I choose it per document type and prove it with recall on a golden set. The default I trust is structure-aware: split by headings and sections, then paragraphs, aiming for roughly 300 to 600 tokens with modest overlap, keeping tables whole and prefixing each chunk with its document and section title so it stands alone. FAQs get one chunk per question and answer. For long documents where answers need surrounding context, I use parent-child: match on small chunks, return the larger parent section. Semantic chunking helps long unstructured prose. Every chunk keeps metadata like page and version for citations and filtering.',
    decide: [['Manuals, policies with headings', 'Structure-aware'], ['FAQs', 'One Q&A per chunk'], ['Answers need wider context', 'Parent-child'], ['Long unstructured prose', 'Semantic chunking'], ['Tables', 'Keep whole, describe in text']],
    flow: `flowchart LR
  D["Document"] --> T{"Type?"}
  T -->|"structured"| S["Split by headings"]
  T -->|"FAQ"| F["1 Q&A per chunk"]
  T -->|"prose"| M["Semantic split"]
  S --> C["300–600 tokens<br/>+ overlap + title prefix"]
  F --> C
  M --> C
  C --> P["Parent-child links"]
  P --> X[("Index + metadata")]`,
    table: { cols: ['Method', 'Pros', 'Cons'], rows: [['Fixed size', 'Simple', 'Cuts mid-thought'], ['Structure-aware', 'Coherent, citable', 'Needs good parsing'], ['Semantic', 'Natural boundaries', 'Slower, costlier'], ['Parent-child', 'Precise match + context', 'More tokens per answer']] },
    numbers: ['Start at 300–600 tokens, 10–15% overlap', 'Measure recall@5 for each variant'],
    pitfalls: ['One chunk size for all document types', 'Splitting tables into rows of text', 'Chunks without titles that lose meaning alone'],
    follow: [['How do you pick chunk size?', 'Sweep sizes on the golden set and choose by recall and faithfulness, not intuition.'], ['Why prefix titles?', 'The chunk embeds with its context, so “Eligibility” under “Wheat subsidy” is findable.']],
    links: [['/book/2-rag-ingestion-pipeline', 'Ingestion pipeline'], ['/book/36-embeddings-hybrid-search-and-vector-databases', 'Embeddings and search']],
  }),
  T({
    id: 'vector-db', name: 'Choosing a vector database', icon: '🗄️', tier: 'Frequent', color: '#cfe8ff',
    why: 'Tests pragmatic platform choices rather than hype.',
    say: 'I choose the vector store by scale, filtering needs, hybrid search and operations, not popularity. If the client already runs PostgreSQL and the corpus is up to tens of millions of chunks, pgvector with an HNSW index is usually enough and gives transactions, joins and row-level security for permissions. When I need strong hybrid keyword plus vector search with rich filters at scale, OpenSearch or Elasticsearch, or Azure AI Search on Azure. For very large collections or heavy filtering, a dedicated engine like Qdrant, Weaviate or Milvus; for zero operations, a managed service like Pinecone. I decide with a benchmark on our own data: recall at ten and p95 latency at expected load, including filtered queries.',
    decide: [['Already on Postgres, < tens of millions', 'pgvector + HNSW'], ['Heavy hybrid + filters', 'OpenSearch / Azure AI Search'], ['Hundreds of millions+', 'Milvus / Qdrant / Weaviate'], ['No ops team', 'Pinecone or managed cloud']],
    flow: `flowchart TB
  A{"Already run Postgres?"} -->|"yes, < 50M vectors"| PG["pgvector"]
  A -->|"no"| B{"Need strong hybrid<br/>keyword + filters?"}
  B -->|"yes"| OS["OpenSearch /<br/>Azure AI Search"]
  B -->|"no"| C{"Ops capacity?"}
  C -->|"low"| PC["Managed: Pinecone"]
  C -->|"high, huge scale"| MV["Milvus / Qdrant"]`,
    table: { cols: ['Store', 'Strength', 'Watch out'], rows: [['pgvector', 'One DB, SQL, RLS', 'Scaling writes past one node'], ['OpenSearch', 'Hybrid, aggregations', 'Cluster tuning'], ['Pinecone', 'Zero ops', 'Lock-in, cost at scale'], ['Qdrant/Milvus', 'Scale, filtering', 'Another system to run']] },
    numbers: ['HNSW memory ≈ vectors × (dims × 4 bytes + graph links)', 'Benchmark recall@10 vs exact search; aim 0.95+'],
    pitfalls: ['Picking by hype', 'Ignoring filtered-query recall', 'No plan for re-embedding when the model changes'],
    follow: [['How do you enforce permissions?', 'Metadata filters or RLS; pre-filter so restricted chunks are never candidates.'], ['When would you shard?', 'When memory or write throughput exceeds one node; shard by tenant or ID.']],
    links: [['/book/36-embeddings-hybrid-search-and-vector-databases', 'Vector databases'], ['/sprint/4', 'Sprint day 4']],
  }),
  T({
    id: 'evaluation', name: 'Evaluating LLM apps', icon: '📏', tier: 'Top 3', color: '#e6dcff',
    why: '“How do you know it works?” separates demo builders from production architects.',
    say: 'Evaluation is a loop, not a launch step. I agree a quality bar with the business, then build a golden set of a few hundred real questions labelled with expected sources and key facts. I measure retrieval separately, with recall at k, because if retrieval misses nothing downstream can fix it; then answers, with faithfulness, relevance and correctness, using an LLM judge calibrated against human labels. Every prompt, model or chunking change runs the suite in CI and is blocked if it regresses. In production I add online signals: thumbs, escalations, task success and sampled judge scores, segmented by language and user type, and every failure becomes a new test case.',
    decide: [['Before first release', 'Golden set + quality bar'], ['Every change', 'CI eval gate'], ['Free-text answers', 'Calibrated LLM judge'], ['Real impact', 'Online metrics + A/B test']],
    flow: `flowchart LR
  G[("Golden set")] --> R["Run pipeline"]
  R --> M1["Retrieval: recall@k"]
  R --> M2["Answer: faithfulness,<br/>relevance"]
  M1 --> Gate{"Beats baseline?"}
  M2 --> Gate
  Gate -->|"yes"| P["Release"]
  Gate -->|"no"| X["Fix"]
  P --> O["Online feedback"]
  O -->|"new failures"| G`,
    table: { cols: ['Metric', 'Measures', 'How'], rows: [['Recall@k', 'Right chunk retrieved', 'Labelled relevant chunks'], ['Faithfulness', 'Supported by sources', 'LLM judge / NLI'], ['Answer relevance', 'Answers the question', 'LLM judge'], ['Task success', 'User goal met', 'Online signals']] },
    numbers: ['Golden set: 100–300 real questions to start', 'Judge–human agreement checked before trusting the judge'],
    pitfalls: ['Only end-to-end scores, so you can’t tell what broke', 'Uncalibrated judges', 'Stale golden sets'],
    follow: [['How big should the golden set be?', 'Enough to cover main intents and edge cases; grow it weekly from real failures.'], ['What tools?', 'RAGAS, Promptfoo, LangSmith, Langfuse; the discipline matters more than the tool.']],
    links: [['/book/37-evaluation-in-practice', 'Evaluation in practice'], ['/sprint/6', 'Sprint day 6']],
  }),
  T({
    id: 'agents-vs-workflows', name: 'Agents vs workflows', icon: '🤖', tier: 'Top 3', color: '#cfe8ff',
    why: 'Over-engineered agents are a common failure; interviewers look for restraint and control.',
    say: 'My rule is the simplest pattern that works. In a workflow, code decides the path: prompt chaining, routing, parallel calls or an evaluator loop. It is cheaper, faster, predictable and testable. In an agent, the model decides the next step in a loop of think, act with a tool, observe, until the goal is met. I use an agent only when the steps genuinely depend on the input and cannot be written down in advance, and even then I bound it: step, time and cost limits, narrow least-privilege tools, human approval for irreversible actions, full tracing and scenario-based evals. Multiple agents come last, only when roles or permissions clearly differ.',
    decide: [['Steps are known', 'Workflow'], ['Different request types', 'Routing workflow'], ['Steps vary with input', 'Single agent with limits'], ['Distinct roles or permissions', 'Multi-agent'], ['Irreversible actions', 'Human approval always']],
    flow: `flowchart TB
  Q{"Can you write<br/>the steps down?"} -->|"yes"| W["Workflow<br/>code decides"]
  Q -->|"no"| A["Single agent<br/>model decides"]
  A --> R{"Distinct roles or<br/>permissions?"}
  R -->|"yes"| MA["Multi-agent<br/>supervisor"]
  R -->|"no"| A2["Keep one agent"]
  A2 --> L["Limits + approvals<br/>+ tracing + evals"]
  MA --> L`,
    table: { cols: ['Pattern', 'Who decides', 'Predictability', 'Cost'], rows: [['Workflow', 'Code', 'High', 'Low'], ['Single agent', 'Model', 'Medium', 'Medium'], ['Multi-agent', 'Models', 'Lower', 'High']] },
    numbers: ['Typical agent limits: 10–20 steps, a time and token budget per task', 'Track intervention rate and task success'],
    pitfalls: ['Agent for a fixed process', 'Unbounded loops', 'Shared admin credentials for tools'],
    follow: [['How do you test an agent?', 'Scenario suites with expected outcomes, tool-call assertions, and trace review.'], ['How do you roll it out?', 'Shadow → assisted → autonomous for low-risk actions only.']],
    links: [['/book/40-agent-frameworks-patterns', 'Agent patterns'], ['/book/42-agent-frameworks-production', 'Production agents'], ['/sprint/8', 'Sprint day 8']],
  }),
  T({
    id: 'mcp', name: 'MCP and tool integration', icon: '🔌', tier: 'Trending', color: '#d6f5d6',
    why: 'MCP is the new standard for connecting AI to enterprise systems; architects must know its security model.',
    say: 'The Model Context Protocol is an open standard for connecting AI applications to tools and data. Each system is wrapped once as an MCP server exposing tools, resources and prompts, and any MCP host, like Claude, an IDE or our own agent, discovers and uses them. That turns M apps times N integrations into M plus N. For the enterprise I care about security: remote servers authenticate users with OAuth and act on their behalf with scoped, least-privilege tokens; tool outputs are treated as data, never instructions; destructive tools require confirmation; and a registry plus gateway controls which servers are approved and logs every call. I also keep the tool count per task small, because too many tools reduce accuracy.',
    decide: [['One app, few private tools', 'Plain function calling'], ['Same system used by many AI apps', 'MCP server'], ['Per-user permissions', 'Remote MCP + OAuth'], ['Many teams and servers', 'Registry + gateway']],
    flow: `flowchart LR
  H["AI host<br/>assistant, IDE, agent"] --> C["MCP client"]
  C --> G["Gateway<br/>policy + audit"]
  G --> S1["Server: tickets"]
  G --> S2["Server: documents"]
  G --> S3["Server: CRM"]
  U["User OAuth token"] -.-> G`,
    table: { cols: ['Option', 'Reuse', 'Security model', 'Use when'], rows: [['Function calling', 'Low', 'App-level', 'Small private tools'], ['MCP local', 'High', 'User’s machine', 'Dev tools'], ['MCP remote + OAuth', 'High', 'Per-user scopes', 'Enterprise systems']] },
    numbers: ['Keep tools per task small (roughly under 20)', 'Log 100% of tool calls'],
    pitfalls: ['Shared admin keys in servers', 'Following instructions found in tool output', 'Unreviewed community servers in production'],
    follow: [['MCP vs A2A?', 'MCP connects agents to tools and data; A2A connects agents to other agents.'], ['Who decides which tool runs?', 'The model proposes, the host enforces policy and asks the user for sensitive actions.']],
    links: [['/book/5-mcp-model-context-protocol', 'MCP'], ['/sprint/9', 'Sprint day 9']],
  }),
  T({
    id: 'guardrails', name: 'Guardrails and prompt injection', icon: '🛡️', tier: 'Top 3', color: '#ffd6e0',
    why: 'Security is a deal-breaker for enterprise clients, especially in banking and healthcare.',
    say: 'I assume the model can be tricked, so the system limits what a tricked model can do. Prompt injection comes directly from users or indirectly from content we retrieve or tools we call. Defences are layered. On input: authentication, rate limits, PII masking, jailbreak and topic checks. In retrieval: permission filters, so users only see what they are entitled to. In the prompt: external content inside delimiters, treated as data, and no secrets ever. On output: grounding, PII and policy checks with a safe fallback. On actions: least-privilege tools, allow-lists and human approval for anything irreversible. Around it: audit logs, alerts, a kill switch and a red-team suite that runs before every release.',
    decide: [['User-facing chat', 'Input + output checks'], ['Reads external content', 'Treat as data, injection tests'], ['Takes actions', 'Least privilege + approvals'], ['Regulated domain', 'Managed + domain guardrails + audit']],
    flow: `flowchart LR
  I["Input"] --> G1{"Input checks"}
  G1 --> R["Retrieval<br/>ACL filter"]
  R --> L["LLM<br/>data in delimiters"]
  L --> G2{"Output checks"}
  G2 --> A{"Action?"}
  A -->|"risky"| H["Human approval"]
  A -->|"safe"| O["Response"]
  G1 -->|"block"| F["Safe refusal"]
  G2 -->|"fail"| F`,
    table: { cols: ['Layer', 'Example controls', 'Tools'], rows: [['Input', 'PII mask, jailbreak detect', 'Bedrock Guardrails, Azure Content Safety'], ['Retrieval', 'ACL filters', 'Search filters, RLS'], ['Output', 'Grounding, PII, format', 'Validators, Llama Guard'], ['Action', 'Approvals, allow-lists', 'Workflow engine']] },
    numbers: ['Red-team suite runs on every release', 'Alert on spikes in refusals or blocked outputs'],
    pitfalls: ['Relying on the system prompt alone', 'Secrets in prompts', 'Agents with broad write access'],
    follow: [['What is indirect injection?', 'Hidden instructions inside documents, web pages or tool output that the model reads.'], ['Can you fully prevent it?', 'No; you reduce likelihood and limit impact through privileges and approvals.']],
    links: [['/book/7-llm-evaluation-guardrails', 'Guardrails'], ['/sprint/10', 'Sprint day 10']],
  }),
  T({
    id: 'cost', name: 'Cost optimisation', icon: '💸', tier: 'Frequent', color: '#ffe7a3',
    why: 'Cost decides whether a pilot becomes a product; clients ask “what will this cost at scale?”.',
    say: 'I start by measuring cost per request by feature: input tokens times price plus output tokens times price, plus retrieval and tools. Then I pull levers in order of impact. Shrink prompts and keep only reranked top chunks. Use prompt caching so long fixed prefixes are discounted. Route easy requests to a small model and escalate hard ones, ideally with a confidence check. Use batch APIs, roughly half price, for offline work. Add a semantic cache for frequent repeated questions. Cap and shorten outputs, because output tokens cost the most. Self-host only when volume is steady and high. Every lever is checked against the eval set so quality does not silently drop, and budgets and alerts keep spend visible.',
    decide: [['Long fixed system prompt', 'Prompt caching'], ['Mixed difficulty traffic', 'Routing / cascade'], ['Offline jobs', 'Batch API'], ['Repeated questions', 'Semantic cache'], ['Huge steady volume', 'Self-host open model']],
    flow: `flowchart LR
  R["Request"] --> SC{"Semantic cache?"}
  SC -->|"hit"| A["Answer"]
  SC -->|"miss"| RT{"Easy or hard?"}
  RT -->|"easy"| S["Small model"]
  RT -->|"hard"| L["Large model"]
  S --> A
  L --> A
  A --> M["Log tokens + cost<br/>per feature"]`,
    table: { cols: ['Lever', 'Typical saving', 'Risk'], rows: [['Prompt trimming', '10–40%', 'Losing needed context'], ['Prompt caching', 'Large on cached prefix', 'Only exact prefixes'], ['Routing', '50%+', 'Misroutes hurt quality'], ['Batch API', '~50% on async', 'Results arrive later'], ['Semantic cache', 'Depends on repeats', 'Stale/wrong matches']] },
    numbers: ['Cost/request = in × price_in + out × price_out', '100k requests/day × 2k in + 400 out tokens = 200M in + 40M out tokens/day'],
    pitfalls: ['Optimising without measuring', 'Saving money but losing quality unnoticed', 'Unbounded agent loops burning tokens'],
    follow: [['Biggest single lever?', 'Usually routing plus prompt size; measure to confirm.'], ['How do you stop runaway cost?', 'Per-user token limits, per-task budgets and spend alerts.']],
    links: [['/book/10-cost-latency-observability', 'Cost and latency'], ['/sprint/11', 'Sprint day 11']],
  }),
  T({
    id: 'latency', name: 'Latency and serving', icon: '⚡', tier: 'Frequent', color: '#ffe0c2',
    why: 'Chat UX lives or dies on speed; architects must know TTFT, decode and serving tricks.',
    say: 'I split latency into time to first token and time per output token, because they have different causes. Time to first token is queueing plus prefill of the prompt, so I shorten prompts, cache fixed prefixes, run retrieval and tools in parallel, and stream immediately. Time per token is decode, which is memory-bandwidth bound, so I choose a smaller or quantised model, use engines with continuous batching and paged KV cache like vLLM, and consider speculative decoding. End to end, I cut sequential steps, use async jobs for long tasks, and set p95 budgets per stage. I monitor p95 and p99, not averages, and load-test with realistic prompt lengths.',
    decide: [['Slow to start', 'Cache prefix, shorten prompt, parallel retrieval'], ['Slow to stream', 'Smaller/quantised model, batching'], ['Many tool calls', 'Parallelise, cache tool results'], ['Long jobs', 'Async with notification']],
    flow: `flowchart LR
  Q["Queue"] --> P["Prefill<br/>prompt"]
  P --> T1["First token<br/>TTFT"]
  T1 --> D["Decode loop<br/>TPOT"]
  D --> E["Done"]
  K[("KV cache")] --> D
  X["Levers: caching, batching,<br/>quantisation, speculative decoding"] -.-> P
  X -.-> D`,
    table: { cols: ['Metric', 'Driven by', 'Fix'], rows: [['TTFT', 'Queue + prefill', 'Prompt caching, shorter prompts'], ['TPOT', 'Model size, bandwidth', 'Quantise, smaller model, batching'], ['End-to-end', 'Sequential steps', 'Parallel tools, fewer hops']] },
    numbers: ['Chat target: first token under ~1–2 s at p95', 'Decode at batch 1 uses a tiny fraction of GPU compute'],
    pitfalls: ['Averages hiding p95 spikes', 'Sequential retrieval and tool calls', 'Load tests with tiny prompts'],
    follow: [['Why is decode memory-bound?', 'Each step reads all weights and KV cache for little arithmetic.'], ['What is speculative decoding?', 'A small model drafts tokens; the big model verifies several in one pass with the same output distribution.']],
    links: [['/book/10-cost-latency-observability', 'Cost and latency'], ['/sprint/2', 'Sprint day 2']],
  }),
  T({
    id: 'gateway', name: 'LLM gateway and model routing', icon: '🚦', tier: 'Trending', color: '#c9f2f2',
    why: 'Shows how you avoid lock-in and centralise policy, cost and reliability.',
    say: 'I put an AI gateway between applications and model providers. Applications call one API; the gateway handles authentication, per-team keys and quotas, token-based rate limits, routing to the right model by task, cost or load, retries and failover across providers or regions, caching, PII masking and logging of tokens and cost per team. That lets us switch models without code changes, enforce policy in one place and see spend clearly. Routing can be simple rules by task type or a classifier that sends easy requests to a small model and hard ones to a large one, checked against evals. The trade-offs are an extra hop and features that lag provider-native APIs.',
    decide: [['Several teams or models', 'Gateway'], ['Avoid provider lock-in', 'Gateway + portable prompts'], ['Mixed difficulty', 'Router to small/large'], ['Provider outages', 'Failover routes']],
    flow: `flowchart LR
  A1["App 1"] --> GW["AI gateway<br/>auth, quotas, PII, logs"]
  A2["App 2"] --> GW
  GW --> R{"Route"}
  R -->|"easy"| S["Small model"]
  R -->|"hard"| L["Frontier model"]
  R -->|"failover"| F["Other provider/region"]`,
    table: { cols: ['Option', 'Examples', 'Note'], rows: [['Open source', 'LiteLLM', 'Self-hosted, flexible'], ['Managed', 'Portkey, Kong AI, cloud gateways', 'Less to run'], ['Cloud-native', 'APIM, API Gateway + Lambda', 'Fits existing estate']] },
    numbers: ['Track cost per team per day', 'Failover tested quarterly'],
    pitfalls: ['Gateway becomes a single point of failure', 'Losing provider-specific features', 'No eval per route'],
    follow: [['How do you route?', 'Rules by task first; a classifier later, validated on the golden set.'], ['Where does caching live?', 'In the gateway for exact and semantic caches, keyed by tenant.']],
    links: [['/book/32-llm-application-architecture', 'LLM app architecture'], ['/book/9-genai-system-design-resilience', 'Resilience']],
  }),
  T({
    id: 'observability', name: 'Observability for LLM apps', icon: '🔭', tier: 'Frequent', color: '#e6dcff',
    why: 'You can’t fix, explain or improve what you can’t trace.',
    say: 'Every request becomes a trace with spans for retrieval, reranking, prompt assembly with the prompt version, each model call with model, tokens, cost and latency, each tool call and guardrail decisions, with PII redacted. I use OpenTelemetry so it is vendor-neutral, and LLM-focused tools such as LangSmith or Langfuse for debugging and datasets. Dashboards show p95 time to first token, error and refusal rates, cost per feature and tenant, feedback and sampled quality scores; alerts fire on spikes. I keep all error traces and sample successful ones. The real value is the loop: a bad answer can be explained step by step and turned into a test case.',
    decide: [['Debugging bad answers', 'Full traces with prompt version'], ['Cost control', 'Tokens + cost per feature'], ['Quality drift', 'Sampled judge scores + feedback'], ['Compliance', 'Redacted, retained audit logs']],
    flow: `flowchart LR
  REQ["Request"] --> SP["Spans: retrieve,<br/>rerank, LLM, tools"]
  SP --> RED["Redact PII"]
  RED --> ST[("Trace store")]
  ST --> DB["Dashboards<br/>p95, cost, errors"]
  ST --> AL["Alerts"]
  ST --> DS["Bad traces →<br/>golden set"]`,
    table: { cols: ['Signal', 'Why', 'Alert on'], rows: [['p95 TTFT', 'User-perceived speed', 'Above target'], ['Cost/request', 'Budget', 'Daily spike'], ['Refusal rate', 'Over-blocking or attacks', 'Sudden change'], ['Feedback', 'Quality', 'Thumbs-down rise']] },
    numbers: ['Keep 100% of error traces, sample successes', 'Dashboard by feature and tenant'],
    pitfalls: ['Logging raw PII', 'No prompt version in traces', 'Only infrastructure metrics'],
    follow: [['OpenTelemetry for LLMs?', 'GenAI semantic conventions give standard span attributes for model, tokens and cost.'], ['How do traces improve quality?', 'Bad traces become golden-set cases and drive fixes.']],
    links: [['/book/10-cost-latency-observability', 'Observability'], ['/sprint/12', 'Sprint day 12']],
  }),
  T({
    id: 'multitenancy', name: 'Multi-tenancy and data isolation', icon: '🏢', tier: 'Frequent', color: '#ffd6e0',
    why: 'SaaS and enterprise clients need proof that one customer can never see another’s data.',
    say: 'I design isolation at every layer, matching strength to risk. Identity carries the tenant and user in the token. Retrieval enforces tenant and permission filters, either a separate index or namespace per tenant for strong isolation, or shared indexes with mandatory tenant filters for cost efficiency. Caches are keyed by tenant so answers never leak across customers. Prompts never mix tenants, logs and traces are tagged and access-controlled, and encryption keys can be per tenant for regulated clients. Fine-tuned adapters, if any, are per tenant. Rate limits and budgets are per tenant to stop noisy neighbours. I test isolation explicitly with cross-tenant attack cases in the evaluation suite.',
    decide: [['Regulated, large tenants', 'Separate index/namespace + per-tenant keys'], ['Many small tenants', 'Shared index + mandatory filters'], ['Semantic cache', 'Key by tenant'], ['Noisy neighbours', 'Per-tenant quotas']],
    flow: `flowchart LR
  U["User token<br/>tenant + groups"] --> API["API"]
  API --> F["Tenant + ACL filter"]
  F --> I[("Index / namespace<br/>per tenant")]
  API --> C[("Cache keyed by tenant")]
  API --> L["LLM"]
  API --> T["Traces tagged by tenant"]`,
    table: { cols: ['Model', 'Isolation', 'Cost'], rows: [['Silo (index per tenant)', 'Strongest', 'Highest'], ['Pool (shared + filters)', 'Good if enforced', 'Lowest'], ['Bridge (mix by tier)', 'Tiered', 'Balanced']] },
    numbers: ['Cross-tenant test cases in every release', 'Per-tenant cost dashboards'],
    pitfalls: ['Shared semantic cache leaking answers', 'Filters applied in app code only, not in the index query', 'Tenant data in shared fine-tunes'],
    follow: [['Pool or silo?', 'By risk and size: silo for regulated big tenants, pool for many small ones.'], ['How do you prove isolation?', 'Automated cross-tenant tests, audits and access reviews.']],
    links: [['/book/31-oauth-2-and-jwt', 'OAuth and JWT'], ['/book/3-rag-reference-architecture-three-planes', 'RAG planes']],
  }),
  T({
    id: 'responsible-ai', name: 'Responsible AI and governance', icon: '🏛️', tier: 'Frequent', color: '#d6f5d6',
    why: 'Executives and regulators ask; architects must turn principles into controls.',
    say: 'I turn responsible AI into concrete controls. Each use case has a purpose, an owner and a risk rating, and governance is proportional to impact. Data is minimised, with consent and retention respected and PII kept out of logs. Quality and fairness are evaluated by segment so averages do not hide unfair outcomes. Users know they are talking to AI and can reach a human. High-impact decisions such as credit, hiring or health keep a human in the loop who can override. We document models, data and decisions, keep audit logs, monitor drift, and run an incident process with rollback. Regulations such as the EU AI Act and local data-protection laws shape the specifics.',
    decide: [['High-impact decisions', 'Human in the loop'], ['Personal data', 'Minimise, mask, retention rules'], ['Diverse users', 'Segmented evaluation'], ['Regulated market', 'Documentation + audit trail']],
    flow: `flowchart LR
  UC["Use case"] --> RK{"Risk rating"}
  RK -->|"low"| L["Light review"]
  RK -->|"high"| H["Full review:<br/>data, fairness, HITL"]
  L --> B["Build + evals"]
  H --> B
  B --> M["Monitor, audit,<br/>incidents, rollback"]`,
    table: { cols: ['Principle', 'Control'], rows: [['Transparency', 'AI disclosure, citations'], ['Fairness', 'Segmented evals'], ['Privacy', 'PII masking, retention'], ['Accountability', 'Owner, audit logs, HITL']] },
    numbers: ['Risk-rate every use case', 'Review high-risk systems on a schedule'],
    pitfalls: ['Principles without controls', 'Same heavy process for every use case', 'No incident plan'],
    follow: [['How do you handle bias?', 'Evaluate by segment, fix data and prompts, keep humans on high-impact decisions.'], ['EU AI Act impact?', 'High-risk uses need risk management, data governance, documentation, human oversight and monitoring.']],
    links: [['/book/7-llm-evaluation-guardrails', 'Guardrails'], ['/sprint/10', 'Sprint day 10']],
  }),
  T({
    id: 'model-choice', name: 'Choosing a model (API vs open)', icon: '🧩', tier: 'Frequent', color: '#cfe8ff',
    why: 'Tests whether you decide with evals, cost and constraints rather than brand.',
    say: 'I choose models with evidence. First I define the task and quality bar, then shortlist a few models that meet constraints: data residency, licence, context length, tool use, structured output, and availability in the client’s cloud. I run them on our own golden set and compare quality, p95 latency and cost per request. A frontier API usually sets the quality bar fastest with no operations. Open-weight models make sense for high steady volume, strict data control or fine-tuning, served with vLLM-style engines. Often the answer is a mix: a frontier model for hard reasoning and a small or fine-tuned model for high-volume routine work, behind a gateway so we can swap later.',
    decide: [['Fastest path to quality', 'Frontier API'], ['Data must stay in VPC', 'Open model self-hosted or private endpoint'], ['High steady volume, narrow task', 'Small/fine-tuned model'], ['Mixed workload', 'Route between both']],
    flow: `flowchart LR
  T["Task + quality bar"] --> C["Constraints:<br/>residency, licence, cloud"]
  C --> S["Shortlist 3 models"]
  S --> E["Eval on golden set:<br/>quality, p95, cost"]
  E --> D{"Winner?"}
  D --> R["Route: big for hard,<br/>small for routine"]`,
    table: { cols: ['Choice', 'Pros', 'Cons'], rows: [['Frontier API', 'Best quality, no ops', 'Per-token cost, vendor dependence'], ['Open model, self-host', 'Control, cost at scale', 'GPU ops, lower ceiling'], ['Small fine-tuned', 'Cheap, fast', 'Narrow scope']] },
    numbers: ['Compare cost per 1M tokens and p95 latency on your prompts', 'Pin model versions; re-run evals before upgrading'],
    pitfalls: ['Choosing by leaderboard', 'Ignoring regional availability and quotas', 'Unpinned “latest” models'],
    follow: [['When self-host?', 'High steady volume, strict data control or deep customisation, with an ops team.'], ['How do you handle model upgrades?', 'Pin versions, run the eval suite, canary the new version.']],
    links: [['/book/8-llm-fundamentals', 'LLM fundamentals'], ['/sprint/11', 'Sprint day 11']],
  }),
  T({
    id: 'memory', name: 'Memory and context for agents', icon: '🧠', tier: 'Trending', color: '#ffe7a3',
    why: 'Long-running assistants need memory; interviewers probe privacy and relevance.',
    say: 'I design memory in layers. Short-term memory is the current conversation, kept within a token budget by summarising older turns. Working memory is the agent’s scratchpad and task state, persisted with checkpoints so runs can resume. Long-term memory stores durable facts and preferences, extracted deliberately, stored as explicit records with timestamps and sources, retrieved by relevance, and editable or deletable by the user. Episodic memory keeps outcomes of past tasks to improve future ones. Privacy rules apply: consent, retention limits, tenant isolation and no sensitive data without need. I evaluate whether memory actually improves task success, because irrelevant or stale memories can make answers worse.',
    decide: [['Long chats', 'Summarise older turns'], ['Long-running tasks', 'Checkpointed state'], ['Personalisation', 'Explicit long-term facts with consent'], ['Learning from outcomes', 'Episodic memory']],
    flow: `flowchart LR
  M["New message"] --> S["Short-term:<br/>recent turns + summary"]
  M --> R["Retrieve relevant<br/>long-term facts"]
  S --> P["Prompt"]
  R --> P
  P --> L["LLM / agent"]
  L --> W["Update task state<br/>checkpoint"]
  L --> X["Extract durable facts<br/>with consent"]
  X --> LT[("Long-term store")]
  LT --> R`,
    table: { cols: ['Memory', 'Lives in', 'Risk'], rows: [['Short-term', 'Context window', 'Token cost'], ['Working state', 'Checkpointer DB', 'Stale state'], ['Long-term facts', 'DB / vector store', 'Privacy, wrong facts'], ['Episodic', 'Logs → summaries', 'Noise']] },
    numbers: ['Cap history tokens per request', 'Expire memories by policy'],
    pitfalls: ['Storing everything forever', 'Memories users can’t see or delete', 'Cross-tenant memory leaks'],
    follow: [['Vector store for memory?', 'Useful for recall by meaning, but keep facts as structured records too.'], ['How do you stop wrong memories?', 'Confidence thresholds, user confirmation, and easy edit/delete.']],
    links: [['/book/13-mcp-agents-glossary', 'Agents glossary'], ['/book/33-langchain-langgraph-and-langsmith', 'LangGraph']],
  }),
  T({
    id: 'hitl', name: 'Human-in-the-loop design', icon: '🙋', tier: 'Frequent', color: '#ffe0c2',
    why: 'Shows you balance automation with accountability, especially in regulated domains.',
    say: 'I decide where humans sit based on risk and confidence. Low-risk, high-confidence actions run automatically; uncertain or high-impact ones go to a person. Patterns include approval before irreversible actions, review queues for low-confidence outputs, and escalation when the system cannot answer. Technically, the workflow pauses with durable state, for example a LangGraph interrupt or a workflow engine task, shows the reviewer the evidence and the proposed action, and resumes on approval. Every decision is logged for audit and the reviewer’s corrections feed the evaluation set. I watch intervention rate and approval time, and expand autonomy step by step as quality is proven, moving from shadow to assisted to autonomous.',
    decide: [['Irreversible or money-moving', 'Always approve'], ['Low confidence', 'Review queue'], ['Can’t answer', 'Escalate to human'], ['Proven low-risk', 'Automate with sampling']],
    flow: `flowchart LR
  A["Agent proposes action"] --> R{"Risk / confidence"}
  R -->|"low risk, high conf"| AUTO["Execute + log"]
  R -->|"else"| Q["Review queue<br/>with evidence"]
  Q --> H{"Human decision"}
  H -->|"approve"| AUTO
  H -->|"edit / reject"| FB["Feedback → evals"]`,
    table: { cols: ['Stage', 'Agent role', 'Human role'], rows: [['Shadow', 'Suggests only', 'Does the work'], ['Assisted', 'Prepares, waits', 'Approves'], ['Autonomous', 'Acts on low-risk', 'Audits samples']] },
    numbers: ['Track intervention rate and approval time', 'Promote to autonomy only after stable metrics'],
    pitfalls: ['Approval fatigue from asking for everything', 'No evidence shown to reviewers', 'Losing state while waiting'],
    follow: [['How do you avoid approval fatigue?', 'Only gate risky actions, batch reviews, show evidence, auto-approve proven cases.'], ['How does the agent wait days?', 'Durable checkpoints; resume from saved state on approval.']],
    links: [['/book/42-agent-frameworks-production', 'Production agents'], ['/project/orchestration', 'Your orchestration']],
  }),
];
