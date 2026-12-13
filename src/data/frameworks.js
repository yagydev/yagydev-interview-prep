// LLM frameworks panel. Written in our own words; facts checked against public docs
// and the DianApps "Top LLM frameworks" overview (Dec 2026).
export const FW_SOURCE = { title: 'DianApps · Top LLM frameworks', url: 'https://dianapps.com/blog/top-llm-frameworks/' };

export const FW_CATS = [
  ['orch', 'Orchestration', 'Glue models, prompts, retrievers and tools into a pipeline.'],
  ['agent', 'Agents', 'Let the model decide steps and call tools, with state and limits.'],
  ['rag', 'Data / RAG', 'Load, index and retrieve your own documents for grounded answers.'],
  ['opt', 'Prompt optimisation', 'Treat prompts as parameters and tune them against a metric.'],
  ['app', 'App layer', 'Stream model output into a UI with typed results.'],
];

export const FRAMEWORKS = [
  {
    id: 'langchain', name: 'LangChain', cats: ['orch'], lang: 'Python, JS/TS', lic: 'MIT', curve: 'Medium',
    one: 'The integration hub: one interface for hundreds of models, vector stores, loaders and tools.',
    best: 'Prototypes and apps that touch many providers and data sources.',
    how: ['Standard interfaces for chat models, prompts, retrievers, tools and output parsers', 'LCEL pipes components together: prompt | model | parser', 'Swap a provider by changing one line'],
    good: ['Largest integration catalogue', 'Huge community and examples', 'Pairs with LangGraph and LangSmith'],
    limits: ['Abstraction layers can hide what is really sent to the model', 'API has changed often across versions', 'Agent logic now belongs in LangGraph'],
    kisaan: 'Week one of Kisaan Mitra: Priya wires Bedrock, OpenSearch and a weather API together in a day to test the idea.',
    say: '“I use LangChain for integrations, not for control flow; the moment the flow has loops or approvals, I move it to LangGraph.”',
  },
  {
    id: 'langgraph', name: 'LangGraph', cats: ['agent'], lang: 'Python, JS/TS', lic: 'MIT', curve: 'Steep',
    one: 'Agents as an explicit state graph: nodes, edges, checkpoints, so runs can pause, resume and replay.',
    best: 'Long-running, stateful agents with human approval steps.',
    how: ['Typed state object passed between nodes', 'Conditional edges and loops for agent reasoning', 'Checkpointer persists state, enabling human-in-the-loop and time travel'],
    good: ['Fine-grained, debuggable control', 'Durable execution and interrupts', 'Used in production by large companies'],
    limits: ['More code than CrewAI for simple cases', 'You design the graph yourself'],
    kisaan: 'The subsidy-claim agent: gathers documents, drafts the form, then pauses until a field officer approves.',
    say: '“When an agent touches money or records, I want a graph I can checkpoint, inspect and resume, so LangGraph.”',
  },
  {
    id: 'llamaindex', name: 'LlamaIndex', cats: ['rag'], lang: 'Python, TS', lic: 'MIT', curve: 'Low–medium',
    one: 'The data framework for RAG: ingest, chunk, index and query your own documents.',
    best: 'Knowledge bases and document Q&A over private data.',
    how: ['LlamaHub: hundreds of loaders (PDF, SharePoint, Notion, SQL…)', 'Several index types: vector, keyword, tree, knowledge graph', 'Advanced retrieval: hybrid search, reranking, sub-question queries'],
    good: ['Fastest path to good RAG quality', 'Strong parsing (LlamaParse)', 'Good defaults for chunking and retrieval'],
    limits: ['Less suited to complex multi-agent orchestration', 'Smaller JS ecosystem'],
    kisaan: 'Indexing 40,000 pages of crop advisories and scheme PDFs so Mitra can cite the exact page.',
    say: '“For retrieval quality I reach for LlamaIndex; for orchestration around it, LangGraph.”',
  },
  {
    id: 'haystack', name: 'Haystack', cats: ['orch', 'rag'], lang: 'Python', lic: 'Apache 2.0', curve: 'Medium',
    one: 'deepset’s explicit, serialisable pipelines for search and RAG, built for enterprises.',
    best: 'Enterprise search and regulated industries that need auditable pipelines.',
    how: ['Pipelines are typed component graphs you can save as YAML', 'Integrations: Elasticsearch, OpenSearch, Weaviate, Qdrant and more', 'Evaluation and tracing built in'],
    good: ['Very explicit and reproducible', 'Production-minded design', 'Apache 2.0 licence'],
    limits: ['Python only', 'Smaller community', 'Fewer cutting-edge agent features'],
    kisaan: 'The bank partner wants a reviewable loan-policy search; the YAML pipeline goes straight into their audit file.',
    say: '“If the client’s auditors must read the pipeline, Haystack’s serialised pipelines are an advantage.”',
  },
  {
    id: 'crewai', name: 'CrewAI', cats: ['agent'], lang: 'Python', lic: 'MIT', curve: 'Low',
    one: 'Role-based multi-agent teams: give each agent a role, goal and tools, and let the crew collaborate.',
    best: 'Quick multi-agent prototypes and business-process automation.',
    how: ['Agents with role, goal, backstory and tools', 'Tasks assigned to agents, run sequentially or hierarchically', 'Flows add event-driven, deterministic control'],
    good: ['Very fast to start', 'Readable, business-friendly model', 'Independent of LangChain since 2024'],
    limits: ['Less fine-grained control than LangGraph', 'Emergent behaviour is harder to debug'],
    kisaan: 'A market-report crew: a Researcher pulls mandi prices, an Analyst spots trends, a Writer drafts the Hindi bulletin.',
    say: '“CrewAI gets a multi-agent demo running in an afternoon; for production control I compare it with LangGraph.”',
  },
  {
    id: 'msaf', name: 'Microsoft Agent Framework', cats: ['agent'], lang: 'Python, .NET', lic: 'MIT', curve: 'Medium',
    one: 'Microsoft’s merger of AutoGen and Semantic Kernel into one agent framework for Azure shops.',
    best: 'Enterprises on Azure, .NET and Microsoft 365.',
    how: ['Agents and multi-agent workflows from AutoGen', 'Plugins, filters and enterprise patterns from Semantic Kernel', 'Native Azure OpenAI, AI Foundry, Entra ID and compliance'],
    good: ['First-class .NET support', 'Enterprise identity and governance', 'Backed by Microsoft'],
    limits: ['Still consolidating; APIs moving', 'Docs spread across older AutoGen/SK repos'],
    kisaan: 'The state agriculture department runs on Azure and .NET, so their copy of Mitra’s agents uses this.',
    say: '“In a Microsoft estate I choose Microsoft Agent Framework: identity, compliance and .NET come built in.”',
  },
  {
    id: 'dspy', name: 'DSPy', cats: ['opt'], lang: 'Python', lic: 'MIT', curve: 'Steep',
    one: 'Stanford’s “programming, not prompting”: declare inputs and outputs, and let an optimiser write the prompt.',
    best: 'Classification, extraction and QA with a measurable metric; moving between models.',
    how: ['Signatures declare the task, e.g. question → answer', 'Modules (Predict, ChainOfThought, ReAct) compose a program', 'Optimisers tune prompts and few-shot examples against your metric'],
    good: ['Removes prompt guesswork', 'Re-optimise when you switch models', 'Measurable improvements'],
    limits: ['Conceptually different; learning curve', 'Needs labelled examples and a metric', 'Not an app-building framework'],
    kisaan: 'Moving the pest-classifier from a large model to Mitra-8B, DSPy re-optimises the prompt and recovers accuracy.',
    say: '“When a prompt has a metric, I stop hand-tuning and let DSPy optimise it, which also makes model swaps cheap.”',
  },
  {
    id: 'pydanticai', name: 'PydanticAI', cats: ['agent'], lang: 'Python', lic: 'MIT', curve: 'Low',
    one: 'Type-safe agents from the Pydantic team: typed inputs, validated outputs, dependency injection.',
    best: 'Small, testable agents inside production Python microservices.',
    how: ['Output schema validated by Pydantic, with automatic retries', 'Dependency injection makes tools easy to test', 'Streaming and Logfire / OpenTelemetry tracing'],
    good: ['Feels like normal, typed Python', 'Easy unit testing', 'Model-agnostic'],
    limits: ['Younger ecosystem', 'Fewer prebuilt integrations', 'Python only'],
    kisaan: 'The loan-eligibility service must return a strict JSON decision; PydanticAI guarantees the schema.',
    say: '“For one well-defined agent in a service, PydanticAI gives me types and tests instead of a heavy framework.”',
  },
  {
    id: 'openai-agents', name: 'OpenAI Agents SDK', cats: ['agent'], lang: 'Python, TS', lic: 'MIT', curve: 'Low',
    one: 'A light SDK for agents with handoffs, guardrails and tracing, built around OpenAI’s Responses API.',
    best: 'OpenAI-centred stacks and fast agent MVPs.',
    how: ['Agents with instructions and tools', 'Handoffs pass control between specialist agents', 'Guardrails and built-in tracing; hosted tools like web and file search'],
    good: ['Minimal concepts, quick to ship', 'Tracing out of the box', 'Tight fit with OpenAI hosted tools'],
    limits: ['Practical lock-in to OpenAI', 'Thinner RAG story'],
    kisaan: 'A hackathon helpline bot: a triage agent hands off to a crop agent or a payments agent.',
    say: '“If the client is all-in on OpenAI, the Agents SDK is the shortest path; I note the lock-in in the decision record.”',
  },
  {
    id: 'vercel-ai', name: 'Vercel AI SDK', cats: ['app'], lang: 'TS/JS', lic: 'Apache 2.0', curve: 'Low',
    one: 'The UI layer: one provider interface and React/Next.js hooks for streaming chat and typed output.',
    best: 'Streaming chat UIs in React, Next.js, Svelte or Expo.',
    how: ['Unified API across OpenAI, Anthropic, Bedrock, Google and more', 'useChat / useCompletion hooks stream tokens into the UI', 'Zod schemas for structured output; edge runtime support'],
    good: ['Best developer experience for chat UIs', 'Provider-agnostic', 'Works at the edge'],
    limits: ['Not an orchestration or RAG framework', 'JS/TS only'],
    kisaan: 'The Kisaan Mitra web app streams answers word by word on slow networks.',
    say: '“Vercel AI SDK is my front-end layer; the orchestration lives in a Python service behind it.”',
  },
];

