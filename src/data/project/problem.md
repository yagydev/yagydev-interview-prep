### Procurement assistant

**Problem.** Employees do not know which procurement process or category fits what they want to buy. The firm's vocabulary differs from plain language, and wrong routing wastes time and breaks policy.

**Constraints.** Policy must be consistent and auditable. Answers must not invent criteria. Search must be fast. Data changes daily.

| Problem | How it was solved |
|---|---|
| Vocabulary mismatch | LLM query rewrite plus embedding search by meaning |
| Similar but wrong matches | LLM judge on the top candidates |
| Policy must be identical every time | Deterministic code rules own order and wording |
| Slow search (about 25 s full scans) | HNSW index, sub-second |
| Stale or half-loaded data | Nightly ingestion, row hashing, empty-load refusal, atomic swap |
| Knowing if it works | Test set (90% first answer acceptable), threshold sweeps, 1,000+ tests, auto-eval per deployment |

### UI migration

**Problem.** Manual migration took about 40 hours per page and repeated the same DOM, theming and portal bugs across pages.

**Solution.** An orchestrator with nine specialist sub-agents, safety gates with automatic rollback, and a knowledge-loop agent so the same bug never ships twice.

### Known gaps, and honest answers

- Hybrid search, reranker and traces are built but off in production: present them as next steps.
- The "offered categories sensible" metric (78%) is weaker than first-answer accuracy: say it needs improving.
- Be ready to say which parts you personally built.
