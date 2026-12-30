// Competency registry: what you should be able to do in a topic, in study order, with links to content the app already has.
// Data only, no imports. competencyResolve.js turns each reference into a title and a link; tests check that every one exists.
// Ids are also page anchors. Interview references are positional (module, section, row), so `pin` is text the question must contain.
// `role` is only for lesson ids that mean different lessons in the two home courses (p1 to p8).
const lesson = (id, role) => (role ? { type: 'lesson', id, role } : { type: 'lesson', id });
const mod = (id) => ({ type: 'module', id });
const lab = (href, label) => ({ type: 'lab', href, label });
const read = (href, label) => ({ type: 'read', href, label });
const interview = (module, s, j, pin) => ({ type: 'interview', module, s, j, pin });

export const DOMAINS = [{
  id: 'rag',
  title: 'Enterprise RAG',
  path: '/paths/rag',
  more: [
    { href: '/problem/federated-rag#fr-50', label: 'Federated RAG interview set: 20 questions with answers' },
    { href: '/problem/knowledge-ingestion#ing-52', label: 'Knowledge ingestion interview set: 20 questions with answers' },
    { href: '/lab/rag', label: 'Enterprise RAG lab' },
  ],
  week: 4,
  description: 'Eleven Enterprise RAG skills in study order, each with what to be able to do and links to the lessons, labs, design pages and interview questions for it.',
  competencies: [
    {
      id: 'rag-fit', title: 'Decide when to use RAG and when something simpler fits', before: [],
      outcomes: [
        'Choose between a prompt, RAG, fine-tuning, a direct database or API query and agentic retrieval for a given use case, and say why you rejected the others.',
        'Name the measurement that would change your choice, for example a simpler baseline doing as well as RAG on your test questions.',
      ],
      resources: [
        lesson('s7'), mod('AM04.09'), mod('AM04.14'),
        lab('/lab/rag#agentic', 'RAG compared with fine-tuning, MCP and agentic RAG'),
        interview('m07', 0, 3, 'prefer RAG'), interview('m06', 2, 3, 'RAG vs fine-tuning vs prompting'),
      ],
      gap: 'No single page here explains when not to use RAG. The points are spread across these links.',
    },
    {
      id: 'rag-architecture', title: 'Draw the RAG architecture and choose central or federated', before: ['rag-fit'],
      outcomes: [
        'Draw the ingestion, query and evaluation paths separately, and say what each one reads and writes.',
        'Decide between one central RAG service and federated knowledge bases, and say who owns the data, the access rules and the on-call duty.',
      ],
      resources: [
        lesson('b3'), mod('AM02.07'),
        read('/problem/federated-rag#fr-4', 'A federated RAG high-level design'),
        read('/problem/federated-rag#fr-2', 'Central, decentralised and federated RAG compared'),
        interview('m01', 0, 0, 'RAG pipeline end to end'), interview('m07', 1, 2, 'RAG workflow'),
      ],
      gap: 'No lab section covers choosing between central and federated RAG. Practise it with question 2 of the federated RAG interview set, linked at the end of this page.',
    },
    {
      id: 'rag-ingestion', title: 'Design an ingestion pipeline that is safe to re-run', before: ['rag-architecture'],
      outcomes: [
        'Draw the steps from a source change to a searchable chunk, covering at least two source types and two file formats.',
        'Explain what happens when the same event arrives twice or a step fails halfway, and which key stops a duplicate.',
        'Define checks that catch badly read text, tables and scans before they reach the index.',
      ],
      resources: [
        lesson('b2'), mod('AM04.02'), mod('AM04.13'),
        read('/problem/knowledge-ingestion#ing-15', 'Ingesting the same document twice without duplicates'),
        lab('/lab/rag#ingest', 'Ingestion from several sources'),
        interview('m11', 0, 11, 'Table parsing and ingestion'),
      ],
      gap: 'The main question bank has nothing on scanned pages (OCR) or safe re-runs. Questions 7 and 12 of the ingestion interview set, linked at the end of this page, cover both.',
    },
    {
      id: 'rag-chunking', title: 'Choose and test a chunking strategy', before: ['rag-ingestion'],
      outcomes: [
        'Explain what you gain and lose as chunk size and overlap go up or down.',
        'Compare two chunking strategies on the same real questions, and decide which to keep from the retrieval results.',
      ],
      resources: [
        mod('AM04.05'),
        read('/book/11-rag-glossary#building-blocks-and-chunking', 'Chunking vocabulary'),
        read('/problem/knowledge-ingestion#ing-23', 'Picking a chunking strategy by document type'),
        lab('/lab/rag#chunk', 'Chunking that keeps the meaning'),
        interview('m01', 0, 1, 'chunk size'), interview('m07', 3, 5, 'poor chunking'),
      ],
    },
    {
      id: 'rag-embeddings', title: 'Choose an embedding model and index, and plan a model change', before: ['rag-chunking'],
      outcomes: [
        'Choose an embedding model and a vector index type, and justify both with recall, speed, memory, language and cost.',
        'Draw a plan to change the embedding model without ever comparing old and new vectors, including how to roll back.',
      ],
      resources: [
        lesson('s4'), mod('AM03.02'),
        read('/problem/federated-rag#fr-18', 'Upgrading an embedding model and its index'),
        read('/problem/federated-rag#fr-20', 'HNSW, IVFFlat and exact search'),
        lab('/lab/rag#embed', 'Embeddings and vector databases'),
        interview('m07', 4, 1, 'embedding model'),
      ],
    },
    {
      id: 'rag-retrieval', title: 'Design hybrid retrieval with rank fusion and reranking', before: ['rag-embeddings'],
      outcomes: [
        'Explain when keyword search beats vector search and when it loses, with one example question for each.',
        'Calculate a reciprocal rank fusion score for a document from its position in two result lists.',
        'Decide whether to add a reranker, stating the extra time and cost and the quality gain you would require.',
      ],
      resources: [
        lesson('b36'), mod('AM04.06'), mod('AM04.07'),
        read('/problem/federated-rag#fr-22', 'Reciprocal rank fusion, with a small calculation'),
        lab('/lab/rag#hybrid', 'Hybrid search, rank fusion and reranking'),
        interview('m01', 0, 2, 'hybrid retrieval'),
      ],
      gap: 'The main question bank has nothing on rank fusion. Practise question 7 of the federated RAG interview set, linked at the end of this page.',
    },
    {
      id: 'rag-access', title: 'Enforce document-level access from source to answer', before: ['rag-retrieval'],
      outcomes: [
        'Draw where permissions are captured at the source, applied as a filter during retrieval and checked again before the answer.',
        'Explain what happens to cached results and answers when a user loses access to a document.',
      ],
      resources: [
        lesson('w7'), mod('AM04.08'),
        read('/problem/federated-rag#fr-25', 'Document-level authorisation design'),
        read('/problem/guides/data-architecture#permissions-travel-with-the-data', 'Why permissions must travel with the data'),
        lab('/lab/rag#runtime', 'One request, three users, different results'),
        interview('m05', 0, 2, 'document-level'),
      ],
    },
    {
      id: 'rag-grounding', title: 'Produce grounded, cited answers and abstain when evidence is missing', before: ['rag-retrieval', 'rag-access'],
      outcomes: [
        'Calculate a context token budget that leaves room for instructions, evidence and the answer.',
        'Explain how you check that each claim in an answer is supported by the passage it cites.',
        'Define the rule that makes the system say it does not know.',
      ],
      resources: [
        lesson('w8'), mod('AM09.04'),
        read('/problem/federated-rag#fr-24', 'Fitting evidence into a token budget'),
        read('/kit/28-rag-build-concepts#the-grounded-prompt', 'The grounded prompt'),
        lab('/lab/hallucination#ground', 'Grounding and the evidence quality gate'),
        interview('m06', 2, 2, 'model hallucinates'),
      ],
      gap: 'No interview question here asks directly about citations. Practise explaining aloud how you would check one.',
    },
    {
      id: 'rag-freshness', title: 'Keep the index correct as documents and permissions change', before: ['rag-ingestion', 'rag-access'],
      outcomes: [
        'Draw how a new document version becomes searchable all at once, never half written.',
        'List every place a deleted or revoked document must disappear from, and say how you would prove it has gone.',
      ],
      resources: [
        lesson('p5', 'architect'), mod('AM04.04'),
        read('/problem/knowledge-ingestion#ing-28', 'Publishing a document version all at once'),
        read('/problem/knowledge-ingestion#ing-29', 'Deleting a document everywhere'),
        lab('/lab/rag#drive', 'Sync from a shared drive, and revoked access'),
        interview('m08', 0, 5, 'stale documents'),
      ],
      gap: 'There is no decision guide on how fresh an index needs to be.',
    },
    {
      id: 'rag-evaluation', title: 'Measure retrieval and answers separately, and gate releases', before: ['rag-retrieval', 'rag-grounding'],
      outcomes: [
        'Build a small golden set of questions with expected sources and answers, including some that should be refused.',
        'Choose separate measures for retrieval and for the written answer, and say which failure each one catches.',
        'Decide the thresholds that block a release.',
      ],
      resources: [
        lesson('b37'), mod('AM04.10'),
        read('/problem/guides/evaluation-end-to-end#building-a-golden-set', 'Building a golden set'),
        read('/problem/guides/evaluation-end-to-end#the-release-gate', 'The release gate'),
        lab('/lab/rag#eval', 'Precision, recall and RAG evaluation'),
        interview('m01', 0, 3, 'evaluate a RAG system'),
      ],
    },
    {
      id: 'rag-operations', title: 'Size the system and degrade safely when a part fails', before: ['rag-architecture', 'rag-evaluation'],
      outcomes: [
        'Calculate peak requests per second and tokens per minute from user numbers, and state your assumptions.',
        'Decide what may degrade when the search index or the model fails, and what must stop, such as answering without a permission check.',
      ],
      resources: [
        mod('AM07.08'), mod('AM08.02'),
        read('/problem/federated-rag#fr-40', 'Capacity planning for retrieval'),
        lab('/lab/rag#scale', 'Scale, latency and cost calculators'),
        interview('m05', 0, 3, '20,000 users'), interview('m05', 0, 7, 'vector database failure'),
      ],
      gap: 'No lesson covers sizing or failure handling for RAG in particular. Start with the lab.',
    },
  ],
}];
