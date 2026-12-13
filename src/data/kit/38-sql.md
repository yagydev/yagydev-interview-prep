---
title: Q&A: SQL
group: Core .NET, cloud and architecture (Q&A)
summary: About 103 questions with answers, kept in the order and wording of the original preparation notes.
---

New Version • Beginner → Advanced → Senior/Principal • SQL Server + .NET/EF Core **Preparation tip:**  For senior interviews, do not only write queries. Explain execution plans, indexes, transactions, concurrency, performance trade-offs, and how you would troubleshoot the problem in production.

### SQL Fundamentals

**What is SQL?**

SQL (Structured Query Language) is used to define, query, manipulate, and control data in relational database systems.

**What is a relational database?**

A relational database stores data in tables consisting of rows and columns and uses relationships, keys, and constraints to maintain data integrity.

**What is a table, row, and column?**

A table represents a collection of related data. A row represents one record, while a column represents an attribute of that record.

**What is a primary key?**

A primary key uniquely identifies each row in a table. It must be unique and cannot contain NULL values.

**What is a foreign key?**

A foreign key references a key in another table and enforces referential integrity between related records.

**Primary key vs unique key?**

A primary key is the main row identifier and cannot be NULL. A UNIQUE constraint also enforces uniqueness, but a table can have multiple unique constraints and NULL handling depends on the database engine.

**What is a composite key?**

A composite key uses two or more columns together to uniquely identify a row.

**What is a constraint?**

Constraints enforce data rules. Common constraints include PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, CHECK, and DEFAULT.

**What is NULL?**

NULL represents an unknown or missing value. It is not equal to zero, an empty string, or another NULL. Use IS NULL or IS NOT NULL to test it.

**DELETE vs TRUNCATE vs DROP?**

DELETE removes selected rows and can use WHERE. TRUNCATE removes all rows with a more structural operation and generally uses fewer log resources depending on the engine. DROP removes the database object itself.

### SELECT, Filtering & Aggregation

**WHERE vs HAVING?**

WHERE filters rows before grouping, while HAVING filters groups after GROUP BY and aggregation.

**GROUP BY vs ORDER BY?**

GROUP BY groups rows for aggregate calculations. ORDER BY sorts the result.

**What are aggregate functions?**

Functions such as COUNT, SUM, AVG, MIN, and MAX summarize multiple rows.

**COUNT(*) vs COUNT(column)?**

COUNT(*) counts rows. COUNT(column) counts non-NULL values in that column.

**What is DISTINCT?**

DISTINCT removes duplicate combinations from the selected result.

**What is CASE?**

CASE provides conditional logic inside SQL expressions, similar to if/else logic.

**What is COALESCE?**

COALESCE returns the first non-NULL expression from its arguments and is commonly used for NULL handling.

**What is a subquery?**

A subquery is a query nested inside another SQL statement. It can be used in SELECT, FROM, WHERE, HAVING, or other clauses depending on the database.

### JOINs — Very Frequently Asked

**What is an INNER JOIN?**

It returns rows where the join condition matches in both tables.

**What is a LEFT JOIN?**

It returns all rows from the left table and matching rows from the right table. Missing right-side values appear as NULL.

**What is a RIGHT JOIN?**

It returns all rows from the right table and matching rows from the left table. LEFT JOIN is often preferred for readability.

**What is a FULL OUTER JOIN?**

It returns matching rows plus unmatched rows from both tables, filling missing sides with NULL.

**What is a CROSS JOIN?**

It produces the Cartesian product: every row from one table combined with every row from the other.

**What is a SELF JOIN?**

A self join joins a table to itself, commonly used for hierarchical relationships such as Employee-to-Manager.

**JOIN vs subquery?**

Both can express related-data logic. JOINs are often clearer for combining rowsets, while subqueries can be useful for existence tests or isolated calculations. The optimizer may transform them; performance should be measured using the actual execution plan.

**How do you find unmatched records?**

Use a LEFT JOIN and filter the right-side key with IS NULL, or use NOT EXISTS. NOT EXISTS is often a robust choice, especially around NULL semantics.

### Window Functions

**What is a window function?**

A window function calculates across a set of related rows without collapsing them into one row per group. Common functions include ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, SUM, and AVG with OVER().

**ROW_NUMBER vs RANK vs DENSE_RANK?**

ROW_NUMBER gives every row a unique sequence. RANK gives equal values the same rank and leaves gaps after ties. DENSE_RANK gives equal values the same rank without gaps.

**How do you find the second-highest salary?**

A common approach is DENSE_RANK() over salary descending and then select rank = 2. Another approach is a distinct maximum below the maximum. Window functions are usually easier to extend.

**How do you find the top N employees per department?**

