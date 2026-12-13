### The principle

**Code owns the order, rules and final wording. The LLM interprets and judges.**

### One request, five stops

Example: Priya types "hire a clown for the offsite".

1. **Understand.** The LLM rewrites the request in the firm's category language: "entertainment performer for a corporate event". Users do not know our vocabulary, so keyword search would miss "clown".
2. **Retrieve.** The request is embedded and the 50 closest categories are fetched by meaning from pgvector. The HNSW index keeps it fast.
3. **Judge.** The LLM reads the top candidates and rejects poor fits (for "buy a boat", "Bus Fares" is dropped). Similar is not the same as right.
4. **Apply rules.** Code applies policy and question order, for example confidential data blocks the light route. Policy must be identical and auditable every time, so code owns it.
5. **Answer.** The reply is built from approved templates with the category's own criteria and streams in over SSE. No invented criteria.

### Behind the scenes

- **Nightly ingestion:** Lambda loads data, row hashes detect changes, empty loads are refused, the index swaps atomically.
- **Chunking and embeddings:** policy PDFs split by structure with page numbers, embedded with Titan.
- **Evals:** 90% first answers acceptable (108 of 120), threshold sweeps, auto-eval on every deployment.
- **Next steps:** hybrid search, reranker and decision traces are built but off in production.

### Two-minute opening line

"I'll walk you through one real request, 'hire a clown', through five stages: understand, retrieve, judge, apply rules, answer. The principle is that the LLM interprets and judges, but code owns the policy. Behind it, data is prepared nightly and quality is measured with evals."
