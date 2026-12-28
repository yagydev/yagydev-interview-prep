# Data architecture for AI: lineage, quality, contracts and graphs

The quality of an AI answer is capped by the quality of the data behind it. For a retrieval system the data layer is the product: if sources are stale, duplicated, mislabelled or wrongly permissioned, no model fixes that. This guide covers the data decisions an architect owns: catalogue and lineage, quality gates, contracts, permissions, and when a knowledge graph is worth the effort.

## The decision

For each source feeding an AI system, decide:

1. **Who owns it** and who may use it for what purpose.
2. **How it gets in**: batch, change feed or event, and how deletions propagate.
3. **What quality is required** and what happens when it is not met.
4. **How you can trace** any answer back to a source version.

## Catalogue and ownership

Keep a source register. One row per source.

| Field | Example |
| --- | --- |
| Source and owner | Policy repository, owned by Compliance |
| Sensitivity and purpose | Internal, allowed for staff assistant, not for customer chat |
| Refresh | Change feed, within one hour |
| Format and quality notes | PDF and web pages, scanned appendices need OCR |
| Retention and deletion | Remove from index within 24 hours of withdrawal |

If a source has no owner, do not index it. Orphaned data is the usual origin of confident wrong answers.

## Lineage

Lineage answers "where did this come from, and what did it pass through". For retrieval, record for every chunk: source identifier, source version, extraction method, chunking settings, embedding model and index version. For every answer, record which chunks were used. This lets you do three things that matter:

- explain an answer to a user or an auditor
- find every answer affected by a bad source or a faulty extraction
- remove a withdrawn document completely, including from caches and evaluation sets

## Quality gates in the pipeline

Check data as it enters, not after users complain.

| Gate | Example check | On failure |
| --- | --- | --- |
| Completeness | Required metadata present: owner, date, sensitivity | Reject and notify owner |
| Freshness | Source updated within its agreed window | Alert, mark as stale in answers |
| Duplicates | Near-identical documents collapsed, newest kept | Flag for owner |
| Extraction | Text length and structure sane, tables preserved | Quarantine for review |
| Permission | Access rules carried to every chunk | Block from index |

Keep a quarantine queue with an owner and a time limit. A pipeline that silently drops documents is a quality problem hiding.

## Contracts

Treat each source like an interface. A data contract states schema, meaning of fields, freshness, expected volume, quality checks and who to call. Contracts make change visible: when a producer renames a field or changes a format, the consumer's pipeline fails early with a clear message instead of silently indexing garbage.

## Permissions travel with the data

Retrieval must apply the asker's rights before text reaches the model. Store an access label on every chunk, filter at query time, and re-check when roles change. Do not rely on the prompt to hide content. See [federated RAG](/problem/federated-rag) for the design at platform scale.

## When a knowledge graph helps

Vector search finds passages that sound similar. A graph stores entities and relationships, so it can answer questions that depend on connections.

| The question looks like | Use |
| --- | --- |
| "What does the policy say about X?" | Vector or hybrid retrieval |
| "Which suppliers are connected to this failed component, and which contracts do they hold?" | Graph, possibly with retrieval for the text |
| "Summarise the themes across 5,000 reports" | Hierarchical summaries, sometimes graph-based community summaries |
| "Who approved the exception and under which rule?" | Graph or relational query |

A graph costs real effort: schema design, entity extraction, resolution of duplicate entities, and upkeep. Start with relational tables and good metadata. Add a graph when multi-hop questions are frequent, important and failing under plain retrieval, and when you can name the owner of the graph quality.

## Worked example

A hypothetical manufacturer wants an assistant for maintenance engineers. Manuals are in PDFs, fault history is in a database and parts are in an inventory system.

- Hybrid retrieval over manuals, with chunk metadata for model number and revision.
- Structured query tool for fault history and stock, instead of embedding tables.
- A small graph linking part, assembly, supplier and fault code, used only for "what else is affected" questions.
- Lineage on every answer: manual revision, fault record identifiers, stock timestamp.

Result: answers state their sources and revisions, and when a manual is superseded the old chunks are removed within a day.

## Common mistakes

- Indexing everything available instead of everything owned and fit for purpose.
- Embedding tables that a query would answer exactly.
- No deletion path, so withdrawn content keeps appearing.
- Evaluating on data that is also in the index and the prompt.
- Starting with a graph because it sounds advanced.

## Interview questions

**How do you keep a RAG index trustworthy?** Owned sources, quality gates, lineage on chunks and answers, freshness alerts, tested deletion.

**How do permissions work in retrieval?** Labels on chunks, filter at query time with the user's rights, re-check on role change, log the filter applied.

**When would you add a knowledge graph?** When connection-heavy questions are common and failing, and there is an owner for entity quality.

## Related in this app

- [Knowledge ingestion and document lifecycle (V5.06)](/problem/knowledge-ingestion) and [Enterprise federated RAG (V5.05)](/problem/federated-rag)
- [Structured data access: text-to-SQL and APIs (kit lesson)](/kit/55-structured-data-access)
- [Enterprise RAG lab](/lab/rag)
- [Embeddings, hybrid search and vector databases (book chapter)](/book/36-embeddings-hybrid-search-and-vector-databases)