Use ROW_NUMBER or DENSE_RANK partitioned by department and ordered by the required metric, then filter to the desired rank.

**What are LAG and LEAD?**

LAG accesses a previous row's value, while LEAD accesses a following row's value within a defined window ordering.

### CTEs & Recursive Queries

**What is a CTE?**

A Common Table Expression is a named temporary result set defined with WITH. It improves readability and can simplify multi-step queries.

**CTE vs temporary table?**

A CTE primarily improves query structure within one statement. A temporary table materializes data in temporary storage and can be indexed or reused across statements depending on the database.

**What is a recursive CTE?**

A recursive CTE repeatedly references itself to process hierarchical or graph-like data, such as organizational trees or category hierarchies.

**When should you use a CTE?**

Use it when a query has logical stages, needs recursion, or benefits from clearer separation of transformations. Do not assume a CTE is automatically faster than another formulation.

### Indexing & Performance — Critical for Senior Interviews

**What is an index?**

An index is a data structure that helps the database locate rows efficiently without scanning the entire table. It improves some reads but adds storage and write-maintenance cost.

**Clustered vs nonclustered index?**

In systems such as SQL Server, a clustered index determines the table's row storage order through the clustered key. A nonclustered index is a separate structure containing indexed keys and row locators.

**What is a covering index?**

A covering index contains all columns needed by a query, allowing the engine to satisfy the query from the index without additional lookups to the base table.

**What is a composite index?**

A composite index contains multiple columns. Column order matters because queries can efficiently use the leading portion of the index.

**What is index selectivity?**

Selectivity describes how well an indexed predicate narrows the candidate rows. Highly selective predicates generally benefit more from indexes.

**When can an index hurt performance?**

Indexes consume storage and must be maintained during INSERT, UPDATE, and DELETE operations. Too many or poorly designed indexes can slow writes and complicate optimization.

**Why might the database ignore an index?**

Possible reasons include low selectivity, stale statistics, implicit conversions, functions on indexed columns, non-sargable predicates, estimated costs favoring a scan, or an unsuitable index.

**What is a SARGable query?**

A SARGable predicate lets the optimizer use an index efficiently. For example, comparing a date column to a range is generally preferable to applying a function to the column in the WHERE clause.

**What is an execution plan?**

An execution plan describes how the database intends to retrieve and process data, including scans, seeks, joins, sorts, memory grants, and estimated or actual costs.

**How do you troubleshoot a slow SQL query?**

Capture the exact query and parameters, inspect the actual execution plan, check waits and I/O, review indexes and statistics, look for scans, bad cardinality estimates, blocking, implicit conversions, excessive joins, and unnecessary data retrieval. Change one thing at a time and measure.

### Transactions & Concurrency

**What is a transaction?**

A transaction groups database operations into one logical unit so that the required atomicity and consistency guarantees are maintained.

**Explain ACID.**

Atomicity means all-or-nothing. Consistency preserves defined data rules. Isolation controls interaction between concurrent transactions. Durability means committed changes survive failures.

**What are transaction isolation levels?**

Common levels include Read Uncommitted, Read Committed, Repeatable Read, Snapshot, and Serializable. Higher isolation generally provides stronger consistency but can increase contention or versioning overhead.

**What is a dirty read?**

A dirty read occurs when a transaction reads data written by another transaction before that transaction commits.

**What is a non-repeatable read?**

A transaction reads a row twice and gets different committed values because another transaction updated it between the reads.

**What is a phantom read?**

A transaction repeats a range query and sees new or removed rows because another transaction inserted or deleted matching records.

**What is deadlock?**

A deadlock occurs when transactions hold resources while waiting for resources held by each other, creating a cycle. The database usually detects it and terminates one transaction.

**How do you prevent deadlocks?**

Keep transactions short, access resources in a consistent order, use appropriate indexes to reduce lock duration, avoid unnecessary user interaction inside transactions, and implement retry handling for deadlock victims.

### Stored Procedures, Views & Functions

**What is a stored procedure?**

A stored procedure is a reusable database-side program containing SQL and procedural logic. It can encapsulate operations, permissions, and transaction logic.

**Stored procedure vs function?**

A function generally returns a value or table and is often usable within queries. A stored procedure is typically invoked as an operation and can perform broader procedural work depending on the database engine.

**What is a view?**

A view is a saved query that presents data as a virtual table. It can simplify complex queries and provide an abstraction/security boundary.

**What is a materialized view?**

A materialized view stores the result of a query physically and must be refreshed or maintained. It can improve performance for expensive repeated aggregations.

**What is a trigger?**

A trigger automatically executes in response to certain database events such as INSERT, UPDATE, or DELETE. Use carefully because hidden side effects can complicate debugging and performance.

