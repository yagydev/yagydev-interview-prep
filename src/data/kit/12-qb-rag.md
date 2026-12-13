---
title: Question bank: RAG and retrieval
group: Question bank
summary: The RAG questions interviewers actually ask in 2026, with short answers in your own voice. The pattern: nobody asks "what is RAG"; they ask how you know yours works.
---

> The common theme in recent interview reports: **demo RAG is not production RAG.** Expect "how do you know it works?" and "what breaks when documents change?".

### Fundamentals

**RAG vs fine-tuning, and when to choose each?**
RAG gives the model fresh, private facts at question time and can cite them; updating means re-indexing. Fine-tuning changes behaviour, tone or format and teaches skills, but is a poor way to store facts. Start with prompting, add RAG for knowledge, fine-tune only when style or task behaviour still falls short.

**What are the limits of a plain LLM?**
Stale knowledge, no access to private data, hallucination, no sources, and a context window that cannot hold a company's documents.

**Why split documents into chunks, and what do size and overlap change?**
Embeddings represent a limited span of text, and the model's context is limited. Small chunks are precise but lose context; large chunks keep context but blur the match and cost more tokens. Overlap prevents a fact being cut at a boundary. Choose by measuring retrieval quality on a golden set, not by habit.

### Chunking and parsing

**Which chunking strategies are there?** Fixed size, recursive (by separators), semantic (by meaning shifts), and structure-aware (by headings, tables, clauses). Prefer structure-aware for contracts, policies and financial tables; keep headers with table rows and keep page and section as metadata.

**How do you handle images, charts and tables?** Parse tables as tables, not text. Describe images and charts with a vision model or OCR and index the description with a link to the source page. Keep text, table and image chunks in one index with a `content_type` field.

### Retrieval

**Dense, sparse and hybrid?** Sparse (BM25) matches exact terms, IDs and names. Dense (embeddings) matches meaning when the words differ. Hybrid merges both result lists (for example with reciprocal rank fusion), and is a strong default for enterprise data.

**When do you rerank?** When the first stage must be wide and cheap. Retrieve the top 20 to 50, then a cross-encoder reranker scores query and chunk together and you send the best 3 to 6 to the model. It lifts precision, and costs a little latency.

**Query rewriting?** Expand abbreviations, resolve "it" from chat history, split multi-part questions, and add filters (tenant, date, document type) before searching.

### Evaluation

**How do you evaluate RAG?** Separate the two halves. *Retrieval:* recall at k, precision at k, MRR or nDCG, context relevance. *Generation:* faithfulness (supported by the context), answer relevance, correctness. Build a golden set of 50 to 200 real questions with expected answers and sources, rerun it on every change, calibrate any LLM judge against human review, and watch production signals: latency, cost per query, thumbs-down rate, "no answer" rate, drift.

**Retrieval is right but the answer still hallucinates. How do you debug?** Check whether the right chunk is actually in the final prompt (truncation, ordering); whether the answer is quoting or extrapolating; whether instructions say to answer only from context; whether conflicting chunks confuse it. Fixes: tighter prompt, citation requirement, fewer but better chunks, a faithfulness check before returning.

### Production

**What breaks when documents change?** Stale or duplicate chunks. Keep a document ID and version, mark old versions inactive, delete or re-embed on change, and schedule a clean-up. Test with a "deleted document must never appear" case.

**Document-level permissions?** Store the access list (group IDs) as metadata on every chunk and filter **at retrieval time**, never after the model has seen the text. Resolve the user's groups from the identity token on each request.

**Conflicting documents?** Prefer the newest effective version using metadata, show both with dates when it matters, and say when sources disagree.

**Prompt injection through retrieved text?** Treat retrieved text as data, never as instructions. Keep tools and secrets out of reach of that path, strip or flag instruction-like text, and log what was retrieved.

**Vector store is down?** Fall back to keyword search, serve cached answers for frequent questions, and fail with a clear message rather than guessing from the model alone.

**Embeddings: can you reverse them to get the sentence?** Not exactly; an embedding is a lossy summary. But attacks can recover a lot of the original text, so treat stored vectors as sensitive data as well.

Related: [ingestion](/book/2-rag-ingestion-pipeline), [hybrid search](/book/36-embeddings-hybrid-search-and-vector-databases), [evaluation](/book/37-evaluation-in-practice), [RAG glossary](/book/11-rag-glossary).
