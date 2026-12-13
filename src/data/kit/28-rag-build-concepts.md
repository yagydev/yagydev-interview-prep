---
title: RAG build notes explained: index, vectors, hybrid, rerank, grounding
group: Hands-on projects
summary: The concept explanations written while building the HR policy RAG: why retrieve before generating, what an index is, vector vs keyword search, hybrid, metadata filters, reranking, the grounded prompt, the no-answer rule and integration tests.
---

These are the "why" notes behind the [HR policy RAG build](/kit/08-project-hr-policy-rag), in plain words, ready to say in an interview.

### Why search first, then call the model

Suppose there are 5 PDFs and 20 chunks in total. An employee asks, "How many casual leaves can I take?" Sending all 20 chunks to the model would pour in useless information. Instead: **question, then search, then the 2 or 3 relevant chunks, then the model.** That gives relevant information, a smaller prompt, lower cost, possibly lower latency, better grounding, and source chunks available for citations.

In this design the search service **does not generate answers.** It finds relevant chunks and hands them to the model.

### What an "index" is

Think of it as a smart search catalogue. One record per chunk, with fields like:

| Field | Meaning |
| --- | --- |
| `chunk_id` | Unique ID of the chunk |
| `document_name` | Which policy file, for example the leave and attendance policy |
| `page_number` | The page the text came from |
| `content` | The actual chunk text |
| `content_vector` | The embedding: 1536 numbers for semantic search |

Twenty chunks become twenty search records. The search service is **not a traditional SQL database**; it is a search and indexing service, and in RAG it plays the **knowledge retrieval layer.**

### Embeddings and vector search

An embedding model turns text into a list of numbers that captures meaning. The question is turned into a vector too, compared with the stored chunk vectors, and the closest ones come back. Example scores: chunk 7 at 0.91, chunk 12 at 0.84, chunk 3 at 0.42.

Why it matters: the document says "12 days of casual leave" and the user asks "How many CL days do I get?" The words differ ("casual leave" vs "CL days") but the meaning is close, so vector search finds it.

**Model name versus deployment name:** keep them separate. The embedding model here is `text-embedding-3-small`; the *deployment* is the name you gave it in your own cloud resource.

### Why hybrid search

Vector search matches meaning; keyword search matches exact terms. Using both gives semantic and lexical signals. If vector search returns A, B, C, D, E and keyword search returns C, D, E, F, G, the hybrid result merges them and **removes duplicates** to A to G, so the same chunk never appears twice.

### Metadata filtering

Restrict a search to a slice of the data, for example only the work-from-home policy, using a metadata field such as the document name. This becomes powerful when several policy sets exist (HR, finance, IT, security) and matters for department, version, effective date and **access scope.** Flow: query, query processing, metadata filter, hybrid search, relevant chunks.

### Result normalisation and reranking

Vector and keyword results come back with different structures and score meanings, so **normalise** them into one shape first. A **reranker** then moves the chunks most relevant to the question to the top. Example for "Can I work from home on Friday?": hybrid search returns eligibility, office attendance, working hours, hybrid arrangement and leave policy; after reranking, eligibility and hybrid arrangement come first.

In the first version a simple **score-based reranker** was built, not an external model. Note that simply adding a vector score to a keyword score is not theoretically ideal, since the two use different scoring systems; it is a placeholder until a real reranker is added.

### The grounded prompt

A strong system prompt tells the model to answer **only from the policy evidence.** The model receives the retrieved context and the employee's question. Example: if the context says 18 days of annual leave, it may answer 18. If the number is missing, it must **not guess**; it should say it could not find enough information in the available HR policies. This is one of the core protections against hallucination.

### The "answer not found" rule, made deterministic

Do not rely only on the prompt. Code checks whether any relevant context exists. If not, the application returns a fixed message: *"I could not find enough information to answer this question in the available HR policies."* Citations are attached when an answer is given.

Two checks to run: a normal grounded question (the standard working hours) and an out-of-policy question (the weather in Delhi), which must be refused.

### Unit tests and integration tests

A **unit test** checks one Lego block. An **integration test** connects several blocks (query processing, embedding, search, results) and asks whether the connected pieces work together. Why integration tests matter: individual components passing does not guarantee the whole system works.

Interview-ready line: *"An integration test verifies that multiple components work correctly together. In my RAG application I can test that a user query is processed, converted to an embedding, searched, and returns the right policy chunks."*

### The interview-notes folder planned for the project

The build plan included a folder of prepared interview notes: a README, architecture, RAG, cloud, security, evaluation and troubleshooting. A good checklist for any project you present.

### Chunking strategies (a question to prepare)

The notes flag "chunking strategies, 6 to 7 types" as a question to prepare. Cover: fixed size, recursive by separators, sentence-based, paragraph-based, semantic, structure-aware (headings, tables, clauses) and sliding window with overlap. See [question bank: RAG](/kit/12-qb-rag).