### Advanced SQL Patterns

**UNION vs UNION ALL?**

UNION combines result sets and removes duplicates. UNION ALL combines them without duplicate elimination and is generally faster when duplicate removal is unnecessary.

**EXISTS vs IN?**

EXISTS checks whether a matching row exists and can stop once a match is found. IN compares against a set of values. Optimizers can transform these forms, but NOT EXISTS is often safer than NOT IN when NULLs are possible.

**What is a correlated subquery?**

A correlated subquery references a column from the outer query and is logically evaluated in relation to each outer row. The optimizer may transform it, so do not assume it literally executes once per row.

**What is a MERGE statement?**

MERGE can combine insert/update/delete logic based on matching conditions, but behavior and concurrency concerns vary by database engine. For critical operations, explicit INSERT/UPDATE patterns may be easier to reason about.

**How do you remove duplicate rows?**

Use ROW_NUMBER() partitioned by the duplicate-defining columns, keep row_number = 1, and delete or archive rows with row_number > 1. Always define which record should be retained.

**How do you find duplicate records?**

GROUP BY the columns that define duplication and use HAVING COUNT(*) > 1.

**How do you find employees earning more than their department average?**

Calculate the department average using a window function or grouped subquery, then filter employees whose salary exceeds that value.

**How do you find consecutive or missing dates?**

Use date series/calendar tables, window functions such as LAG/LEAD, and gaps-and-islands techniques. The exact query depends on whether you need missing dates, consecutive ranges, or sequences of events.

### Database Design & Normalization

**What is normalization?**

Normalization organizes data to reduce unnecessary duplication and update anomalies. Common normal forms include 1NF, 2NF, 3NF, and BCNF.

**What is denormalization?**

Denormalization intentionally duplicates or precomputes data to improve read performance or simplify access. It trades storage and write complexity for faster reads.

**1NF, 2NF and 3NF?**

1NF requires atomic values and appropriate row structure. 2NF removes partial dependency on part of a composite key. 3NF removes transitive dependency of non-key attributes on other non-key attributes.

**What is a surrogate key?**

A surrogate key is an artificial identifier such as an integer or GUID with no business meaning. It can simplify relationships and key management.

**Natural key vs surrogate key?**

A natural key comes from business data, such as an email or product code. A surrogate key is generated solely as an identifier. Surrogate keys are often stable even when business attributes change.

### SQL Server-Specific Topics

**What is an identity column?**

In SQL Server, IDENTITY automatically generates numeric values for new rows according to configured seed and increment values.

**What is a clustered index in SQL Server?**

A clustered index defines the physical/logical ordering of rows through its key structure. A table can have at most one clustered index.

**What are temp tables and table variables?**

Temporary tables are session-scoped temporary objects that can have indexes and statistics. Table variables are variables with table-like structure and are useful for smaller/intermediate workloads, though modern SQL Server behavior varies by version and workload.

**What are statistics?**

Statistics describe data distribution and help the optimizer estimate row counts and choose execution plans. Stale or insufficient statistics can lead to poor plans.

**What is parameter sniffing?**

SQL Server may compile a plan using parameter values from an initial execution and reuse it. If data distribution varies significantly, the reused plan may be inefficient for other parameter values.

**What is a query hint?**

A query hint influences optimizer or execution behavior. Hints should be used cautiously and only when measurements demonstrate a stable need because they can make queries brittle across data and engine changes.

### SQL Security

**How do you prevent SQL injection?**

Use parameterized queries or prepared statements, avoid string concatenation for user input, validate input where appropriate, and apply least-privilege database permissions.

**What is least privilege?**

Give users, services, and applications only the database permissions they need. This limits the impact of compromised credentials or application bugs.

**Why should passwords not be stored in plain text?**

Plain-text passwords create severe security exposure. Applications should use a strong password hashing algorithm with a unique salt, such as Argon2, bcrypt, or PBKDF2, depending on platform requirements.

### SQL + .NET / Entity Framework Core

**IQueryable vs IEnumerable in EF Core?**

IQueryable builds an expression tree that EF Core can translate to SQL, allowing filtering/projection to happen in the database. IEnumerable operates after materialization in application memory.

**Why is calling ToList() too early a problem?**

It materializes the query immediately. Filters or projections applied afterward may execute in memory, causing more data to be transferred and processed than necessary.

**What is the N+1 query problem in EF Core?**

The application executes one query to load parent records and then separate queries for related data for each parent. Use appropriate projection, Include when suitable, or explicit batching to avoid excessive round trips.

**What is AsNoTracking?**

It tells EF Core not to track returned entities. It is useful for read-only queries and can reduce change-tracking overhead.

