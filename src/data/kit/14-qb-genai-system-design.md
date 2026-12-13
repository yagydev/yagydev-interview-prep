---
title: Question bank: GenAI system design and production
group: Question bank
summary: Design prompts reported in recent interviews, with the skeleton of a strong answer for each: scale, failure, security, latency and cost.
---

### How to answer any of these

Use the same five-step shape every time: **clarify and size it, draw the simple path, harden it (security, failure, scale), say the trade-offs, say how you would measure it.** Numbers first: users, concurrency, documents, latency target, cost target.

### Design prompts and answer skeletons

**Design an LLM Q&A system for millions of documents.**
Offline ingestion (parse, chunk, metadata, embed, index, versioning), online path (rewrite, hybrid retrieval, rerank, grounded answer with citations), permission filter at retrieval, cache for repeats, evaluation loop, and a control plane for cost and quality.

**A RAG platform for 20,000 users, 5,000 concurrent, 10,000 documents.**
This is a modest corpus but real concurrency. Concurrency is the hard part: put a gateway with rate limits in front, scale stateless services horizontally, call the model through a pool with queueing and back-pressure, cache embeddings and frequent answers, and set quotas per tenant. Test the model provider's throughput limits early.

**Sudden traffic spikes on cloud AI services?**
Autoscale the stateless tier, queue non-interactive work, cache aggressively, degrade gracefully (smaller model, shorter context, cached answer), request quota increases ahead of known peaks, and add a second region or provider for failover.

**Model failover when the primary API is down?**
A gateway that retries once, trips a circuit breaker, then routes to a secondary model or provider with a compatible prompt; use a smaller model or cached answers as a last resort; keep an eval suite so you know the fallback's quality; alert on fallback rate.

**Vector database failure?**
Fall back to keyword search, serve cached answers for popular questions, surface a clear degraded-mode message, replicate the index across zones, and rebuild from the source of truth if needed.

**Improve P95 latency of a RAG system.**
First measure each stage. Then: cache (exact and semantic), route easy questions to a smaller model, choose top-k dynamically from query complexity, stream the answer, parallelise independent calls, shrink the prompt, scale the slowest component (horizontal and vertical), and keep the reranker cheap.

**Cut an LLM search from 1.5 seconds to under 100 ms.**
You cannot do that with a full generation in the path. Return retrieval results (or a cached or precomputed answer) first and stream generation after; precompute embeddings and popular queries; use an approximate index tuned for speed; avoid the reranker for simple queries; move work off the request path.

**Diagnose high latency: which metrics?**
Time to first token, tokens per second, total time, queue wait, retrieval time, rerank time, and tail latency (P95, P99), broken down by stage and model. Compare against input and output token counts.

**RAG over 50 million patient records under HIPAA, inside the customer's network.**
Deploy inside the customer's private network with private endpoints; keep data and model calls within the boundary (a self-hosted or private-endpoint model); encrypt at rest and in transit; strict access control and audit logs; de-identify where possible; no data leaving; retention and deletion rules; and a business associate agreement with every vendor involved.

**Kafka into an AI pipeline: ordering, duplicates, consumer lag, replay?**
Partition by the key that needs ordering; make consumers idempotent (dedupe by event ID) because delivery is at-least-once; watch consumer lag and scale consumers; keep events long enough to replay after fixing a bug.

**Voice agent: sub-second latency, interruptions, handoff?**
Streaming speech-to-text, a small fast model, streaming text-to-speech, barge-in detection that cancels playback, short answers, and a clear route to a human.

**A claims-approval agent under a token budget.**
Deterministic rules for the clear cases, a model only for the ambiguous ones, summarised context, a per-claim token cap, and human approval for denials and large amounts.

**Responsible AI for regulated decisions.**
Bias testing across groups, explainability (reasons tied to evidence), audit trails, human review, documented limits, and regular re-testing.

**Unify fraud detection across three acquired systems; scope the first 90 days.**
Weeks 1 to 3: inventory data, rules and owners; pick one shared event schema. Weeks 4 to 8: build the common ingestion and feature layer for one high-value fraud type; run in shadow mode beside the old systems. Weeks 9 to 12: compare, tune, and cut over one system with a rollback. Report metrics weekly.

### Production questions

**Catch regressions when a prompt or model changes, and roll back safely?** Version prompts and models; run the golden set in CI; canary a small share of traffic; compare metrics; keep the old version one switch away.

**Observability for agents and LLM apps?** Traces for every step, cost per request, token counts, latency per stage, error and refusal rates, quality scores from samples, alerts on drift.

**Monitor quality after deployment?** Sample live traffic for judging, collect feedback, track "no answer" and escalation rates, and re-run the golden set on a schedule.

**Quality, latency and cost together?** Set a budget for each, route by difficulty, cache, and review the trade-off in numbers, not opinions.

Related: [GenAI resilience](/book/9-genai-system-design-resilience), [cost and observability](/book/10-cost-latency-observability), [system design](/book/14-system-design), [Kafka](/book/22-kafka).