export const FW_MATRIX = [
  ['Prototype touching many tools and providers', 'LangChain', 'LlamaIndex'],
  ['RAG over private documents', 'LlamaIndex', 'Haystack'],
  ['Regulated enterprise search with audit', 'Haystack', 'LlamaIndex'],
  ['Stateful agent with human approval', 'LangGraph', 'Microsoft Agent Framework'],
  ['Quick multi-agent business workflow', 'CrewAI', 'LangGraph'],
  ['Azure / .NET / Microsoft 365 estate', 'Microsoft Agent Framework', 'LangGraph'],
  ['Strict typed output inside a microservice', 'PydanticAI', 'OpenAI Agents SDK'],
  ['OpenAI-only MVP agent', 'OpenAI Agents SDK', 'PydanticAI'],
  ['Prompt with a measurable metric, or switching models', 'DSPy', 'Your own eval loop'],
  ['Streaming chat UI in Next.js', 'Vercel AI SDK', 'LangChain.js'],
];

export const FW_VS = [
  {
    title: 'LangChain vs LlamaIndex vs Haystack',
    cols: ['LangChain', 'LlamaIndex', 'Haystack'],
    rows: [
      ['Centre of gravity', 'Integrations and composition', 'Data ingestion and retrieval', 'Explicit production pipelines'],
      ['RAG quality out of the box', 'Good, you assemble it', 'Best defaults', 'Good, very configurable'],
      ['Languages', 'Python, JS/TS', 'Python, TS', 'Python'],
      ['Pick when', 'Many providers and tools', 'Documents are the product', 'Auditors read the pipeline'],
    ],
  },
  {
    title: 'LangGraph vs CrewAI vs Microsoft Agent Framework',
    cols: ['LangGraph', 'CrewAI', 'MS Agent Framework'],
    rows: [
      ['Mental model', 'State graph you design', 'Team of role-playing agents', 'Agents + workflows, enterprise plugins'],
      ['Control and debugging', 'Highest', 'Lower (emergent)', 'High'],
      ['Durable / human-in-the-loop', 'Built in (checkpoints)', 'Via Flows', 'Supported'],
      ['Pick when', 'Production agents with approvals', 'Fast multi-agent prototype', 'Azure and .NET shop'],
    ],
  },
];

export const FW_PROD = [
  ['Observability', 'Trace every model and tool call (LangSmith, Langfuse, Logfire, OpenTelemetry) before going live.'],
  ['Cost', 'Frameworks can add hidden calls (retries, reflection); log tokens per request and set budgets.'],
  ['Lock-in', 'Keep prompts, tools and evals in your own code so the framework can be swapped.'],
  ['Security', 'Least-privilege tools, input/output guardrails, prompt-injection tests, and secrets outside prompts.'],
  ['Versions', 'Pin versions; these libraries change fast. Upgrade behind your eval suite.'],
];
