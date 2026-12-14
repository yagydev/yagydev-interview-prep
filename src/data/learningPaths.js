export const LEARNING_PATHS = [
  {
    id: 'system-design',
    title: 'System design',
    intro: 'Build a design from requirements, workload and risks before choosing components.',
    canonical: { title: 'System design · interview framework', href: '/book/14-system-design' },
    deeper: [
      { title: 'Architecture patterns', href: '/patterns' },
      { title: 'Sharding and consistent hashing', href: '/patterns/8' },
    ],
    practice: [
      { title: 'System design Q&A', href: '/kit/47-system-design-product-companies' },
      { title: 'Design through the KisaanMela story', href: '/story/chapter-2-10-000-farmers' },
    ],
    pages: [
      '/book/14-system-design', '/kit/47-system-design-product-companies',
      '/story/chapter-2-10-000-farmers', '/patterns/1', '/patterns/2',
    ],
  },
  {
    id: 'rag',
    title: 'RAG architecture',
    intro: 'Follow source documents through ingestion, retrieval, answer generation and evaluation.',
    canonical: { title: 'RAG reference architecture · three planes', href: '/book/3-rag-reference-architecture-three-planes' },
    deeper: [
      { title: 'Ingestion pipeline', href: '/book/2-rag-ingestion-pipeline' },
      { title: 'Embeddings and hybrid search', href: '/book/36-embeddings-hybrid-search-and-vector-databases' },
    ],
    practice: [
      { title: 'RAG interview questions', href: '/kit/12-qb-rag' },
      { title: 'Build an HR policy assistant', href: '/kit/08-project-hr-policy-rag' },
    ],
    story: { title: 'See it in the KisaanMela story', href: '/story/chapter-6-kisaan-mitra-the-ai-helper' },
    pages: [
      '/book/2-rag-ingestion-pipeline', '/book/3-rag-reference-architecture-three-planes',
      '/book/36-embeddings-hybrid-search-and-vector-databases', '/kit/12-qb-rag',
      '/kit/08-project-hr-policy-rag', '/story/chapter-6-kisaan-mitra-the-ai-helper',
      '/patterns/43',
    ],
  },
  {
    id: 'agents',
    title: 'Agents and tool use',
    intro: 'Start with controlled workflows, then add agent autonomy only where it earns its cost.',
    canonical: { title: 'Agent frameworks · patterns', href: '/book/40-agent-frameworks-patterns' },
    deeper: [
      { title: 'Production agent architecture', href: '/book/42-agent-frameworks-production' },
      { title: 'MCP and tool integration', href: '/book/5-mcp-model-context-protocol' },
    ],
    practice: [
      { title: 'Agents and MCP Q&A', href: '/kit/13-qb-agents-and-mcp' },
      { title: 'Build a tool-using assistant', href: '/kit/09-project-personal-agent' },
    ],
    story: { title: 'See the agent workflow in the story', href: '/story/chapter-8-the-agent-that-acts' },
    pages: [
      '/book/5-mcp-model-context-protocol', '/book/40-agent-frameworks-patterns',
      '/book/42-agent-frameworks-production', '/kit/13-qb-agents-and-mcp',
      '/kit/09-project-personal-agent', '/story/chapter-8-the-agent-that-acts',
      '/patterns/46',
    ],
  },
  {
    id: 'evaluation-safety',
    title: 'AI evaluation and safety',
    intro: 'Define what good and safe behavior means, measure it, and gate changes before rollout.',
    canonical: { title: 'LLM evaluation and guardrails', href: '/book/7-llm-evaluation-guardrails' },
    deeper: [
      { title: 'Evaluation in practice', href: '/book/37-evaluation-in-practice' },
      { title: 'Guardrails and evaluation patterns', href: '/patterns/45' },
      { title: 'Evaluation loop pattern', href: '/patterns/47' },
    ],
    practice: [
      { title: 'GenAI system design Q&A', href: '/kit/14-qb-genai-system-design' },
      { title: 'Build and evaluate a RAG assistant', href: '/kit/08-project-hr-policy-rag' },
    ],
    story: { title: 'See the safety incident and response', href: '/story/chapter-7-making-it-trustworthy' },
    pages: [
      '/book/7-llm-evaluation-guardrails', '/book/37-evaluation-in-practice',
      '/kit/14-qb-genai-system-design', '/kit/08-project-hr-policy-rag',
      '/story/chapter-7-making-it-trustworthy', '/patterns/45', '/patterns/47',
    ],
  },
  {
    id: 'partitioning',
    title: 'Sharding and consistent hashing',
    intro: 'Understand how partition keys distribute data and how node changes affect key placement.',
    canonical: { title: 'Sharding (partitioning) · pattern 8', href: '/patterns/8' },
    deeper: [
      { title: 'System design chapter · scaling and partitioning', href: '/book/14-system-design' },
      { title: 'Load balancing · hashing strategies', href: '/patterns/1' },
    ],
    practice: [
      { title: 'System design Q&A', href: '/kit/47-system-design-product-companies' },
      { title: 'Review the sharding decision in context', href: '/story/chapter-5-going-national' },
    ],
    pages: [
      '/patterns/8', '/patterns/1', '/book/14-system-design',
      '/kit/47-system-design-product-companies', '/story/chapter-5-going-national',
    ],
  },
];

export const learningPathFor = href => LEARNING_PATHS.find(path => path.canonical.href === href)
  || LEARNING_PATHS.find(path => path.pages.includes(href));