**How do you optimize EF Core database performance?**

Project only required columns, avoid premature materialization, use appropriate indexes, prevent N+1 queries, use AsNoTracking for reads, paginate, inspect generated SQL and execution plans, and measure actual database performance.

### Top SQL Interview Coding Questions

**Find the second-highest salary.**

Use DENSE_RANK() over salary descending and select rank 2, or find the maximum salary below the overall maximum. Decide how ties should be treated before choosing the query.

**Find the Nth-highest salary.**

Use DENSE_RANK() or ROW_NUMBER() depending on whether ties should share rank, partition if needed, and filter by the desired rank.

**Find duplicate records.**

GROUP BY the columns that define a duplicate and use HAVING COUNT(*) > 1.

**Find the highest salary in each department.**

Use ROW_NUMBER/DENSE_RANK partitioned by department and ordered by salary descending, then select rank 1.

**Find employees who have no department.**

Use a LEFT JOIN from Employee to Department and filter where the department key is NULL, or use NOT EXISTS.

**Find customers who never placed an order.**

Use LEFT JOIN plus IS NULL or NOT EXISTS against Orders.

**Find the latest order for each customer.**

Use ROW_NUMBER() partitioned by CustomerId ordered by OrderDate DESC and select row_number = 1.

**Calculate a running total.**

Use SUM(amount) OVER (PARTITION BY ... ORDER BY date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW).

**Find records created in the last 30 days.**

Use a range predicate against the date column using the database's current-date function and an appropriate interval. Prefer a predicate that keeps the column searchable by an index.

**Delete duplicates while keeping one row.**

Use ROW_NUMBER() partitioned by the duplicate-defining columns and delete rows where the row number is greater than one, selecting a deterministic ordering for the retained row.

### Senior / Principal-Level SQL Scenarios

**A query that was fast is now slow. What do you investigate?**

Compare execution plans, parameter values, statistics, data growth, index changes, blocking/waits, memory grants, recent deployments, and environmental changes. Determine whether the issue is plan regression, increased data, contention, or infrastructure before changing the query.

**A table has 100 million rows. How would you optimize queries?**

Start with workload and execution plans. Use selective/covering indexes, partitioning only when justified, proper statistics, pagination, archiving, query projection, and possibly read replicas or specialized storage depending on the workload.

**An API is timing out because of SQL. What would you do?**

Capture the exact query and parameters, inspect application and database telemetry, identify blocking/slow operators, examine execution plans and indexes, set sensible command timeouts, optimize the query, and avoid masking the root cause by simply increasing the timeout.

**How would you design SQL for high-concurrency order processing?**

Use clear transaction boundaries, appropriate isolation, atomic updates, proper indexes, short transactions, optimistic or pessimistic concurrency based on requirements, idempotency, and deadlock retry handling.

**How do you safely change a large production table?**

Plan backward-compatible changes, add new nullable/compatible structures first, deploy application changes, backfill in controlled batches, monitor locks/log growth, validate, then remove old structures in a later release.

**How do you choose between normalization and denormalization?**

Normalize the transactional model to protect integrity and reduce anomalies. Denormalize selectively for measured read-performance requirements, reporting, or specialized access patterns, with a clear strategy for keeping duplicated data correct.

**How do you handle SQL connection/database overload?**

Identify connection pool exhaustion, long-running queries, blocking, excessive concurrency, and database CPU/I/O constraints. Optimize queries, limit concurrency, use pooling correctly, cache appropriate reads, and scale the database architecture only after identifying the bottleneck.

**How would you explain your SQL optimization process in an interview?**

Say: reproduce and measure → capture actual execution plan → identify the dominant cost → inspect indexes/statistics/cardinality/blocking → make the smallest targeted change → compare before/after metrics → validate correctness and regression risk.

### SQL Interview Rapid Revision

**Core:**  Keys • Constraints • NULL • DELETE/TRUNCATE/DROP • GROUP BY • HAVING • CASE • COALESCE **Joins:**  INNER • LEFT • RIGHT • FULL • CROSS • SELF • NOT EXISTS **Advanced querying:**  CTE • Recursive CTE • Window Functions • ROW_NUMBER • RANK • DENSE_RANK • LAG • LEAD **Performance:**  Indexes • Composite/Covering indexes • SARGability • Statistics • Execution plans • Parameter sniffing • Blocking **Transactions:**  ACID • Isolation levels • Dirty/non-repeatable/phantom reads • Deadlocks • Concurrency **Architecture:**  Normalization • Denormalization • Partitioning • High-concurrency design **Security:**  SQL Injection • Parameterized queries • Least privilege **.NET:**  EF Core • IQueryable/IEnumerable • AsNoTracking • N+1 • Premature ToList()
