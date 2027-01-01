---
title: Four ways to cache LLM work
group: Visual guides
summary: Follow one request through generation, repeated prompts and answer reuse. The most important distinction is whether the system reuses computation or returns a previous answer.
---
Illustrative scenario — a help desk repeatedly sends the same handbook followed by a different question. A second user asks almost the same question, but belongs to another region. Which work can the assistant safely skip?

### KV cache

**Read handbook → retain keys and values → append one token at a time**

During decoding each transformer layer can reuse attention keys and values for previous tokens. The next token still attends to that history. Each new step adds state, so long answers consume more memory.

For a single active conversation, measure KV memory per sequence and time between tokens. Release the allocation when the request ends unless an explicit reuse policy retains it.

### Prefix cache

**First prompt [rules, handbook, A] → next prompt [rules, handbook, B]**

A serving engine can reuse previously computed KV blocks for an identical leading token sequence and process only the remaining suffix. Putting a changing timestamp before the handbook can eliminate most of the match.

Keep stable instructions first when their meaning permits it. Partition by access scope, compatible model configuration and adapter. Measure reused input tokens and time to first token. The answer still has to be generated.

### Managed prompt cache

**Application → provider checks stored prompt state → fresh completion**

A managed API may expose prefix reuse through automatic matching or explicit cache controls. This is often the same mechanism as prefix caching, viewed from the application side. A hit does not guarantee the same output.

Check current provider documentation for supported models, retention, minimum length, isolation and read or write charges. Compare total cost across cold and warm calls. A short-lived workload may never recover the cost of creating the entry.

### Semantic response cache

**Question → retrieve similar past questions → validate context → reuse or regenerate**

The application embeds a question to find candidate answers. Similar wording alone cannot establish that a response is safe to reuse. “Can I return opened items?” and “Can I return unopened items?” may be close in vector space and require opposite answers.

Filter by authorization, region, policy version and freshness before reuse. Bypass personalized or changing answers. On uncertainty, retrieve current evidence and generate again. Review false matches alongside hit rate.

### Interview drill

**The handbook changed this morning. Which entries are stale?**

Version the handbook in response keys and stop serving answers based on the previous version. Exact prefix matching can reuse only the unchanged beginning of the new prompt. Check that active sessions also receive the revised evidence. Test the old and new rules with the same question across two regions.
