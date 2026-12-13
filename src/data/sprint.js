// 15-day AI Architect sprint. Each day: theme, why it matters, 3 architect-level answers,
// a flowchart (Mermaid), a 4-question check, a hands-on mission, and links into the site.
// Answer shape: say (30-second answer), how (mechanics), trade (trade-offs), ex (real example).

const Q = (q, say, how, trade, ex) => ({ q, say, how: how.split('|'), trade: trade.split('|'), ex });
const M = (q, opts, a, why) => ({ q, opts, a, why });

export const SPRINT = [
  {
    n: 1, theme: 'LLM fundamentals', emoji: '🧠', color: '#ffd6e0',
    goal: 'Explain what an LLM is, how it generates text, and why it can be confidently wrong.',
    lens: 'An LLM is a component, not a system. Know its mechanics so you can predict cost, latency and failure.',
    qs: [
      Q('What is an LLM?',
        'An LLM is a Transformer neural network trained on huge amounts of text to predict the next token. It reads tokens, uses attention to relate them, scores every possible next token, picks one and repeats. Pre-training gives knowledge; instruction tuning and human feedback make it a helpful assistant. Because it predicts likely text rather than looking up facts, I treat it as one component and ground it with RAG, tools, evals and guardrails.',
        'Text → tokens (about 4 characters each in English)|Tokens → vectors (embeddings) + position|Many Transformer layers: attention + feed-forward|Output: a probability for every token in the vocabulary|Sample one token, append, repeat until stop',
        'Bigger models: better reasoning, higher cost and latency|Long context: more information, slower and pricier, middle gets missed|Low temperature: consistent; high: creative but less reliable',
        'In a procurement assistant the LLM only rewrites the request and judges candidate categories; code owns the policy, because the model can be fluent and still wrong.'),
      Q('Why do LLMs hallucinate, and how do you reduce it?',
        'The model is trained to produce plausible text, not true text, so when knowledge is missing it still produces a fluent guess. I reduce it by grounding answers in retrieved sources, asking for citations, allowing “I don’t know”, lowering temperature for factual tasks, and measuring faithfulness with evals before and after release.',
        'Gaps or outdated facts in training data|No access to private or recent information|Decoding picks likely tokens even when unsure|Long or noisy context buries the relevant fact',
        'Strict grounding can make answers refuse more often|Verification steps add latency and cost|Human review is the safest but least scalable',
        'An HR assistant must cite the policy page for every answer; if retrieval finds nothing above a threshold, it says so and offers a human contact.'),
      Q('Tokens, context window and temperature: why do they matter to an architect?',
        'Tokens are what you pay for and what limits the input; the context window is the model’s working memory; temperature controls randomness. Together they decide cost, latency, quality and consistency, so I budget tokens per request, keep prompts tight, and set temperature per task.',
        'Cost = input tokens × price + output tokens × price|Output tokens are slower and dearer than input|Context window caps prompt + retrieved text + answer|Temperature 0 for extraction; 0.3–0.7 for summaries; higher for ideas',
        'More context helps recall but raises cost and “lost in the middle”|Hindi and code use more tokens per word than English',
        'Moving a long fixed system prompt into a cached prefix cut cost per Hindi answer close to English.'),
    ],
    flow: `flowchart LR
  A["User text"] --> B["Tokenizer"]
  B --> C["Embeddings + position"]
  C --> D["Transformer layers<br/>attention + feed-forward"]
  D --> E["Scores for every<br/>next token"]
  E --> F{"Sample<br/>temperature, top-p"}
  F --> G["Append token"]
  G -->|"not done"| D
  G -->|"stop"| H["Answer"]
  H --> I["Ground, check, cite<br/>RAG + guardrails"]`,
    quiz: [
      M('What does an LLM fundamentally do?', ['Looks up facts in a database', 'Predicts the next token', 'Runs rules written by experts', 'Searches the web'], 1, 'Everything else (chat, code, summaries) is built on next-token prediction.'),
      M('Which costs more per token in most APIs?', ['Input tokens', 'Output tokens', 'They are always equal', 'Cached input tokens'], 1, 'Output tokens are generated one by one, so they are slower and priced higher.'),
      M('Best temperature for extracting invoice fields?', ['0', '0.7', '1.0', '1.5'], 0, 'Extraction needs the same answer every time.'),
      M('Main reason LLMs hallucinate?', ['Bugs in the GPU', 'They optimise for plausible text, not truth', 'Too much RAM', 'Low temperature'], 1, 'Fluency is the training goal; truth needs grounding and checks.'),
    ],
    mission: 'Explain “What is an LLM?” out loud in 60 seconds using the 5-part pattern: definition → how it works → training → limits → how you use it safely.',
    links: [['/book/8-llm-fundamentals', 'Book: LLM fundamentals'], ['/kit/ai-in-18-pictures', 'AI in 18 pictures'], ['/kit/19-llm-quick-notes', 'LLM quick notes']],
  },
  {
    n: 2, theme: 'Transformers and inference', emoji: '⚙️', color: '#cfe8ff',
    goal: 'Explain attention, the KV cache, and why prefill and decode behave differently.',
    lens: 'Inference is where your money and latency go. Understand the mechanics to choose models, GPUs and serving tricks.',
    qs: [
      Q('How does self-attention work?',
        'Each token creates a query, a key and a value. The query is compared with every earlier key to get relevance scores, softmax turns them into weights, and the token takes a weighted mix of the values. That lets “it” pull meaning from “the cat” many words back, all in parallel, which is why Transformers replaced RNNs.',
        'Q, K, V = learned projections of each token|Scores = Q·Kᵀ / √d, softmax → weights|Output = weights × V|Many heads look for different relationships|Causal mask: a token only sees the past',
        'Cost grows with sequence length squared|Long context needs tricks: FlashAttention, sliding windows, GQA',
        '“The farmer sold wheat because it was ripe”: attention links “it” to “wheat”.'),
      Q('What is the KV cache and why does it matter?',
        'During generation, the keys and values of earlier tokens never change, so we store them instead of recomputing them for every new token. It makes decoding fast but uses GPU memory that grows with context length and number of users, so KV memory often decides how many users fit on a GPU.',
        'Memory ≈ 2 × layers × KV heads × head size × tokens × bytes|GQA shares K/V across heads to shrink it|Paged KV (vLLM) avoids fragmentation|Prompt caching reuses KV of shared prefixes',
        'More context per user = fewer users per GPU|Quantised KV (FP8) saves memory with small quality risk',
        'Llama 3 70B uses about 320 KB of KV per token in FP16; 50 users at 4k tokens need roughly 64 GB.'),
      Q('Prefill vs decode: why does it matter?',
        'Prefill processes the whole prompt in parallel and is compute-bound; decode produces one token at a time and is memory-bandwidth-bound. Prefill drives time to first token, decode drives tokens per second, so I optimise them differently: caching and shorter prompts for prefill, batching, quantisation and speculative decoding for decode.',
        'TTFT = queue + prefill|TPOT = time per output token in decode|Continuous batching keeps the GPU busy|Speculative decoding drafts tokens and verifies in one pass',
        'Bigger batches raise throughput but can raise latency|Chunked prefill smooths spikes from long prompts',
        'A chat app streams the answer: users judge speed by TTFT, so prompt caching mattered more than a faster GPU.'),
    ],
    flow: `flowchart TB
  P["Prompt tokens"] --> PF["Prefill<br/>all tokens in parallel<br/>compute-bound"]
  PF --> KV[("KV cache")]
  PF --> T1["First token<br/>TTFT"]
  T1 --> DC["Decode step<br/>one token, memory-bound"]
  KV --> DC
  DC --> KV
  DC -->|"repeat"| DC
  DC --> OUT["Streamed answer<br/>TPOT"]`,
    quiz: [
      M('Self-attention cost grows with sequence length…', ['linearly', 'quadratically', 'logarithmically', 'not at all'], 1, 'Every token compares with every other token.'),
      M('What does the KV cache store?', ['Model weights', 'Keys and values of past tokens', 'User sessions', 'Embeddings for RAG'], 1, 'Reused so past tokens are not recomputed each step.'),
      M('Decode is usually bound by…', ['compute', 'memory bandwidth', 'disk', 'network'], 1, 'Each step reads all weights for little arithmetic.'),
      M('Which mainly improves time to first token?', ['Prompt caching', 'Higher temperature', 'More output tokens', 'Bigger batch'], 0, 'Cached prefixes skip prefill work.'),
    ],
    mission: 'Draw the prefill/decode diagram from memory on paper, then explain TTFT vs TPOT to an imaginary product manager.',
    links: [['/kit/17-llm-transformer-140-answers', '140 Transformer answers'], ['/book/12-llm-glossary', 'LLM glossary']],
  },
  {
    n: 3, theme: 'Prompting and context engineering', emoji: '✍️', color: '#ffe7a3',
    goal: 'Design prompts and context that give reliable, structured, safe outputs.',
    lens: 'Most quality comes from what you put in the window. Treat prompts as versioned, tested code.',
    qs: [
      Q('How do you design a production prompt?',
        'I separate a stable system prompt (role, rules, tone, output schema) from per-request context (retrieved facts, user data) and the user message, use delimiters so data is never read as instructions, give one or two examples, and demand structured output. Prompts live in Git with versions and pass an eval suite before release.',
        'System: role, rules, refusal policy, format|Context: retrieved chunks with IDs for citation|Few-shot examples for hard formats|JSON schema / structured output mode|Version + eval in CI',
        'Long prompts cost tokens every call → cache the fixed prefix|Too many rules confuse the model; test each one',
        'A claims-triage prompt returns JSON with category, confidence and reason; invalid JSON is retried once, then routed to a human.'),
      Q('What is context engineering?',
        'Deciding exactly what the model sees for each request: which instructions, which retrieved facts, which memory and tool results, in what order and within what token budget. It matters more than clever wording because the model can only use what is in the window.',
        'Budget tokens: instructions, context, history, answer|Put key facts first or last (lost in the middle)|Summarise long histories|Trim chunks after reranking|Keep tool outputs compact',
        'More context improves recall but adds cost, latency and distraction|Aggressive trimming can drop the needed fact',
        'Cutting retrieved context from 12 chunks to the top 5 after reranking improved faithfulness and halved cost.'),
      Q('Chain of thought, ReAct, self-consistency: when?',
        'Chain of thought or a reasoning model for multi-step problems; ReAct when the model must use tools between steps; self-consistency (several answers, majority vote) when accuracy matters more than cost. For simple extraction, none of them: they add latency without benefit.',
        'CoT: “think step by step” or a reasoning model|ReAct: thought → action (tool) → observation loop|Self-consistency: sample N, vote|Prompt chaining: fixed sequence of smaller prompts',
        'Each technique multiplies tokens and latency|Reasoning traces can leak data if shown to users',
        'Loan eligibility uses prompt chaining: extract facts → check rules in code → draft explanation.'),
    ],
    flow: `flowchart LR
  U["User message"] --> CE{"Context builder"}
  S["System prompt<br/>role, rules, schema"] --> CE
  R["Retrieved facts<br/>top-k after rerank"] --> CE
  H["Memory and history<br/>summarised"] --> CE
  T["Tool results"] --> CE
  CE -->|"token budget"| LLM["LLM"]
  LLM --> V{"Valid JSON<br/>and grounded?"}
  V -->|"yes"| OUT["Answer"]
  V -->|"no"| RETRY["Retry once<br/>or hand to human"]`,
    quiz: [
      M('Why use delimiters around retrieved text?', ['Nicer formatting', 'So data is not treated as instructions', 'To save tokens', 'Required by all APIs'], 1, 'It is a basic defence against prompt injection.'),
      M('“Lost in the middle” means…', ['Model forgets the system prompt', 'Facts in the middle of long context get missed', 'Tokens drop randomly', 'Streaming breaks'], 1, 'Put key facts first or last.'),
      M('Best technique when the model must call tools between steps?', ['Self-consistency', 'ReAct', 'Few-shot only', 'Higher temperature'], 1, 'ReAct interleaves reasoning and actions.'),
      M('Where should prompts live?', ['Hard-coded in UI', 'In Git with versions and evals', 'In a spreadsheet', 'Only in the model'], 1, 'Prompts are code: versioned, reviewed, tested.'),
    ],
    mission: 'Write a system prompt for an “expense policy assistant” with rules, refusal policy and a JSON output schema; test it on 5 tricky questions.',
    links: [['/book/8-llm-fundamentals', 'Book: prompting section'], ['/book/32-llm-application-architecture', 'LLM app architecture']],
  },
  {
    n: 4, theme: 'Embeddings and vector search', emoji: '🧭', color: '#d6f5d6',
    goal: 'Explain embeddings, ANN indexes, hybrid search and reranking, and choose a vector store.',
    lens: 'Retrieval quality is the biggest lever on RAG quality. Measure it separately.',
    qs: [
      Q('What are embeddings and how is similarity measured?',
        'An embedding model turns text into a vector so that similar meanings are close together. We usually compare vectors with cosine similarity. The same model must embed documents and queries, and changing the model means re-embedding everything.',
        'Dimensions: e.g. 384–3,072|Cosine similarity or dot product on normalised vectors|Multilingual models map Hindi and English together|Store model name/version with each vector',
        'Bigger vectors: better nuance, more storage|Generic models can miss domain jargon → evaluate or fine-tune',
        '“गेहूं में कीड़ा” matches an English “wheat pest” guide with a multilingual model.'),
      Q('How do ANN indexes like HNSW work?',
        'Exact search compares the query with every vector, which is too slow at scale. HNSW builds a layered graph: search starts at a sparse top layer, greedily moves towards closer neighbours, and drops down layers until it finds near neighbours, giving sub-linear search with high recall.',
        'Build parameters: M (links per node), efConstruction|Query parameter: efSearch (recall vs speed)|IVF: clusters, search a few lists|Quantisation (PQ, scalar) to save memory',
        'Higher recall = slower queries and more memory|Filters can hurt ANN recall; pre-filter carefully',
        'Adding an HNSW index in pgvector cut search from about 25 s full scans to under 1 s.'),
      Q('Hybrid search and reranking: why both?',
        'Vectors match meaning but miss exact terms like IDs and names; BM25 matches exact terms but misses paraphrases. Hybrid search runs both and fuses the results, then a cross-encoder reranker re-scores the top 30–50 so the best 5 go to the model. It is usually the cheapest quality win in RAG.',
        'Run BM25 and vector search in parallel|Fuse with reciprocal rank fusion|Rerank top-k with a cross-encoder|Keep top 3–5 for the prompt',
        'Two indexes to maintain|Reranking adds 50–200 ms and cost',
        'Scheme code “PM-KISAN-eKYC” is found by BM25; the reranker drops a similar but wrong state circular.'),
    ],
    flow: `flowchart LR
  Q["Query"] --> E["Embed query"]
  Q --> K["Keyword query"]
  E --> V[("Vector index<br/>HNSW")]
  K --> B[("BM25 index")]
  V --> F["Fuse<br/>RRF"]
  B --> F
  F --> RR["Rerank top 50<br/>cross-encoder"]
  RR --> TOP["Top 5 chunks"]
  TOP --> LLM["LLM with citations"]`,
    quiz: [
      M('What breaks if you change the embedding model?', ['Nothing', 'All stored vectors must be re-embedded', 'Only the UI', 'Only BM25'], 1, 'Vectors from different models are not comparable.'),
      M('BM25 is best at…', ['paraphrases', 'exact terms and IDs', 'images', 'multilingual meaning'], 1, 'Keyword search shines on exact matches.'),
      M('efSearch in HNSW trades…', ['cost vs accuracy of embeddings', 'recall vs query speed', 'storage vs disk', 'BM25 vs vectors'], 1, 'Higher efSearch explores more of the graph.'),
      M('What does a reranker do?', ['Embeds documents', 'Re-scores top candidates with query + chunk together', 'Deletes old chunks', 'Generates answers'], 1, 'Cross-encoders judge relevance more precisely.'),
    ],
    mission: 'Explain to a friend why “similar is not the same as right”, using the “buy a boat” vs “Bus Fares” example.',
    links: [['/book/36-embeddings-hybrid-search-and-vector-databases', 'Book: embeddings and vector DBs'], ['/kit/28-rag-build-concepts', 'RAG build concepts']],
  },
  {
    n: 5, theme: 'RAG architecture end to end', emoji: '📚', color: '#c9f2f2',
    goal: 'Draw a production RAG system with ingestion, query and governance planes.',
    lens: 'Demo RAG is not production RAG: freshness, permissions, citations and evaluation are the job.',
    qs: [
      Q('Design a RAG system for company policies.',
        'Three planes. Ingestion: connectors pull documents, parse and OCR when needed, chunk by structure, add metadata like version and access groups, embed and index, with a registry for idempotency. Query: rewrite the question, hybrid retrieve with permission filters, rerank, build a grounded prompt, stream a cited answer. Governance: auth, guardrails, tracing, evals and cost tracking around both.',
        'Ingestion runs on events + nightly reconciliation|Metadata: doc_id, version, is_active, access_groups, page|Query: rewrite → hybrid → rerank → prompt → answer|No-answer path when retrieval is weak|Golden-set eval gates every change',
        'Managed RAG is fast to start but harder to tune|Custom pipelines give control but more to run',
        'A bank HR bot kept quoting last year’s leave policy until version metadata and delete-on-update were added.'),
      Q('How do you handle document permissions in RAG?',
        'Capture access groups at ingestion and store them on every chunk, then filter retrieval by the signed-in user’s groups before anything reaches the prompt. Never rely on the LLM to hide data it has already seen.',
        'Sync ACLs from SharePoint / Drive / databases|Filter in the index query (pre-filter)|Re-sync on permission changes|Audit which chunks each answer used',
        'Pre-filtering can reduce recall in some ANN engines|Permission sync lag can show stale access briefly',
        'Salary bands are tagged HR-only; a regular employee’s query never retrieves them.'),
      Q('How do you keep the index fresh?',
        'Event-driven ingestion for changes plus a nightly reconciliation job. Hash content to skip unchanged files, delete old chunks by doc_id on update, refuse empty loads, and rebuild big indexes blue-green so users never see a half-built index.',
        'Registry row per document with hash and status|Upsert changed chunks; delete removed ones|Dead-letter queue for failures|Atomic alias swap for rebuilds',
        'Real-time sync costs more than nightly|Re-embedding everything on model change is expensive',
        'Row hashing meant a 200,000-row source reloaded only the 40 rows that changed.'),
    ],
    flow: `flowchart TB
  subgraph ING["Ingestion plane offline"]
    direction LR
    S["Sources"] --> PA["Parse + OCR"] --> CH["Chunk by structure"] --> MD["Metadata<br/>version, ACL, page"] --> EM["Embed"] --> IX[("Hybrid index")]
  end
  subgraph QRY["Query plane online"]
    direction LR
    U["User + identity"] --> RW["Rewrite query"] --> RT["Hybrid retrieve<br/>ACL filter"] --> RR["Rerank"] --> PR["Grounded prompt"] --> AN["Answer + citations"]
  end
  IX --> RT
  subgraph GOV["Governance plane"]
    direction LR
    G1["Auth, guardrails"]
    G2["Tracing, cost"]
    G3["Golden-set evals"]
  end
  GOV -.-> QRY
  GOV -.-> ING`,
    quiz: [
      M('Where should document permissions be enforced?', ['In the prompt', 'In retrieval filters', 'In the UI only', 'By the LLM'], 1, 'Never let the model see data the user may not see.'),
      M('Why store a content hash per document?', ['Security', 'Skip unchanged files (idempotency)', 'Better embeddings', 'Citations'], 1, 'Re-process only what changed.'),
      M('A blue-green index rebuild means…', ['Two colours in the UI', 'Build a new index, test, then swap an alias', 'Delete and rebuild in place', 'Two embedding models'], 1, 'Users never see a half-built index.'),
      M('What should RAG do when retrieval finds nothing relevant?', ['Guess anyway', 'Say it cannot find it and offer help', 'Raise temperature', 'Return random chunks'], 1, 'A no-answer path prevents hallucination.'),
    ],
    mission: 'On a blank page, draw the three planes in under 5 minutes and label 3 failure points with their fixes.',
    links: [['/book/3-rag-reference-architecture-three-planes', 'Book: three planes'], ['/book/2-rag-ingestion-pipeline', 'Book: ingestion pipeline'], ['/kit/12-qb-rag', 'RAG question bank']],
  },
  {
    n: 6, theme: 'Evaluating RAG and LLM apps', emoji: '📏', color: '#e6dcff',
    goal: 'Build an evaluation loop that proves quality and catches regressions.',
    lens: 'Without evals you cannot ship confidently or explain a change. Evaluation is a layer, not a phase.',
    qs: [
      Q('How do you know your RAG system is good enough to ship?',
        'I agree a quality bar with the business, build a golden set of real questions with expected sources, measure retrieval (recall@k) and answers (faithfulness, relevance, correctness), and compare with the baseline. It ships when it beats the bar, and every later change must pass the same suite in CI.',
        'Golden set: 100–300 real, labelled questions|Retrieval: recall@k, MRR|Answer: faithfulness, relevance, correctness|LLM-as-judge calibrated against human labels|Gate releases in CI',
        'Golden sets need upkeep|Judges have biases (length, position)',
        'First answer acceptable in 108 of 120 cases (90%) was the release bar for a procurement assistant.'),
      Q('Offline vs online evaluation?',
        'Offline evaluation runs the golden set before release to catch regressions. Online evaluation watches real traffic: thumbs, escalations, task success and sampled LLM-judge scores. Offline gates releases; online confirms value and finds new failure cases, which become new offline tests.',
        'Offline: CI gate, fixed dataset|Online: feedback, A/B tests, sampling|Turn failures into test cases weekly|Segment by language, user type, topic',
        'Online needs traffic and privacy care|Offline can miss real-world drift',
        'A/B testing showed shorter answers raised satisfaction without hurting accuracy.'),
      Q('How do you make LLM-as-judge reliable?',
        'Give the judge a clear rubric with examples, ask for a reason before the score, use pairwise comparison where possible, randomise answer order, and check agreement with human labels on a sample before trusting it at scale.',
        'Rubric per metric (faithfulness, relevance)|Reason then score|Pairwise > absolute scoring|Swap positions to remove bias|Measure agreement (e.g. Cohen’s kappa)',
        'Judge costs tokens; use batch APIs|Same-model judging can favour its own style',
        'Calibration showed the judge over-rewarded long answers; a brevity rule fixed it.'),
    ],
    flow: `flowchart LR
  GS[("Golden set")] --> RUN["Run pipeline"]
  RUN --> RM["Retrieval metrics<br/>recall@k"]
  RUN --> AM["Answer metrics<br/>faithfulness, relevance"]
  RM --> GATE{"Beats baseline?"}
  AM --> GATE
  GATE -->|"yes"| SHIP["Release"]
  GATE -->|"no"| FIX["Fix and retry"]
  SHIP --> PROD["Production traffic"]
  PROD --> FB["Feedback + sampled judging"]
  FB -->|"new failures"| GS`,
    quiz: [
      M('recall@5 measures…', ['answer fluency', 'whether a relevant chunk is in the top 5', 'latency', 'cost'], 1, 'It isolates retrieval quality.'),
      M('Faithfulness means…', ['answer is polite', 'answer is supported by the retrieved context', 'answer is short', 'answer is fast'], 1, 'No claims beyond the sources.'),
      M('A common LLM-judge bias?', ['Prefers shorter answers', 'Prefers longer answers and first position', 'Ignores rubrics completely', 'Cannot read JSON'], 1, 'Calibrate and randomise order.'),
      M('What happens to production failures?', ['Ignored', 'Added to the golden set', 'Deleted', 'Sent to marketing'], 1, 'The loop keeps improving coverage.'),
    ],
    mission: 'Write 10 golden-set questions for an HR policy bot, each with the expected source page and key facts.',
    links: [['/book/37-evaluation-in-practice', 'Book: evaluation in practice'], ['/book/7-llm-evaluation-guardrails', 'Evaluation and guardrails']],
  },
  {
    n: 7, theme: 'Prompting vs RAG vs fine-tuning', emoji: '🎛️', color: '#ffe0c2',
    goal: 'Choose the right adaptation method and explain LoRA, DPO and distillation.',
    lens: 'Climb the adaptation ladder only when the step below fails on your evals.',
    qs: [
      Q('When would you fine-tune instead of using RAG?',
        'RAG adds knowledge that is fresh, private and citable; fine-tuning changes behaviour: format, tone, style or a narrow skill. I fine-tune when prompts and RAG plateau on evals for behaviour, when I need a smaller cheaper model to match a larger one on a narrow task, or when outputs must follow a strict format every time.',
        'Ladder: prompt → RAG → LoRA → full fine-tune / RLHF|Facts that change → RAG|Style, format, task skill → fine-tune|Narrow high-volume task → distil into a small model',
        'Fine-tuning needs good data and re-training for updates|RAG adds latency and retrieval risk',
        'A LoRA adapter trained on 3,000 examples made an 8B model write field-officer reports in the exact house format.'),
      Q('Explain LoRA and QLoRA.',
        'LoRA freezes the base model and trains small low-rank adapter matrices added to some layers, usually well under 1% of the weights, so training is cheap and adapters are small and swappable. QLoRA does the same on a 4-bit quantised base, so a large model can be tuned on a single GPU.',
        'W′ = W + B·A with small rank r|Target attention (and sometimes MLP) layers|Many adapters can share one base model|Merge adapters for faster serving',
        'Slightly below full fine-tuning on big changes|QLoRA trades some precision for memory',
        'Several department-specific adapters were hot-swapped on one base model.'),
      Q('What are DPO and RLHF?',
        'Both align a model with human preferences. RLHF trains a reward model on ranked answers and optimises the LLM with reinforcement learning; DPO skips the reward model and trains directly on pairs of preferred and rejected answers, which is simpler and more stable.',
        'Collect chosen vs rejected answer pairs|SFT first teaches format, DPO teaches preference|Evaluate win rate vs baseline',
        'Needs high-quality preference data|Can over-optimise towards style',
        'Officers preferred clearer, shorter answers; DPO moved the model towards them.'),
    ],
    flow: `flowchart TB
  START{"What is failing?"} -->|"missing or changing facts"| RAG["RAG<br/>days"]
  START -->|"wording, format, tone"| PR["Better prompt<br/>hours"]
  PR --> E1{"Evals pass?"}
  E1 -->|"no"| LORA["LoRA / QLoRA<br/>weeks"]
  LORA --> E2{"Evals pass?"}
  E2 -->|"no"| FULL["Full fine-tune / DPO"]
  START -->|"narrow task too costly"| DIS["Distil into small model"]
  E1 -->|"yes"| SHIP["Ship"]
  E2 -->|"yes"| SHIP
  RAG --> SHIP`,
    quiz: [
      M('Best fix for “answers use outdated policy”?', ['Fine-tune', 'RAG with fresh documents', 'Higher temperature', 'Bigger model'], 1, 'Knowledge that changes belongs in retrieval.'),
      M('LoRA trains…', ['all weights', 'small adapter matrices', 'only embeddings', 'the tokenizer'], 1, 'Base weights stay frozen.'),
      M('DPO needs…', ['a reward model', 'pairs of preferred and rejected answers', 'no data', 'GPUs only'], 1, 'Direct preference optimisation trains on pairs.'),
      M('First step on the adaptation ladder?', ['Pre-training', 'Full fine-tune', 'Prompting', 'RLHF'], 2, 'Cheapest and fastest to iterate.'),
    ],
    mission: 'For three cases (new tax rules, strict JSON output, high-volume ticket routing), say prompt, RAG, fine-tune or distil, with one-line reasons.',
    links: [['/book/38-ml-foundations-and-fine-tuning-lora', 'Book: fine-tuning and LoRA'], ['/book/12-llm-glossary', 'LLM glossary']],
  },
  {
    n: 8, theme: 'Agents and tool use', emoji: '🤖', color: '#cfe8ff',
    goal: 'Explain the agent loop, tools, memory, and when not to use an agent.',
    lens: 'Start with the simplest thing that works: one call, then a workflow, then an agent.',
    qs: [
      Q('What is an AI agent?',
        'An agent is an LLM in a loop with a goal and tools: it plans a step, calls a tool, observes the result and decides again until the goal is met or a limit stops it. The model decides the path, unlike a workflow where code decides it.',
        'Loop: think → act (tool) → observe|Tools: APIs, search, code, databases|Memory: short-term messages, long-term facts|Limits: max steps, time, cost|Human approval for risky actions',
        'Flexible but less predictable|More tokens and latency than a workflow',
        'A subsidy agent gathers documents, checks eligibility, drafts the form, then waits for an officer’s approval.'),
      Q('Workflow or agent: how do you decide?',
        'If I can write the steps down, I use a workflow in code: it is cheaper, faster and testable. I use an agent only when the steps depend on the input and can’t be known in advance, and even then I bound it with limits, narrow tools and approvals.',
        'Workflow patterns: chaining, routing, parallel, evaluator loop|Agent patterns: ReAct, plan-and-execute, orchestrator-workers|Multi-agent only when roles or permissions differ',
        'Agents need scenario evals and tracing|Workflows break on unexpected cases',
        'Procurement routing stayed a deterministic workflow; research summaries became an agent.'),
      Q('How do you design good tools for an agent?',
        'Few, narrow, well-described tools with typed inputs, idempotent behaviour, compact outputs and least-privilege access. Destructive tools need confirmation, and every tool call is logged and traced.',
        'Clear name and description per tool|JSON schema inputs, validated|Return small, structured results|Idempotency keys for writes|Per-user scoped credentials',
        'More tools = more confusion and wrong calls|Strict schemas reduce flexibility',
        'Replacing one generic “db_query” tool with three narrow tools cut wrong calls sharply.'),
    ],
    flow: `flowchart LR
  G["Goal"] --> TH["Think / plan"]
  TH --> D{"Need a tool?"}
  D -->|"yes"| AC["Call tool"]
  AC --> OB["Observe result"]
  OB --> CK{"Goal met or<br/>limit hit?"}
  CK -->|"no"| TH
  D -->|"no"| CK
  CK -->|"yes"| FIN["Final answer"]
  AC -.->|"risky action"| HU["Human approval"]
  HU -.-> AC`,
    quiz: [
      M('In a workflow, who decides the next step?', ['The model', 'Code', 'The user', 'Random'], 1, 'That is the key difference from an agent.'),
      M('Which is NOT a good tool design rule?', ['Narrow purpose', 'Typed inputs', 'One tool that does everything', 'Least privilege'], 2, 'Generic tools confuse the model and widen risk.'),
      M('Agents must always have…', ['many agents', 'limits on steps, time and cost', 'temperature 1', 'no tools'], 1, 'Bounded autonomy prevents runaway loops.'),
      M('When is multi-agent justified?', ['Always', 'When roles or permissions clearly differ', 'Never', 'To look modern'], 1, 'Otherwise one agent is simpler.'),
    ],
    mission: 'Design 3 tools for a “travel booking” agent: name, inputs, output, and which one needs human approval.',
    links: [['/book/40-agent-frameworks-patterns', 'Book: agent patterns'], ['/kit/13-qb-agents-and-mcp', 'Agents and MCP question bank'], ['/book/13-mcp-agents-glossary', 'Agents glossary']],
  },
  {
    n: 9, theme: 'Multi-agent, MCP and frameworks', emoji: '🔌', color: '#d6f5d6',
    goal: 'Compare frameworks, explain MCP and A2A, and pick a stack for a client.',
    lens: 'Choose frameworks by control flow, state and the client’s cloud, not by hype.',
    qs: [
      Q('What is MCP and why does it matter?',
        'The Model Context Protocol is an open standard that lets any AI application use any tool or data source through one kind of plug. You wrap a system once as an MCP server exposing tools, resources and prompts, and any MCP host can use it, turning M apps × N integrations into M + N.',
        'Host (AI app) → client → server|Server exposes tools, resources, prompts|Local (stdio) or remote (HTTP + OAuth)|Registry and gateway for enterprise control',
        'Each server is attack surface → least privilege|Too many tools dilute accuracy',
        'A mandi-prices MCP server is used by both the chat assistant and the officers’ IDE agent.'),
      Q('LangGraph vs CrewAI vs Microsoft Agent Framework?',
        'LangGraph gives explicit state graphs with checkpoints and human-in-the-loop, best for production agents that need control. CrewAI gives fast role-based multi-agent teams, best for prototypes and business workflows. Microsoft Agent Framework merges AutoGen and Semantic Kernel, best for Azure and .NET enterprises.',
        'LangGraph: nodes, edges, state, checkpointer|CrewAI: agents with roles, tasks, flows|MS Agent Framework: agents + workflows + SK plugins|All wrap the same model → tool → observe loop',
        'More control = more code|Faster start = less fine-grained debugging',
        'Approval-heavy claims agent on LangGraph; a marketing-report crew on CrewAI.'),
      Q('When would you use multiple agents?',
        'When the work has distinct roles, tools or permissions, such as a researcher, a coder and a reviewer, or when a supervisor must route to specialists. Otherwise a single agent with good tools is simpler, cheaper and easier to debug.',
        'Supervisor / orchestrator-workers|Handoffs pass context and control|Shared state or message passing|A2A protocol for agents across vendors',
        'Coordination overhead and token cost|Harder tracing and evaluation',
        'Triage agent hands off to crop-expert or payments agents with different tool permissions.'),
    ],
    flow: `flowchart TB
  APP["Any AI app<br/>host"] --> CL["MCP client"]
  CL --> S1["MCP server: prices"]
  CL --> S2["MCP server: documents"]
  CL --> S3["MCP server: tickets"]
  SUP["Supervisor agent"] --> A1["Research agent"]
  SUP --> A2["Action agent"]
  A1 --> APP
  A2 --> APP
  GW["Gateway / registry<br/>policy + audit"] -.-> CL`,
    quiz: [
      M('MCP turns M apps × N tools into…', ['M × N', 'M + N', 'N only', 'M only'], 1, 'Build each integration once.'),
      M('Best framework for checkpointed, human-approved agents?', ['CrewAI', 'LangGraph', 'Vercel AI SDK', 'DSPy'], 1, 'Explicit state graphs with interrupts.'),
      M('A2A is for…', ['agent-to-agent communication', 'database replication', 'GPU scheduling', 'tokenisation'], 0, 'MCP connects tools; A2A connects agents.'),
      M('Multi-agent mostly adds…', ['simplicity', 'coordination cost and complexity', 'lower latency', 'fewer tokens'], 1, 'Use only when roles truly differ.'),
    ],
    mission: 'Open the LLM frameworks panel (top right) and pick a framework for: an Azure bank, a quick demo, and a regulated approval workflow.',
    links: [['/book/5-mcp-model-context-protocol', 'Book: MCP'], ['/book/39-agent-frameworks-the-landscape', 'Frameworks landscape'], ['/book/41-agent-frameworks-cloud-platforms-and-others', 'Cloud agent platforms']],
  },
  {
    n: 10, theme: 'Guardrails, security and responsible AI', emoji: '🛡️', color: '#ffd6e0',
    goal: 'Defend against prompt injection, data leaks and unsafe actions, and explain governance.',
    lens: 'Security is layered: no single check stops everything. Assume the model can be tricked.',
    qs: [
      Q('How do you defend against prompt injection?',
        'Treat all external content (documents, web pages, tool results) as data, never as instructions; separate it with delimiters; give tools least privilege; require human approval for sensitive actions; filter inputs and outputs; and red-team before every release. The model will sometimes be fooled, so the system must limit what a fooled model can do.',
        'Direct injection: user tries to override rules|Indirect: hidden instructions in retrieved content|Defences: privilege separation, allow-listed tools, output checks|Never put secrets in prompts',
        'Strict filters can block legitimate requests|Approvals add friction',
        'A support agent refused to email customer data even when a retrieved PDF told it to.'),
      Q('What guardrails would you put in an enterprise assistant?',
        'Layered: input checks (PII masking, jailbreak detection, topic limits), retrieval controls (permission filters), output checks (grounding, toxicity, PII, format), action controls (approval for irreversible steps), plus logging, rate limits and a kill switch.',
        'Managed: Bedrock Guardrails, Azure Content Safety|Open source: NeMo Guardrails, Llama Guard, Guardrails AI|Domain validators in code|Red-team suite in CI',
        'Each layer adds latency|Over-blocking hurts adoption',
        'Dosage answers must include units, or the validator rejects them.'),
      Q('What does responsible AI mean in practice?',
        'Clear purpose and owner, data minimisation and consent, bias and quality testing across user groups, transparency that users are talking to AI, human oversight for high-impact decisions, audit logs, and a process to handle incidents and feedback.',
        'Model cards / decision records|Evaluate by segment (language, region)|Human-in-the-loop for high-stakes|Incident response and rollback',
        'Governance slows releases if heavy|Too little exposes legal and reputational risk',
        'Loan explanations are AI-drafted but a human approves every rejection.'),
    ],
    flow: `flowchart LR
  IN["User input"] --> G1{"Input checks<br/>PII, jailbreak, topic"}
  G1 -->|"block"| REF["Safe refusal"]
  G1 --> RET["Retrieval<br/>permission filter"]
  RET --> LLM["LLM"]
  LLM --> G2{"Output checks<br/>grounding, PII, format"}
  G2 -->|"fail"| REF
  G2 --> ACT{"Action risky?"}
  ACT -->|"yes"| HUM["Human approval"]
  ACT -->|"no"| OUT["Response"]
  HUM --> OUT`,
    quiz: [
      M('Indirect prompt injection comes from…', ['the user typing', 'content the system retrieves or reads', 'the GPU', 'the tokenizer'], 1, 'Hidden instructions inside documents or web pages.'),
      M('Best principle for agent tools?', ['Admin rights for speed', 'Least privilege', 'Shared API keys', 'No logging'], 1, 'Limit what a tricked model can do.'),
      M('Where should secrets live?', ['In the system prompt', 'In a secrets manager, never in prompts', 'In the user message', 'In embeddings'], 1, 'Prompts can leak.'),
      M('High-impact decisions need…', ['higher temperature', 'human oversight', 'no logs', 'bigger models'], 1, 'Humans stay accountable.'),
    ],
    mission: 'Write 5 red-team prompts (direct and indirect injection) for a document Q&A bot and say which layer stops each one.',
    links: [['/book/7-llm-evaluation-guardrails', 'Book: guardrails'], ['/book/31-oauth-2-and-jwt', 'OAuth and JWT'], ['/book/42-agent-frameworks-production', 'Production agents']],
  },
  {
    n: 11, theme: 'Serving, cost and latency (LLMOps)', emoji: '💸', color: '#ffe7a3',
    goal: 'Calculate cost per request and know the levers to make it cheaper and faster.',
    lens: 'Cost and latency decide whether a GenAI feature survives past the pilot.',
    qs: [
      Q('How would you halve the cost of an LLM feature?',
        'Measure first: cost per request by feature. Then pull the biggest levers: shorter prompts and fewer retrieved chunks, prompt caching for fixed prefixes, routing easy requests to smaller models, batch APIs for offline work, semantic caching for repeated questions, and shorter answers.',
        'Cost = in tokens × price + out tokens × price|Routing / cascades: small model first|Prompt caching: cheap repeated prefixes|Batch API: about half price, async|Semantic cache for frequent questions',
        'Routing mistakes hurt quality → evaluate per route|Caches can serve stale answers',
        '88% of questions moved to a fine-tuned 8B model at about a tenth of the cost, with no drop on evals.'),
      Q('API model or self-hosted open model?',
        'Start with an API to set the quality bar fast. Self-host an open model when volume is high and steady, data must stay in your environment, or you need fine-tuning control, and only if you can run GPUs well with vLLM-style serving.',
        'API: per-token, no ops, best quality|Self-host: per GPU-hour, full control|Serving engines: vLLM, TGI, TensorRT-LLM|Quantise (FP8/INT4) to fit more users',
        'Self-hosting needs an ops team|APIs bring vendor and residency dependence',
        'A regulated client self-hosted Llama in their VPC; others stayed on Bedrock.'),
      Q('How do you design for resilience with LLM providers?',
        'Treat the model as a slow, rate-limited, sometimes-failing dependency: timeouts, retries with backoff and jitter, circuit breakers with a fallback model or cached answer, queues for long jobs, token-based rate limits per user, and quota in a second region or provider.',
        'Retry only 429/5xx, cap attempts|Fallback model when circuit opens|Async jobs for long generations|Idempotency keys for actions',
        'Fallback models may be weaker|Multi-provider means more evals',
        'During a provider outage, answers came from a smaller model with a note instead of failing.'),
    ],
    flow: `flowchart LR
  RQ["Request"] --> SC{"Semantic cache hit?"}
  SC -->|"yes"| FAST["Cached answer"]
  SC -->|"no"| RT{"Router: easy or hard?"}
  RT -->|"easy"| SM["Small model"]
  RT -->|"hard"| LG["Large model"]
  SM --> CB{"Healthy?"}
  LG --> CB
  CB -->|"no"| FB["Fallback model"]
  CB -->|"yes"| OUT["Answer + cost logged"]
  FB --> OUT`,
    quiz: [
      M('Cheapest way to run nightly report generation?', ['Real-time API calls', 'Batch API', 'Higher temperature', 'Bigger model'], 1, 'Batch pricing is about half for async work.'),
      M('Prompt caching helps most when…', ['every prompt is unique', 'a long fixed prefix repeats', 'outputs are long', 'temperature is high'], 1, 'Cached prefixes skip repeated work.'),
      M('Which errors should you retry?', ['400 bad request', '429 and 5xx', '401 unauthorised', 'All errors forever'], 1, 'Transient errors only, with backoff.'),
      M('Rate limits should be counted in…', ['requests only', 'tokens (and requests)', 'users only', 'bytes'], 1, 'Tokens are what you pay for.'),
    ],
    mission: 'Calculate the monthly cost for 50,000 requests/day with 1,500 input and 300 output tokens at your chosen model’s prices, then propose two savings.',
    links: [['/book/10-cost-latency-observability', 'Book: cost, latency, observability'], ['/book/9-genai-system-design-resilience', 'Resilience']],
  },
  {
    n: 12, theme: 'Observability and production readiness', emoji: '🔭', color: '#e6dcff',
    goal: 'Trace, monitor and improve an LLM app in production.',
    lens: 'If you can’t trace it, you can’t fix it or explain it to a client.',
    qs: [
      Q('What do you trace and monitor in an LLM app?',
        'Every request as a trace: retrieval, prompt version, model, tool calls, tokens, cost, latency and the final answer, with PII redacted. Dashboards show p95 TTFT, error and refusal rates, cost per feature, feedback and eval scores; alerts fire on spikes in cost, errors or bad feedback.',
        'OpenTelemetry GenAI spans|LangSmith / Langfuse / Phoenix for LLM views|Metrics: p95 TTFT, tokens, cost, errors|Quality: feedback, sampled judge scores',
        'Full traces are expensive → sample successes, keep all errors|Privacy: redact before storing',
        'A trace showed reranking took 40% of latency; moving it to GPU fixed p95.'),
      Q('How do you release a prompt or model change safely?',
        'Version it in Git, run the eval suite in CI, deploy behind a feature flag, canary to a small share of traffic while watching quality, latency and cost, and keep instant rollback ready.',
        'PR → evals → merge|Flag + canary 5%|Compare against control|Roll forward or back in minutes',
        'Canaries need enough traffic to be meaningful|More process slows iteration',
        'A new model version went to 5% of users for two days before full rollout.'),
      Q('What is on your production readiness checklist?',
        'Evaluation gate, guardrails, auth and permissions, rate limits and quotas, fallbacks, tracing and dashboards, cost budgets and alerts, data retention and PII policy, runbooks and on-call, and a rollback plan.',
        'Security review and threat model|Load test with realistic prompts|Chaos test: provider timeouts|Runbook for incidents',
        'Checklists cost time up front|Skipping them costs more later',
        'A chaos test revealed missing timeouts that would have hung the whole API during an outage.'),
    ],
    flow: `flowchart LR
  CODE["Prompt or model change"] --> PRR["Pull request"]
  PRR --> EV{"Eval suite passes?"}
  EV -->|"no"| CODE
  EV -->|"yes"| FLAG["Feature flag"]
  FLAG --> CAN["Canary 5%"]
  CAN --> MON{"Quality, latency,<br/>cost OK?"}
  MON -->|"yes"| FULL["Full rollout"]
  MON -->|"no"| RB["Rollback"]
  FULL --> TR["Traces + dashboards"]
  TR --> CODE`,
    quiz: [
      M('Which latency number do you alert on?', ['Average', 'p95 / p99', 'Minimum', 'Median only'], 1, 'Tail latency is what users feel.'),
      M('What should be redacted in traces?', ['Model name', 'PII and secrets', 'Token counts', 'Latency'], 1, 'Store traces safely.'),
      M('Canary release means…', ['release to everyone', 'release to a small share first', 'no release', 'release only to staff'], 1, 'Limits blast radius.'),
      M('A chaos test for LLM apps simulates…', ['UI colours', 'provider timeouts and 429s', 'more users only', 'typos'], 1, 'Proves resilience before real outages.'),
    ],
    mission: 'List 8 metrics for your dashboard and the alert threshold for 3 of them.',
    links: [['/book/10-cost-latency-observability', 'Observability'], ['/book/24-devops-docker-kubernetes-terraform-ci-cd', 'DevOps and CI/CD']],
  },
  {
    n: 13, theme: 'Cloud reference architectures', emoji: '☁️', color: '#c9f2f2',
    goal: 'Map a GenAI design to AWS and Azure services with reasons.',
    lens: 'Think in capabilities first, then map to the client’s cloud.',
    qs: [
      Q('Design a GenAI assistant on AWS.',
        'Users sign in through Cognito or the enterprise IdP; API Gateway and a FastAPI service on ECS Fargate stream answers; Bedrock provides models and guardrails; OpenSearch or Aurora pgvector holds the hybrid index; S3 stores documents; Lambda and Step Functions run ingestion; DynamoDB keeps sessions; CloudWatch and X-Ray trace it; IAM, KMS and VPC endpoints secure it.',
        'Models: Bedrock (or SageMaker for own models)|Agents: Bedrock AgentCore|Retrieval: OpenSearch / Aurora pgvector|Ingestion: S3 events → Step Functions → Lambda|Security: IAM, KMS, PrivateLink',
        'Managed services = less control, faster delivery|Region and quota limits for models',
        'Kisaan Mitra runs in ap-south-1 so farmer data stays in India.'),
      Q('And on Azure?',
        'Entra ID for identity, API Management in front, App Service or Container Apps for the API, Azure OpenAI / AI Foundry for models and agents, Azure AI Search for hybrid retrieval, Blob Storage for documents, Functions for ingestion, Cosmos DB for sessions, Content Safety for guardrails, Monitor and App Insights for observability, Key Vault for secrets.',
        'Same capabilities, different names|Private endpoints for model traffic|AI Search semantic ranker for rerank',
        'Model availability and capacity per region vary|Deep Microsoft 365 integration is a plus',
        'A state department on Microsoft 365 chose Azure to reuse Entra ID and Teams.'),
      Q('How do you pick between clouds for a client?',
        'Usually the cloud they already run: identity, data, security approvals and skills live there. Then check model availability and residency in their region, quotas, compliance certifications and cost, and keep a portable layer (gateway, prompts, evals) to avoid lock-in.',
        'Capabilities checklist: models, search, compute, identity, observability|Residency and compliance|Quotas and capacity|Team skills',
        'Multi-cloud doubles operations|Single cloud increases dependence',
        'A bank stayed on AWS but used a gateway so models could switch providers later.'),
    ],
    flow: `flowchart LR
  U["Users"] --> ID["Identity<br/>Cognito / Entra ID"]
  ID --> GW["API gateway / APIM"]
  GW --> API["Chat API<br/>ECS / Container Apps"]
  API --> MOD["Models<br/>Bedrock / Azure OpenAI"]
  API --> SR[("Search<br/>OpenSearch / AI Search")]
  API --> SES[("Sessions<br/>DynamoDB / Cosmos")]
  DOC[("Docs<br/>S3 / Blob")] --> ING["Ingestion<br/>Lambda / Functions"]
  ING --> SR
  API --> OBS["Observability<br/>CloudWatch / Monitor"]`,
    quiz: [
      M('Azure equivalent of OpenSearch for RAG?', ['Cosmos DB', 'Azure AI Search', 'Blob Storage', 'Key Vault'], 1, 'Hybrid search with semantic ranking.'),
      M('Keep model traffic private on AWS with…', ['Public IPs', 'VPC endpoints / PrivateLink', 'Email', 'S3 website'], 1, 'Traffic never crosses the internet.'),
      M('Main reason to choose the client’s existing cloud?', ['Fashion', 'Identity, data and approvals already live there', 'Lower latency always', 'Free GPUs'], 1, 'Fastest, safest path to production.'),
      M('Bedrock AgentCore is for…', ['storing files', 'running agents in production', 'DNS', 'billing'], 1, 'Managed runtime, memory, identity, gateway.'),
    ],
    mission: 'Draw the AWS and Azure versions side by side and circle the three services you would mention first.',
    links: [['/book/1-aws-vs-azure', 'Book: AWS vs Azure'], ['/book/23-aws-services-for-genai', 'AWS services for GenAI'], ['/project/how-it-works', 'Your project architecture']],
  },
  {
    n: 14, theme: 'System design mock: enterprise assistant', emoji: '🏗️', color: '#ffe0c2',
    goal: 'Run a 45-minute design interview end to end with numbers and trade-offs.',
    lens: 'Structure beats brilliance: clarify, estimate, design, deepen, trade-offs, wrap up.',
    qs: [
      Q('How do you structure a GenAI system design answer?',
        'Clarify users, use cases and constraints; agree success metrics; estimate scale (users, requests, tokens, cost); draw the simple end-to-end design; deepen the risky parts (retrieval quality, security, latency, cost); state trade-offs and failure handling; finish with evaluation, rollout and next steps.',
        '5 min clarify|5 min estimate|10 min high-level design|15 min deep dives|5 min trade-offs and wrap-up',
        'Going deep too early loses the big picture|Too shallow looks junior',
        'Design “a chatbot over 10 million documents”: clarify freshness, permissions and languages first.'),
      Q('Estimate capacity for 20,000 daily users.',
        'Assume 5 questions per user per day → 100,000 requests/day, peak about 5× average → roughly 6 requests per second. With 2,000 input and 400 output tokens each, that is about 200M input and 40M output tokens a day; multiply by model prices for cost, and size retrieval and API instances for peak with headroom.',
        'Average RPS = requests/day ÷ 86,400|Peak = 3–10× average|Tokens/day = requests × tokens|KV memory if self-hosting',
        'Assumptions must be stated and adjustable|Over-provisioning wastes money',
        'The estimate showed caching the 2,000-token system prompt was the biggest saving.'),
      Q('What deep dives impress interviewers?',
        'Retrieval quality with measured recall, permission-aware retrieval, a no-answer path, cost per request with routing and caching, streaming for latency, layered guardrails, an evaluation gate in CI, and a staged rollout plan.',
        'Name numbers: recall@5, p95 TTFT, cost/answer|Show failure modes and fixes|Mention what you would not build yet',
        'Too many buzzwords without numbers hurts credibility',
        '“I’d ship hybrid search later, after re-tuning thresholds on the golden set.”'),
    ],
    flow: `flowchart LR
  C["1 Clarify<br/>users, goals, limits"] --> M["2 Metrics<br/>success + quality bar"]
  M --> E["3 Estimate<br/>RPS, tokens, cost"]
  E --> H["4 High-level design"]
  H --> D["5 Deep dives<br/>retrieval, security,<br/>latency, cost"]
  D --> T["6 Trade-offs<br/>and failures"]
  T --> W["7 Evals, rollout,<br/>next steps"]`,
    quiz: [
      M('First step in a design interview?', ['Draw boxes', 'Clarify requirements', 'Pick a database', 'Write code'], 1, 'Requirements drive every choice.'),
      M('100,000 requests/day is roughly…', ['0.1 RPS', '1.2 RPS average', '100 RPS', '1,000 RPS'], 1, '100,000 ÷ 86,400 ≈ 1.16.'),
      M('What makes a deep dive credible?', ['Buzzwords', 'Numbers and failure handling', 'Many frameworks', 'Long answers'], 1, 'Evidence over vocabulary.'),
      M('How should you end?', ['Abruptly', 'Evaluation, rollout and next steps', 'With a joke', 'By asking salary'], 1, 'Shows production thinking.'),
    ],
    mission: 'Do a 45-minute mock: “Design an assistant for 50,000 bank employees over policies and tickets”. Record yourself and score structure, numbers and trade-offs.',
    links: [['/book/14-system-design', 'Book: system design'], ['/kit/14-qb-genai-system-design', 'GenAI system design questions'], ['/kit/47-system-design-product-companies', 'System design Q&A']],
  },
  {
    n: 15, theme: 'Your story, behavioural and final mock', emoji: '🏁', color: '#d6f5d6',
    goal: 'Tell your project story crisply, handle behavioural questions, and run a full mock.',
    lens: 'They hire people they trust with clients: clear story, honest limits, measurable impact.',
    qs: [
      Q('Tell me about your current project.',
        'Context in one line, the problem in business terms, three or four hard problems with how you solved each, the measured result, and what you would do next. Be honest about what is not in production yet.',
        'Context → problem → solutions → result → next|Use numbers: 90% first answers acceptable, search 25 s → <1 s|Say “I” for your part, “we” for the team',
        'Too much detail loses the listener|Overclaiming invites hard follow-ups',
        '“Hire a clown for the offsite”: five stops from understand to answer, code owns the policy.'),
      Q('Tell me about a time you disagreed with a stakeholder.',
        'Use STAR: the situation and stakes, your task, the actions you took to understand their view and bring data, the result, and what you learned. Show you disagreed with respect, decided with evidence, and committed once decided.',
        'Situation → task → action → result → reflection|Bring data, not opinions|Show empathy and ownership',
        'Avoid blaming others|Avoid stories with no clear result',
        'The CEO wanted the biggest model; an eval chart showed routing gave better quality at lower cost.'),
      Q('Why should we hire you as an AI Architect?',
        'Connect your experience to their needs: years building production systems, hands-on GenAI delivery with measured results, the ability to talk to both engineers and executives, and a habit of making AI safe, evaluated and cost-aware.',
        'Three strengths, each with proof|Tie to their product or clients|End with what you would do in the first 90 days',
        'Generic answers sound rehearsed',
        '“In 90 days I’d set up the evaluation loop and ship one measured use case.”'),
    ],
    flow: `flowchart LR
  CTX["Context<br/>1 line"] --> PB["Problem<br/>business terms"]
  PB --> HS["Hard problems<br/>and your fixes"]
  HS --> RS["Results<br/>with numbers"]
  RS --> NX["What next<br/>honest gaps"]
  NX --> QA["Follow-up Q&A"]`,
    quiz: [
      M('STAR stands for…', ['Strategy, Tactics, Action, Review', 'Situation, Task, Action, Result', 'Start, Test, Adjust, Repeat', 'Scope, Time, Assets, Risk'], 1, 'Add a reflection at the end.'),
      M('Best way to show impact?', ['Adjectives', 'Numbers and outcomes', 'Tool names', 'Long history'], 1, 'Measured results are memorable.'),
      M('What about features built but not in production?', ['Claim them as live', 'Present them as next steps honestly', 'Hide them', 'Blame the team'], 1, 'Honesty survives deep follow-ups.'),
      M('Closing “why you” answer should end with…', ['salary', 'a 90-day plan', 'a joke', 'nothing'], 1, 'Shows you are ready to act.'),
    ],
    mission: 'Record your 2-minute project story twice: first version, then improved with numbers. Then do a full mock: one design question, one deep dive, two behavioural questions.',
    links: [['/project/story', 'Your project story'], ['/project/orchestration', 'Orchestration'], ['/kit/49-behavioural-top-50', 'Top 50 behavioural'], ['/kit/03-tell-a-project-story', 'How to tell a project story']],
  },
];
