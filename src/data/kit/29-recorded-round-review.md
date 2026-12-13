---
title: A recorded GenAI round, question by question
group: Question bank
summary: A 25-minute technical round on a store-locator RAG project: the ten questions in order, what was answered, and how to make each answer stronger. Taken from a real recording, with names removed.
---

> This page comes from a recording of a real second-round technical interview, transcribed on the author's own computer. Company, interviewer and recruiter names are removed. "Stronger answer" notes are suggestions for next time, not a record of what was said.

### The shape of the round

- **About 90 seconds of introduction:** years of experience, current customer-facing projects (an e-commerce retailer in Europe and a finance compliance platform in the US), earlier domains, the move from .NET to AI about two and a half years ago, and the daily use of AI coding assistants.
- **Then straight into the project.** The interviewer picked the RAG pipeline and drilled down for about 20 minutes: pipeline, chunking, retrieval validity, security, evaluation, serving, cost, embeddings.
- **It ended abruptly** because the interviewer had a hard stop, so there was no time for the candidate's own questions.
- **Delivery lesson:** the audio dropped twice and needed a network switch. Test your connection and keep a backup device ready. Also notice that several questions were closed ("is it possible?"); answer yes or no **first**, then explain.

### The project used to answer

A store locator for a retailer selling through physical stores in about 17 to 18 European markets (about 90 percent of the business comes from stores, and new stores keep being added). The old application used a **third-party locator with keyword search**, which had problems, so the team moved to a RAG design with two flows.

### Q1. Walk me through your RAG pipeline

**What was said.** *Offline ingestion:* store data arrives in cloud blob storage as images and PDFs (about 5 lakh documents in total, and about 4,000 to 5,000 requests a day); a load balancer and a Kafka queue handle the flow; data is filtered for fit, and **PII is masked** because of GDPR; text is extracted (**OCR for images**), chunked **semantically**, embedded with an Azure OpenAI small embedding model, and indexed in Azure AI Search with metadata (ID, original chunk, embedding). *Online:* the user asks for a nearby open store; the query is validated, the system prompt is hardened, the query is embedded with the same model, **hybrid search (keyword plus vector) with reciprocal rank fusion** runs, results are filtered by **market access** metadata, reranked, and the **top 5** go forward; context is compressed and sent to the model to produce a friendly natural-language answer. The model was added later: the first version only returned a list.

**Stronger.** Lead with the problem (keyword search missed meaning) and the result, then give the two flows. Say **why** each choice was made and one number per stage (chunk size, top-k, latency).

### Q2. Which chunking strategies did you use?

**What was said.** Semantic chunking, plus OCR for image data before chunking.

**Stronger.** Name two or three strategies and compare them (fixed size, recursive, semantic, structure-aware). For store entries, say the unit is naturally **one store per chunk** with city, market and hours as metadata, and say how you measured it (retrieval recall on a test set).

### Q3. How do you know the retrieved top 5 is valid? It could be wrong.

**What was said.** Default is 5; if the context is not right, iterate: fetch the next 5 until the context is complete, then compress and send to the model.

**Stronger.** Re-fetching blindly costs latency and money. Use a **relevance threshold** on the reranker score, a **minimum-evidence rule** (answer only if at least one chunk clears it), and a clean "not found" path. Mention measuring recall at k and precision at k so you can justify k = 5.

### Q4. How do you prevent prompt injection?

**What was said.** Hardened system prompts, PII masking of sensitive customer data (name, address, age), and authentication with the Microsoft identity service.

**Stronger.** Add: treat retrieved text and user text as **data, never instructions**; separate them in the prompt; restrict tools and actions; validate outputs; test with an injection test set.

### Q5. Someone tries to jailbreak. How do you avoid that, even for an authorised user?

**What was said.** Strong system instructions, **least-privilege access** (for example a normal user must not reach all HR documents), and **input and output guardrails**, "like a security guard" at each layer.

**The interviewer pushed:** which framework, how exactly do you check?

**Stronger.** Name concrete tools and methods: a content-safety or prompt-shield service, a guardrails library, a small classifier plus rules at the input, output validation (schema, PII scan, groundedness check) at the output, and **red-team prompts** run in CI. Authentication alone does not stop a legitimate user, so the controls that matter are least privilege and output checks.

### Q6. How do you handle out-of-context questions?

**What was said.** If the system is about HR policies and the user asks about travel, return a friendly "not available" message; harden the system prompt with keywords and version it; block obvious off-topic requests early; otherwise let the search return nothing and send the custom message.

**The interviewer hinted:** you are wasting tokens.

**Stronger.** Decide **before** calling the model: a cheap intent classifier or a **similarity threshold** on the search results. If nothing clears the threshold, short-circuit with the fixed message and no model call.

### Q7. How do you evaluate it?

**What was said.** Three layers: **retrieval** (recall and precision; MRR also exists), **groundedness** (accuracy, faithfulness, correctness) and **end to end.** For the evaluation data set: the application was a legacy one, so real data existed; for new use cases, **synthetic** inputs and outputs were created from scenarios.

**Stronger.** Name a golden-set size, who labelled it, how often it reruns (every change, in CI), and how the LLM judge was calibrated against human review. Mention tools such as RAGAS or similar if you used them.

### Q8. How is it served at scale? (the LLM gateway)

**What was said.** A separate **LLM microservice**, a Kafka queue in front, simple tasks on CPUs and heavy tasks on GPUs, and **continuous batching.**

**Stronger.** Be precise about what you own. If you call a **hosted model API**, GPUs and continuous batching belong to the provider; what you own is the gateway: auth, rate limiting, retries with backoff, timeouts, caching, model routing and fallback. Only claim GPU scheduling and batching if you run the models yourself, because interviewers probe this.

### Q9. How do you know each user's token use and cost?

**What was said.** A **unique correlation ID** for every request; each step logs a small **JSON** record (step, tokens in and out); cost is computed from model prices held in configuration; records are stored in a database; and a workflow **alerts by email** when spend crosses a limit (for example $100 within 15 minutes).

**Stronger.** Also attribute cost per user and per tenant, set budgets and rate limits per tenant, and show a dashboard. Good answer already: the correlation ID and the alert.

### Q10. You find your embedding model is not right. Can you change it, and how?

**What was said.** First diagnose why it broke (a model version update?). Check the evaluation pipeline and unit tests on the local data set, then consider switching to another model, weighing cost (a large model costs more).

**What the interviewer wanted** was a direct "yes, and here is how". The key point was not stated.

**Stronger answer.** *Yes, but vectors from different models are not comparable, so you must **re-embed everything** and rebuild the index.* Do it safely:

1. Store the **embedding model name and version** as metadata on every chunk.
2. Build a **new index in parallel** (blue and green); re-embed all documents (budget the time and cost for about 5 lakh documents).
3. Run the **golden-set evaluation** on the new index and compare recall and precision.
4. **Shadow or canary** a share of live traffic.
5. **Switch over** with an alias; keep the old index for rollback.
6. Then retire it.

### What to take from this round

1. **Answer first, then explain,** especially on yes or no questions.
2. **Add the "why" and one number** to each design choice.
3. **Own your boundary:** say what the provider handles and what you built.
4. **Have names ready** for guardrail tools and evaluation tools.
5. **Know the re-embedding story:** it is a classic follow-up.

Related: [RAG question bank](/kit/12-qb-rag), [store-locator story](/kit/05-story-ecommerce-store-locator), [book chapter on evaluation](/book/37-evaluation-in-practice), [guardrails](/book/7-llm-evaluation-guardrails).
