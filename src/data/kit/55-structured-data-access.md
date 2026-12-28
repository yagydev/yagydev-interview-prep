---
title: "System Design — Structured Data Access: text-to-SQL and APIs"
group: System Design
summary: Answer questions from live records safely. Choose between fixed APIs, query templates and generated SQL, then enforce permissions, limits and evaluation around the model.
---

**Roadmap module:** AM04.14  
**Produce:** Query safety rules  
**Example domain:** Retail and business banking

---

### 1. The problem

A relationship manager asks: "Which of my business customers had more than two failed payments last week?"

No document holds that answer. It lives in tables that change every minute. Retrieval over documents (RAG) finds passages; it does not count, filter, join or total. This question needs a query against a system of record.

The model can help translate the question. It must not decide what the person is allowed to see.

### 2. Choose the access method

| Method | What the model does | Use it when | Main limit |
|---|---|---|---|
| Fixed API or tool | Picks a tool and fills its parameters | Questions are known and repeated, or the data is sensitive | Only answers what you built |
| Query template | Picks a template and fills values | There are a few dozen report shapes | New shapes need a new template |
| Semantic layer | Picks approved metrics and dimensions; the layer writes the SQL | Business measures must mean the same everywhere | The measures have to be modelled first |
| Generated SQL | Writes the query | Analysts explore data and can check results | Plausible queries can be silently wrong |

Start at the top. Move down only when real questions cannot be answered and you can evaluate the extra freedom.

Keep **writes** out of generated SQL. A payment, limit change or correction goes through a business API that validates, authorizes and records it.

### 3. Request flow

```text
Signed-in user
      |
      v
Intent router ----> document question ----> RAG
      |
      v data question
Schema and metric lookup   (only what this user may see)
      |
      v
Model proposes a tool call or a query
      |
      v
Validator: parse, allow-list, limits
      |
      v
Read-only execution as the user's identity
      |
      v
Result + the filters used + data freshness
```

### 4. Query safety rules

1. **Permissions live in the database or API.** Use row-level and column-level security tied to the end user's identity. A prompt that says "only show this user's customers" enforces nothing.
2. **Read-only role.** The connection cannot insert, update, delete or change the schema. Point it at a replica or warehouse, not the transaction database.
3. **Expose views, not raw tables.** Give the model a small set of well-named views with column descriptions. Leave out what it never needs.
4. **Parse before running.** Accept exactly one `SELECT` statement. Check every table, column and function against an allow-list using a SQL parser, not text matching.
5. **Bound the cost.** Set a statement timeout, a row limit and a scan or cost limit. Cap how often the model may retry a failed query.
6. **Treat results as untrusted input.** A free-text column can contain instructions. It is data to summarize, never a command, and it must not be able to trigger another tool.
7. **Protect what leaves.** Mask identifiers, send the model only the rows it needs, and check residency before data goes to a hosted model.
8. **Show the work.** Return the filters, date range, row count and freshness so the user can spot a wrong assumption.
9. **Log it.** Record who asked, the question, the query or tool call, policy decisions and the row count.
10. **Ask when unclear.** "Last week" could mean the last seven days or the previous calendar week. Ask, or state the choice.

A PostgreSQL sketch of the first two rules. It is illustrative and not production tested:

```sql
CREATE ROLE assistant_reader NOLOGIN;

-- The view runs with the caller's rights, so table policies still apply (PostgreSQL 15+).
CREATE VIEW failed_payments_v WITH (security_invoker = true) AS
  SELECT payment_id, customer_id, rm_id, failed_at, reason_code
  FROM payments
  WHERE status = 'FAILED';

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_customers ON payments FOR SELECT
  USING (rm_id = current_setting('app.rm_id', true));

-- security_invoker needs rights on the underlying columns as well as the view.
GRANT SELECT (payment_id, customer_id, rm_id, failed_at, reason_code, status)
  ON payments TO assistant_reader;
GRANT SELECT ON failed_payments_v TO assistant_reader;
```

The service sets `app.rm_id` from the verified login inside the transaction. The model never supplies it, and generated SQL must not be able to change it: the parser rejects anything but a single `SELECT` and blocks `set_config`.

### 5. Why correct-looking SQL is wrong

- A join duplicates rows and inflates a total.
- "Active customer" has a business definition the model was never told.
- Nulls, time zones, currencies or reversed payments are handled wrongly.
- A column name suggests one meaning and holds another.

A query that runs is not evidence that it answers the question.

### 6. How to evaluate it

- Build a set of real questions with expected **results**, reviewed by data owners.
- Compare returned rows, not SQL text: two different queries can both be right.
- Test ambiguous and unanswerable questions; the right behaviour is to ask or decline.
- Run the same question as two users and confirm each sees only their own rows.
- Attack it: requests to drop tables, read other portfolios, or follow text stored in a row.
- Re-run the set after a schema, prompt or model change.

Release rule example: any cross-user row blocks the release, whatever the accuracy score.

### 7. Interview questions

**Would you use RAG or text-to-SQL for account balances?**  
Neither by default. A balance is exact and current, so call an authorized account API. Use RAG for the policy that explains the balance.

**How do you stop the model reading another customer's data?**  
The data layer enforces it using the user's identity. Even a hostile query returns only permitted rows. The prompt is not a control.

**The generated query is valid but the total is wrong. What do you change?**  
Move that measure into a semantic layer or template with one tested definition, and add the case to the evaluation set.

**What happens when the query times out?**  
Say so, suggest a narrower range and do not invent a figure. Allow a bounded retry, then stop.

### 8. Practise

Write query safety rules for the relationship manager question above. Name the views, who enforces row access, the limits, what you log and three tests that must pass before release.
