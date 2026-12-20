# V5.06 — Enterprise Knowledge Ingestion and Document Lifecycle Architecture

**Enterprise AI Platform V5 | Principal AI Solution Architect Masterclass**
**Saved:** 20 December 2026
**Status:** Proposed design, not implemented, deployed, tested or production-certified.

**Learning objective:** Bank ke multiple knowledge sources se enterprise-grade data ingestion, document processing, versioning, security, indexing aur continuous knowledge synchronization platform design karna. V5.05 explained how to retrieve knowledge; V5.06 explains how to make knowledge RAG-ready, authorized and trustworthy.

Companion notes: [V5.01 Master HLD](./V5.01-Complete-Enterprise-Master-HLD.md), [V5.02 Control Plane](./V5.02-Centralized-Control-Plane-Architecture.md), [V5.03 Cells](./V5.03-Enterprise-Cell-Based-Execution-Architecture.md), [V5.04 API Gateway and BFF](./V5.04-Enterprise-API-Gateway-BFF-and-Intelligent-Request-Routing-Architecture.md), [V5.05 Federated RAG](./V5.05-Enterprise-Federated-RAG-Architecture.md).

All 53 sections retained in portable Markdown. Interactive calculators, timelines, dashboard views and checklists converted to formulas, tables and Mermaid. V5 baseline: five domains, six logical KBs, three proposed execution cells, four logical gateway types, ten gateway deployment groups before replicas, 65 proposed ADRs. Values, policies and examples illustrative, not real banking data or provider quotations.

# Part A — Business problems and enterprise architecture

## 1. Banking story — Knowledge ingestion ki zaroorat kyun hai?

Imagine karo aap bank mein Principal AI Solution Architect ho. Five departments alag sources use karte hain.

| Department | Sources | Business use |
|---|---|---|
| Compliance | PDFs, regulatory portals, SharePoint, policy documents | Regulatory compliance |
| Risk | Excel, DBs, risk methodology documents | Risk analytics |
| Protection | Secure cases, investigation procedures | Fraud prevention/investigation |
| Customer Support | CRM articles, Word, FAQs | Customer assistance |
| Customer Feedback | Surveys, CSV, databases | Sentiment/trend analysis |
| Shared Enterprise KB | Intranet and enterprise policies | Common organizational knowledge |

Compliance may own 50,000 docs; Risk thousands of spreadsheets; Feedback receives daily records. Sirf upload aur vector insertion insufficient: duplicates, expired policies, incorrect PDF extraction, missing Excel context, unauthorized information, deleted docs still searchable, incompatible embeddings, unrecoverable failures, wrong versions.

**Solution: governed, event-driven enterprise knowledge ingestion and document lifecycle platform.**

## 2. RAG architecture mein ingestion ka position

```mermaid
flowchart LR
    subgraph OFF["Offline and asynchronous ingestion"]
        S["Source systems"] --> I["Knowledge ingestion"]
        I --> D["Document processing"]
        D --> E["Embedding"]
        E --> V["Published knowledge indexes"]
    end
    subgraph ON["Online AI execution"]
        U["User question"] --> G["G02 RAG Gateway"]
        G --> R["Authorized retrieval"]
        V --> R
        R --> L["G04 LLM Gateway"]
        L --> A["Verified answer"]
    end
```

| Ingestion plane | Retrieval plane |
|---|---|
| Processes knowledge | Searches knowledge |
| Mostly async | User-facing online |
| Throughput and consistency | Latency and accuracy |
| Create, update, delete | Authorized evidence retrieval |
| Builds indexes | Queries published indexes |

Don't run in same execution pool. Feedback re-index of 100K docs should not block Compliance online requests.

## 3. Master HLD — Enterprise Knowledge Ingestion Platform

```mermaid
flowchart TB
    subgraph Sources["Enterprise knowledge sources"]
        SP["SharePoint / Microsoft 365"]
        GD["Google Drive"]
        FILE["PDF / Word / Excel / CSV"]
        DB["Databases / CDC"]
        CRM["CRM / Wiki / Feedback"]
    end
    SP --> CON["Approved source connectors"]
    GD --> CON
    FILE --> CON
    DB --> CON
    CRM --> CON
    CP["Central Control Plane"] -.-> CON
    CP -.-> REG["Source and KB Registry"]
    CON --> META["Ingestion metadata + transactional outbox"]
    META --> K["Cell-scoped Kafka topics"]
    subgraph A["Cell A — Compliance and Risk"]
        PA["Scan / parse / classify / chunk / embed"] --> IA["Compliance + Risk indexes"]
    end
    subgraph B["Cell B — Protection"]
        PB["Isolated processing pipeline"] --> IB["Protection index"]
    end
    subgraph C["Cell C — Support and Feedback"]
        PC["Interactive and batch ingestion pools"] --> IC["Support + Feedback indexes"]
    end
    K --> PA
    K --> PB
    K --> PC
    CON --> SH["Governed shared-KB ingestion"]
    SH --> IE["Enterprise KB index"]
    IA --> GA["Cell A G02"]
    IB --> GB["Cell B G02"]
    IC --> GC["Cell C G02"]
    IE --> ACCESS["Authorized shared-KB interface"]
    ACCESS --> GA
    ACCESS --> GB
    ACCESS --> GC
```

Shared-looking nodes represent logical patterns; actual data, credentials and Kafka flows isolated per required boundary, not one unrestricted cluster.

| Component | V5.06 decision |
|---|---|
| Central Control Plane | Existing governance |
| G01 API | Common ingress |
| G02 RAG | Three cell-local groups |
| G03 MCP | Operational integration |
| G04 LLM | Model governance |
| Domains | Five unchanged |
| KBs | Six unchanged |
| Cells | Three unchanged |

Ingestion is supporting subsystem, not fifth core gateway.

## 4. Centralized governance vs domain-owned data processing

| Central governance | Domain/cell-local |
|---|---|
| Connector registry | Acquisition |
| KB registry | File processing |
| Approved parser versions | OCR |
| Embedding model registry | Chunking |
| Classification policy | Embedding |
| Retention policy | Index writes |
| Quality standards | Lifecycle state |
| Approval workflow | ACL validation |
| FinOps governance | Job execution |

Centralize policies and standards, decentralize sensitive processing. Protection data cannot go to shared ingestion simply for convenience. Reuse codebase; separate deployments, credentials, queues, storage, network and capacity.

# Part B — Source connectors and incremental synchronization

## 5. Enterprise Source Connector Registry

Extend V5.02 registry for source onboarding configuration, not raw secret data.

```json
{
  "sourceId": "compliance-sharepoint-01",
  "sourceType": "SHAREPOINT",
  "domainId": "COMPLIANCE",
  "cellId": "CELL_A",
  "knowledgeBaseId": "compliance-kb",
  "syncMode": "INCREMENTAL",
  "classification": "RESTRICTED",
  "credentialReference": "approved-secret-reference",
  "pipelineProfile": "policy-document-v3",
  "aclSyncRequired": true,
  "status": "PROPOSED"
}
```

Registry responsibilities: approved repository/folder scope, domain/KB ownership, credential refs, sync strategy, classification, parser/chunking/embedding profiles, retention, permitted region, ingestion throughput, approval. Arbitrary Drive or SharePoint URL not automatically approved enterprise source.

## 6. Unified connector interface — LLD

```mermaid
classDiagram
    class KnowledgeSourceConnector {
        +discover(cursor) ChangePage
        +fetchContent(sourceObjectId, revision) Content
        +fetchPermissions(sourceObjectId) PermissionSnapshot
        +capabilities() ConnectorCapabilities
    }
    KnowledgeSourceConnector <|.. SharePointConnector
    KnowledgeSourceConnector <|.. GoogleDriveConnector
    KnowledgeSourceConnector <|.. FileUploadConnector
    KnowledgeSourceConnector <|.. DatabaseConnector
    KnowledgeSourceConnector <|.. CRMConnector
```

```java
public interface KnowledgeSourceConnector {
    ChangePage discover(ConnectorContext context, String cursor);
    SourceContent fetchContent(
        ConnectorContext context, SourceObjectReference reference
    );
    PermissionSnapshot fetchPermissions(
        ConnectorContext context, String sourceObjectId
    );
    ConnectorCapabilities capabilities();
}
```

| Normalized change | Meaning |
|---|---|
| CREATED | New object |
| UPDATED | Content or metadata changed |
| ACL_CHANGED | Effective permissions changed |
| MOVED | Parent/location changed |
| DELETED | Confirmed source deletion |
| ACCESS_LOST | Cannot establish connector access |

ACCESS_LOST distinct from DELETED; may need serving block even when source not deleted.

## 7. PDF, Word, Excel and other formats

| Format | Candidate parser/mechanism | Considerations |
|---|---|---|
| PDF | PDFBox, Apache Tika | Pages/headings/reading order |
| Scanned PDF | Approved OCR | Confidence/tables/handwriting |
| DOCX | Apache POI/Tika | Headings, paragraphs, comments |
| XLSX | Apache POI/openpyxl | Sheets, formulas, cell refs |
| CSV | Schema-aware streaming parser | Encoding/headers/quoting |
| PPTX | POI/approved parser | Slide titles/text/diagram |
| HTML | Controlled HTML parser | Main content, unsafe markup |
| TXT/Markdown | Text parser | Sections/language |

Common normalization interface with format-specific adapters. Extension not proof of type. Validate signatures, limits and untrusted uploads; OWASP file upload guidance recommends defense in depth beyond client metadata.

## 8. SharePoint ingestion architecture

Compliance 50,000 policies: downloading all every five minutes wasteful. Microsoft Graph drive delta supports pagination, continuation and deletions.

```mermaid
sequenceDiagram
    participant S as SharePoint
    participant C as Domain Connector
    participant DB as Metadata PostgreSQL
    participant K as Kafka
    participant W as Ingestion Workers
    C->>DB: Read committed delta cursor
    C->>S: Request approved drive changes
    S-->>C: Changed objects + continuation
    C->>DB: Persist changes and outbox transactionally
    DB-->>C: Commit checkpoint
    DB-->>K: Publish outbox events
    K->>W: Process affected documents
    C->>S: Continue using committed cursor
```

Initial: approved application/delegated identity, approved sites/libraries only, discover files/folders/stable IDs, acquire content and permission version, persist change+cursor, async processing, reconciliation. Incremental: durable continuation/delta link, reconcile updates/deletes/moves, refresh inherited ACLs, honor throttling, controlled resync on invalid cursor. Content delta is not guaranteed complete instantaneous effective-permission inventory; separate ACL reconciliation and authoritative enforcement.

## 9. Google Drive ingestion architecture

Drive changes API page tokens and change lists support incremental sync.

```mermaid
flowchart TB
    A["Approved Drive connector"] --> B["Read durable cursor"]
    B --> C["Fetch change page"]
    C --> D{"Change type"}
    D -->|Content| E["Fetch permitted revision"]
    D -->|Permissions| F["Refresh effective ACL"]
    D -->|"Removed or inaccessible"| G["Block and reconcile"]
    E --> H["Persist events and next cursor"]
    F --> H
    G --> H
    H --> I["Kafka workers"]
```

Stable IDs not names; approved shared drives; native Workspace export vs file download; preserve owner/inherited permissions; handle moves, shortcuts, lost access; least privilege; commit cursor only after durable change capture. Both SharePoint/Drive implement normalized contract.

## 10. Database ingestion using CDC

Risk approved methodology records and Feedback surveys in DBs. Change Data Capture avoids full scans.

```mermaid
flowchart LR
    DB["Approved source DB"] --> LOG["Transaction log / logical stream"]
    LOG --> CDC["CDC connector e.g. Debezium"]
    CDC --> K["Kafka"]
    K --> T["Schema-aware transform"]
    T --> C["Classification and authorization"]
    C --> I["Knowledge ingestion"]
    I --> IDX["Published index"]
```

| Problem | Design |
|---|---|
| Initial dataset | Consistent snapshot with change position |
| Incremental | Approved transaction-log capture |
| Out-of-order | Source revision/sequence comparison |
| Deletes | Explicit tombstone handling |
| Schema changes | Versioned mappings/compatibility |
| Sensitive columns | Field allowlist/minimization |
| Outage | Durable offset/recovery/reconciliation |

Live balances, exposures and transaction status normally authoritative API via G03, not stale RAG copy.

## 11. Full sync vs incremental sync vs CDC

| Approach | Use | Challenge |
|---|---|---|
| Full sync | Onboarding/reconciliation | High cost |
| Incremental API | SharePoint, Drive, CRM | Cursors |
| Webhook | Wake-up signal | Duplicate/missing notifications |
| CDC | DB changes | Offsets/schema |
| Scheduled batch | Feedback/reporting | Freshness delay |

```mermaid
flowchart TD
    A["Onboard"] --> B["Initial inventory/snapshot"]
    B --> C["Durable checkpoint"]
    C --> D["Incremental changes"]
    D --> E["Periodic reconciliation"]
    E --> F{"Missing changes or invalid cursor?"}
    F -->|Yes| G["Controlled resync"]
    F -->|No| D
    G --> C
```

Webhook signal, not source of truth. Reconciliation detects lost notifications and mapping issues.

# Part C — Event-driven ingestion, concurrency and consistency

## 12. Complete ingestion pipeline

```mermaid
flowchart TB
    A["Discover source change"] --> B["Validate source + ownership"]
    B --> C["Acquire exact revision"]
    C --> D["Quarantine"]
    D --> E["Malware + format checks"]
    E --> F["Sandbox parse/OCR"]
    F --> G["Normalize + provenance"]
    G --> H["Classification + ACL"]
    H --> I["Structure-aware chunk"]
    I --> J["Approved embedding"]
    J --> K["Staging lexical/vector"]
    K --> L["Completeness, ACL, quality validation"]
    L --> M{"Eligible publication?"}
    M -->|Yes| N["Activate approved version"]
    M -->|No| O["Quarantine/retry/review"]
    N --> P["G02 authorized retrieval"]
```

Every stage defines input/output/version/retry/failure; parse success not embedding success, embedding success not publication. Only fully validated versions serve.

## 13. Kafka topic architecture

Retain V5.05 events, extend lifecycle.

| Event | Purpose |
|---|---|
| rag.document.discovered.v1 | Source captured |
| rag.document.parsed.v1 | Normalized |
| rag.document.chunked.v1 | Manifest |
| rag.document.embedded.v1 | Embedded |
| rag.document.indexed.v1 | Staging verification |
| rag.document.published.v1 | Eligible serving |
| rag.document.acl-changed.v1 | Permission change |
| rag.document.deleted.v1 | Deletion initiated |
| rag.ingestion.failed.v1 | Failure |
| rag.document.purge-completed.v1 | Proposed purge confirmation |
| rag.index-generation.ready.v1 | Proposed migration milestone |

```json
{
  "eventId": "evt-000812",
  "eventType": "rag.document.discovered.v1",
  "schemaVersion": 1,
  "cellId": "CELL_A",
  "domainId": "COMPLIANCE",
  "knowledgeBaseId": "compliance-kb",
  "documentId": "doc-123",
  "sourceVersion": 12,
  "aclVersion": 8,
  "pipelineRevision": 3,
  "contentReference": "opaque-quarantine-reference",
  "correlationId": "ingestion-job-201",
  "occurredAt": "2026-12-20T08:00:00Z"
}
```

Topic names cell/domain-scoped. Partition key tenantId + knowledgeBaseId + documentId. Order within partition not across topics/stages. Opaque references, no full confidential payload in Kafka.

## 14. Transactional Outbox Pattern

DB commit succeeds but service crashes before Kafka publish → document never ingested. Outbox event and metadata same local transaction.

```mermaid
sequenceDiagram
    participant C as Connector
    participant S as Ingestion Service
    participant DB as PostgreSQL
    participant D as Outbox / CDC Relay
    participant K as Kafka
    participant W as Worker
    C->>S: Discover source revision
    S->>DB: Begin transaction
    S->>DB: Upsert document / ingestion job
    S->>DB: Insert outbox
    S->>DB: Persist source checkpoint
    S->>DB: Commit
    DB-->>D: Capture committed event
    D->>K: Publish with stable key
    K->>W: Consume and process
```

Debezium outbox relay candidate. Aggregate identifier message key. Does not guarantee all external writes exactly once, need idempotency/reconciliation.

## 15. Idempotent document ingestion

Three duplicate discovery events shouldn't create duplicate docs, embeddings, index records or costs.

| Stage | Idempotency identity |
|---|---|
| Source | KB + connector + external object ID |
| Version | Document + source revision |
| Job | Version + pipeline revision |
| Stage | Job + stage |
| Event | Event ID |
| Chunk | Version + chunking profile + ordinal |
| Embedding | Authorized scope + hash + model revision |
| Search write | Generation + chunk ID |

Hash alone not global document identity; identical content can differ ACL/owner/retention.

| Event | Source revision | Outcome |
|---|---:|---|
| E1 | 12 | New job |
| E1 again | 12 | Duplicate |
| E2 | 12 | Reconcile existing |
| E3 | 13 | Newer |
| E4 delayed | 11 | Obsolete; no overwrite |

Failed job may need resume, not permanently skip repeat.

## 16. Document lifecycle state machine

```mermaid
stateDiagram-v2
    [*] --> Discovered
    Discovered --> Acquired
    Acquired --> Quarantined
    Quarantined --> Validated
    Validated --> Parsed
    Parsed --> Classified
    Classified --> Chunked
    Chunked --> Embedded
    Embedded --> Indexed
    Indexed --> ReadyForPublication
    ReadyForPublication --> Active
    Active --> Superseded
    Active --> Blocked
    Superseded --> Blocked
    Blocked --> PurgePending
    PurgePending --> Purged
    Quarantined --> Rejected
    Parsed --> Failed
    Embedded --> Failed
    Indexed --> Failed
    Failed --> Validated: authorized retry
```

Separate job vs serving states in production. V12 ACTIVE, V13 PROCESSING, V13 fails → V12 remains eligible only if still current/approved/authorized. If source withdraws V12, block immediately regardless V13.

## 17. Concurrent updates and fencing

```mermaid
sequenceDiagram
    participant S as Source
    participant W1 as Worker 1
    participant W2 as Worker 2
    participant D as Lifecycle DB
    S->>W1: Revision 12
    S->>W2: Revision 13
    W2->>D: Publish revision 13
    W1->>D: Publish revision 12
    D-->>W1: Reject obsolete revision
```

Monotonic internal revision, optimistic locking/CAS, lease+fencing, immutable version records, authoritative publication pointer. Source ETags/tokens may be opaque, never sort lexically; durable discovery order plus authoritative source reconciliation. Stale worker can't overwrite/reactivate newer version.

## 18. Retry, Dead Letter Queue and reconciliation

| Failure | Policy |
|---|---|
| Source timeout | Bounded exponential backoff |
| Rate limit | Honor retry instructions, reduce concurrency |
| Temporary embedding failure | Budgeted retry |
| Malformed document | Quarantine |
| Missing ACL | Block/resolve |
| Unsupported MIME | Reject/approved review |
| Corrupt index write | Idempotent retry/reconcile |
| Obsolete revision | Safe discard with audit |
| Permanent unauthorized | Pause connector/alert |

DLQ safe metadata and opaque reference only. Reconciliation inspects stuck jobs, expired leases, missing events, abnormal chunk counts, missing embeddings, inconsistent index/metadata, invalid ACL, cleanup pending. Retries transient; reconciliation uncertain/inconsistent state.

# Part D — Document processing and normalization

## 19. Secure document acquisition and quarantine

```mermaid
flowchart TD
    U["Approved upload / connector"] --> A["Validate domain/source scope"]
    A --> Q["Quarantine"]
    Q --> T["Type and content validation"]
    T --> M["Malware/sandbox inspection"]
    M --> D{"Safe and supported?"}
    D -->|Yes| P["Isolated parser"]
    D -->|No| X["Reject/quarantine review"]
    P --> N["Normalized document"]
```

Max file/decompressed size/archive nesting; signature check; macro/active-content restrictions; parser CPU/memory/deadline; no arbitrary outbound network; scoped object-store credentials; password-protected file policy; restricted quarantine; source retention. Malicious PDF/XLSX must not execute code, fetch arbitrary URLs or consume unlimited resources.

## 20. OCR pipeline for scanned documents

Scanned legacy Compliance PDFs have no reliable text layer.

```mermaid
flowchart LR
    PDF["Scanned PDF"] --> IMG["Render approved pages"]
    IMG --> PRE["Deskew / cleanup"]
    PRE --> OCR["Approved OCR"]
    OCR --> LAYOUT["Layout/table reconstruction"]
    LAYOUT --> CONF{"Quality sufficient?"}
    CONF -->|Yes| N["Normalized"]
    CONF -->|No| H["Review/quarantine"]
```

| OCR candidate | Use |
|---|---|
| Tesseract | Controlled local |
| AWS Textract | Approved AWS managed |
| Azure AI Document Intelligence | Approved Azure managed |
| Specialized OCR/layout | Tables/multilingual |

Select by tested quality, language, table accuracy, residency/confidentiality/cost. External OCR not automatically allowed for Protection. Evaluate CER/WER, table cell accuracy, reading order, critical numeric fields. Confidence alone not proof of financial/regulatory correctness.

## 21. Normalized enterprise document model

```json
{
  "documentId": "doc-123",
  "sourceVersion": 12,
  "title": "Illustrative KYC Procedure",
  "language": "en",
  "contentHash": "sha256-content-reference",
  "classification": "RESTRICTED",
  "aclVersion": 8,
  "sections": [
    {
      "sectionId": "section-4-2",
      "heading": "Customer Verification",
      "page": 14,
      "contentType": "PARAGRAPH",
      "text": "Authorized reference passage...",
      "sourceOffset": {"start": 1000, "end": 1032}
    }
  ]
}
```

Offsets illustrative. Parser format complexity encapsulate; downstream chunk/classification/embedding/citation share model; preserve source and ACL metadata.

## 22. Excel and financial table processing

| Counterparty | Category | Exposure unit | Value |
|---|---|---|---:|
| Entity A | Corporate | USD million | 25 |
| Entity B | Financial | USD million | 40 |

Illustrative data. Incorrect flattened text "Entity A Corporate 25". Correct context:

```text
Workbook: Risk Methodology Example
Sheet: Exposure Summary
Row: 2
Counterparty: Entity A
Category: Corporate
Exposure value: 25
Unit: USD million
```

Header association, merged cells, currencies/units, hidden sheets/rows, approved formula handling, cached vs recalculated values, dates, row/cell permissions, multi-sheet relationships. Never execute untrusted macros/formulas. Exact calculations via deterministic approved computation/SQL/MCP, RAG for methodology/definitions.

## 23. Chunking architecture and strategy selection

V5.05 default 500 tokens/100 overlap; configurable by document type.

| Type | Strategy |
|---|---|
| Regulatory policy | Section |
| Legal | Clause |
| Word manual | Hierarchical headings |
| XLSX | Table/row group |
| Feedback | Record |
| FAQ | Q&A pair |
| Article | Recursive/semantic |
| Scans | Layout after OCR |

```mermaid
flowchart TD
    DOC["Normalized doc"] --> ACL["Split by security boundary"]
    ACL --> S["Approved profile"]
    S --> CH["Meaningful chunks"]
    CH --> META["Attach source/section/ACL/version"]
    META --> MAN["Immutable manifest"]
    MAN --> EMB["Embedding pipeline"]
```

Portable calculator: nonempty document T tokens; chunk C; overlap O; 0 ≤ O < C.
- If T ≤ C, N=1; otherwise N=1+ceil((T−C)/(C−O)).
- Embedding input tokens = T+(N−1)×O.

| T | C | O | Chunks | Embedding tokens |
|---:|---:|---:|---:|---:|
| 5,000 | 500 | 100 | 13 | 6,200 |
| 2,000 | 500 | 100 | 5 | 2,400 |
| 5,000 | 500 | 0 | 10 | 5,000 |
| 10,000 | 500 | 100 | 25 | 12,400 |
| 30,000 | 1,000 | 200 | 38 | 37,400 |

Interactive ranges T=1,000–30,000, C=200–1,000, O=0–min(300,C−50). Fixed-window approximation only. Never overlap incompatible ACL/classification boundaries; parent-child expansion independently authorized.

## 24. Embedding pipeline and deduplication

```mermaid
flowchart TB
    CH["Chunk manifest"] --> VAL["Validate classification and ACL"]
    VAL --> M["Approved embedding profile"]
    M --> HASH["Permission-scoped hash"]
    HASH --> CACHE{"Compatible reusable embedding?"}
    CACHE -->|Yes| REUSE["Reuse approved"]
    CACHE -->|No| BATCH["Bounded batches"]
    BATCH --> END["Approved model endpoint"]
    END --> VALID["Dimension/response validation"]
    REUSE --> IDX["Version-specific index"]
    VALID --> IDX
```

| Field | Example |
|---|---|
| Model | enterprise-embedding-v1 |
| Revision | 3 |
| Dimensions | 768 |
| Numeric format | float32 |
| Chunk profile | policy-chunk-v3 |
| Similarity | Cosine |
| Location | Approved region |
| Sensitivity | Registry-controlled |

Model change requires compatible new generation even if doc unchanged. Hash dedup only safely within approved scope. Reuse vectors if policy permits, but retain source-specific IDs/ACL/lineage/citations/deletion responsibilities.

# Part E — ACL synchronization and document lifecycle

## 25. Source permissions and enterprise identity mapping

```mermaid
flowchart LR
    S["Source users/groups/ownership/inheritance"] --> M["Identity mapping"]
    I["Enterprise IdP + entitlements"] --> M
    M --> P["Effective resource policy"]
    P --> ACL["Versioned ACL"]
    ACL --> IDX["Permission-aware index"]
    P --> G2["Authoritative G02 validation"]
```

| Source permission | Enterprise mapping |
|---|---|
| SharePoint Compliance Readers | Approved Compliance group |
| Risk workspace | Risk identity + portfolio scope |
| Protection investigation folder | Restricted investigation role |
| Enterprise KB | Eligible employees |

Group names collide; immutable namespace-qualified IDs, not display names. Mapping failure must never publicize.

## 26. ACL synchronization vs content synchronization

Content version 12, ACL 8→9 on access revocation; generally no re-embed.

| Change | Action |
|---|---|
| Content | Parse/chunk/embed affected |
| Classification | Revalidate handling/model |
| ACL | Enforce current access/update metadata |
| Title | Metadata, re-embed if title embedded |
| Move | Evaluate inherited ACL/locator |
| Delete | Block, invalidate, purge workflow |

```mermaid
sequenceDiagram
    participant S as Authoritative source / access system
    participant C as ACL Synchronizer
    participant P as Policy Service
    participant I as Index
    participant G as G02
    S-->>C: Permission change discovered
    C->>P: Update effective policy revision
    P->>P: Commit deny or revision
    C->>I: Refresh indexed ACL
    G->>P: Revalidate before disclosure
    P-->>G: Allow / deny currently
```

Revocation can precede notification; protected retrieval must establish sufficiently current authoritative permissions. Kafka sync alone can't promise instantaneous revocation.

## 27. Document versioning — immutable knowledge history

```mermaid
flowchart LR
    V1["V1 Jan–Jun 2025 historical"] --> V2["V2 Jul–Dec 2025 historical"]
    V2 --> V3["V3 Jan 2026 onward current"]
    V3 -.-> V4["V4 proposed draft"]
```

| Version | Effective period | Eligibility |
|---|---|---|
| 1 | Jan–Jun 2025 | Superseded |
| 2 | Jul–Dec 2025 | Authorized historical only |
| 3 | Jan 2026 onward | Illustrative active |
| 4 | Proposed future | Not binding until approval |

Independent source revision, internal version, hash, ACL revision, effective period, approval, pipeline, embedding revision, index generation. Don't blindly overwrite history; immutable does not mean unlimited retention, legal/privacy/records deletion policy applies.

## 28. Atomic visibility and document publication

100 expected chunks, 80 written, indexing fails. Not a published version.

```mermaid
flowchart TB
    A["V13 staged"] --> B["Expected manifest: 100"]
    B --> C["Idempotent lexical + vector writes"]
    C --> D["Verify all expected records and metadata"]
    D --> E{"Complete and currently eligible?"}
    E -->|No| F["Unpublished; reconcile"]
    E -->|Yes| G["Transactional publication pointer"]
    G --> H["G02 eligible version enforcement"]
```

No assumed distributed atomic transaction with search DB. Immutable stage, verify exact manifest and eligibility, commit authoritative pointer, G02 enforces current eligible published versions, reconcile uncertain outcomes. Previous only if still eligible. Staging records never leak before activation.

## 29. Document deletion and right-to-erasure workflow

Deletion more than DELETE FROM document; multiple derivatives.

```mermaid
flowchart TB
    D["Authorized delete / source deletion"] --> T["Authoritative tombstone or deny"]
    T --> B["Block new evidence and citation access"]
    B --> K["Deletion workflow"]
    K --> O["Original content under retention"]
    K --> N["Normalized content"]
    K --> C["Chunks"]
    K --> V["Vectors and lexical"]
    K --> CA["Caches and evidence refs"]
    K --> CP["Checkpoints and derived stores"]
    O --> VERIFY["Verify outcomes"]
    N --> VERIFY
    C --> VERIFY
    V --> VERIFY
    CA --> VERIFY
    CP --> VERIFY
    VERIFY --> A["Audit purge or hold"]
```

| Stage | Responsibility |
|---|---|
| Block | Prevent new serving |
| Propagate | Invalidate refs/cache |
| Purge | Eligible copies/derivatives |
| Retain under hold | Required restricted preservation |
| Verify | Confirm cleanup or exception |
| Recover safely | Apply deletion ledger before restore |

Already delivered information can't always be recalled. Provider retention, backups, audit, conversations and legal holds need governance. Exact statutory requirements depend on jurisdiction; legal/privacy approval.

## 30. Re-indexing and embedding migration

V1 5M vectors → V2.

```mermaid
flowchart LR
    A["Active V1"] --> B["Create staging V2"]
    B --> C["Backfill eligible docs"]
    C --> D["Catch up changes"]
    D --> E["Apply ACL + deletion"]
    E --> F["Completeness, quality, security eval"]
    F --> G["Canary V2"]
    G --> H["Activate V2 manifest"]
    H --> I["Retire V1 under policy"]
    G -->|Failure| A
```

| Change | Scope |
|---|---|
| One doc update | Affected chunks/doc |
| ACL | Metadata normally no re-embed |
| Chunk profile | Affected KB/profile |
| Model revision | Compatible new generation |
| Index mapping | Backend-specific migration |
| Invalid source mapping | Resync/re-index |

Blue-green temporary double storage/processing. Rollback never restores revoked access/deleted content.

# Part F — Principal Architect-level LLD

## 31. Java Spring Boot ingestion service architecture

```mermaid
flowchart TB
    API["Onboarding/ingestion API"] --> IS["IngestionJobService"]
    IS --> CR["ConnectorRegistry"]
    IS --> JR["JobRepository"]
    IS --> OUT["OutboxRepository"]
    K["Kafka events"] --> CON["Stage Consumer"]
    CON --> ORCH["Pipeline Coordinator"]
    ORCH --> SCAN["Security Scanner"]
    ORCH --> PARSE["Parser Adapter"]
    ORCH --> OCR["OCR Client"]
    ORCH --> ACL["ACL Synchronizer"]
    ORCH --> CH["Chunking Service"]
    ORCH --> EMB["Embedding Service"]
    ORCH --> IDX["Index Writer"]
    ORCH --> PUB["Publication Service"]
    ORCH --> STATE["Lifecycle Repository"]
    REC["Reconciliation Scheduler"] --> STATE
    REC --> ORCH
```

```text
com.bank.ai.knowledge
├── api
├── application
│   ├── ingestion
│   ├── lifecycle
│   └── publication
├── connector
│   ├── sharepoint
│   ├── googledrive
│   ├── fileupload
│   └── cdc
├── processing
│   ├── quarantine
│   ├── scanner
│   ├── parser
│   ├── ocr
│   ├── normalization
│   └── chunking
├── authorization
├── embedding
├── indexing
├── messaging
├── persistence
├── reconciliation
└── observability
```

No microservice per stage mandatory. Modular Java coordination, independently scaled deployments where isolation/throughput/technology/failure requires.

## 32. Java — Transactional discovery and outbox

```java
@Service
@RequiredArgsConstructor
public class DocumentDiscoveryService {
    private final DocumentRepository documents;
    private final IngestionJobRepository jobs;
    private final OutboxRepository outbox;

    @Transactional
    public UUID register(
            TrustedSourceContext context,
            SourceChange change) {
        var document = documents.resolveOrCreate(
            context.knowledgeBaseId(),
            context.sourceId(),
            change.externalObjectId()
        );
        var result = jobs.findOrCreate(
            document.getId(),
            change.sourceRevision(),
            context.pipelineRevision()
        );
        if (result.created()) {
            outbox.save(
                OutboxEvent.documentDiscovered(
                    document, result.job(), change
                )
            );
        }
        return result.job().getId();
    }
}
```

Conceptual. Concurrency-safe findOrCreate uniqueness/conflict, current owner/registration, KB/source scope, checkpoint capture in coordinated durable transaction (omitted here), failed job reconcile, don't hold transactions during embedding/index calls.

## 33. Java — Kafka consumer and idempotent stage execution

```java
@Component
@RequiredArgsConstructor
public class DocumentStageConsumer {
    private final StageClaimService claims;
    private final PipelineStageExecutor executor;
    private final StageCompletionService completion;

    @KafkaListener(topics = "rag.document.discovered.v1")
    public void consume(DocumentDiscovered event) {
        var claim = claims.acquire(
            event.jobId(), "ACQUIRE_CONTENT", event.eventId()
        );
        if (!claim.acquired()) {
            return;
        }
        try {
            var result = executor.execute(
                event, claim.fencingToken()
            );
            completion.complete(claim, result);
        } catch (Exception ex) {
            completion.recordFailure(claim, classifyFailure(ex));
            throw ex;
        }
    }
}
```

Supporting classes/ack behavior omitted. Durable claims, lease/fencing, bounded external op, durable result+outbox, safe Kafka acknowledgement, failure-classified retry/DLQ. Duplicate with valid existing claim can skip only with durable abandoned-claim recovery.

## 34. Spring AI integration for document processing

Spring AI ETL reads/transforms/loads docs, token-based splitter. Use as building block inside approved lifecycle.

```java
@Service
@RequiredArgsConstructor
public class EmbeddingStage {
    private final ApprovedEmbeddingClient embeddings;
    private final StagingIndexWriter indexWriter;

    public StageResult process(
            TrustedIngestionContext context,
            ChunkManifest manifest) {
        var chunks = manifest.authorizedChunks();
        var vectors = embeddings.embed(
            context.embeddingProfile(), chunks
        );
        validateCompatibleDimensions(
            vectors, context.embeddingProfile()
        );
        return indexWriter.stage(
            context.indexGeneration(), chunks, vectors
        );
    }
}
```

Don't directly vectorStore.add every upload: need stable source, authorization/classification, immutable revisions, idempotency, eligible model, staging/publication, lexical index consistency, deletion/migration. Approved model access path consistent with G04 governance.

## 35. Python processing workers

Useful for OCR, spreadsheets, layout, scientific transforms, specialized parser.

```python
from openpyxl import load_workbook

def normalize_approved_workbook(path):
    workbook = load_workbook(
        path, read_only=True, data_only=False
    )
    try:
        for sheet in workbook.worksheets:
            if sheet.sheet_state != "visible":
                continue
            for row_number, row in enumerate(
                sheet.iter_rows(), start=1
            ):
                yield {
                    "sheet": sheet.title,
                    "row": row_number,
                    "cells": [
                        {
                            "column": cell.column,
                            "value": cell.value,
                            "is_formula": cell.data_type == "f"
                        }
                        for cell in row
                    ]
                }
    finally:
        workbook.close()
```

Illustrative isolated already-scanned authorized file. Production resource limits, date serialization, empty-cell handling, source permissions, error handling, sensitive-field transforms; formula strings data, not execute. Hidden sheets policy not mere blanket trust.

| Java | Python |
|---|---|
| Source/job lifecycle | Specialized parse |
| Enterprise security | OCR/layout |
| Transactional metadata | XLSX |
| Kafka coordination | Extraction |
| Approval/publication | Optional transformations |
| G02/G04 integration | Controlled tasks |

LangGraph not required for deterministic ETL; ordinary durable orchestration simpler. Selective LangGraph remains for complex execution workflows under ADR-008.

## 36. PostgreSQL database design

V5.05 base: knowledge_base, document, document_version, document_acl, chunk, index_generation, indexed_chunk, ingestion_job. Extend checkpoint/outbox/stage/publish/delete.

```mermaid
erDiagram
    KNOWLEDGE_BASE ||--o{ CONTENT_SOURCE : registers
    CONTENT_SOURCE ||--o{ SOURCE_CHECKPOINT : maintains
    KNOWLEDGE_BASE ||--o{ DOCUMENT : owns
    DOCUMENT ||--o{ DOCUMENT_VERSION : has
    DOCUMENT ||--o{ DOCUMENT_ACL : protects
    DOCUMENT_VERSION ||--o{ CHUNK : contains
    DOCUMENT_VERSION ||--o{ INGESTION_JOB : processed_by
    INGESTION_JOB ||--o{ STAGE_EXECUTION : runs
    INGESTION_JOB ||--o{ OUTBOX_EVENT : produces
    DOCUMENT ||--o| DOCUMENT_PUBLICATION : serves
    DOCUMENT ||--o{ DELETION_REQUEST : tracks
    INDEX_GENERATION ||--o{ INDEXED_CHUNK : contains
    CHUNK ||--o{ INDEXED_CHUNK : represented_as
```

### Source configuration and checkpoint

```sql
CREATE TABLE content_source (
    source_id UUID PRIMARY KEY,
    kb_id UUID NOT NULL REFERENCES knowledge_base(kb_id),
    source_type VARCHAR(40) NOT NULL,
    endpoint_reference TEXT NOT NULL,
    credential_reference TEXT NOT NULL,
    config_revision BIGINT NOT NULL,
    status VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE source_checkpoint (
    source_id UUID NOT NULL REFERENCES content_source(source_id),
    scope_id TEXT NOT NULL,
    checkpoint_reference TEXT,
    revision BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (source_id, scope_id)
);
```

Checkpoint sensitive operational metadata, protect it.

### Stage execution

```sql
CREATE TABLE stage_execution (
    job_id UUID NOT NULL REFERENCES ingestion_job(job_id),
    stage VARCHAR(50) NOT NULL,
    status VARCHAR(30) NOT NULL,
    attempt_count INT NOT NULL DEFAULT 0,
    fencing_token BIGINT NOT NULL DEFAULT 0,
    lease_expires_at TIMESTAMPTZ,
    output_reference TEXT,
    failure_code VARCHAR(100),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (job_id, stage)
);
```

### Transactional outbox

```sql
CREATE TABLE outbox_event (
    id UUID PRIMARY KEY,
    aggregatetype VARCHAR(100) NOT NULL,
    aggregateid TEXT NOT NULL,
    type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

Shape consistent with conceptual Debezium outbox subject to actual config.

### Publication pointer

```sql
CREATE TABLE document_publication (
    document_id UUID PRIMARY KEY REFERENCES document(document_id),
    version_id UUID NOT NULL REFERENCES document_version(version_id),
    publication_epoch BIGINT NOT NULL,
    acl_version BIGINT NOT NULL,
    status VARCHAR(30) NOT NULL,
    published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

Production enforce version belonging to selected doc via composite FK or equivalent constraint; compatible generation & lifecycle.

### Deletion ledger

```sql
CREATE TABLE deletion_request (
    deletion_id UUID PRIMARY KEY,
    document_id UUID NOT NULL REFERENCES document(document_id),
    reason_code VARCHAR(100) NOT NULL,
    deletion_epoch BIGINT NOT NULL,
    status VARCHAR(30) NOT NULL,
    requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    blocked_at TIMESTAMPTZ,
    purge_completed_at TIMESTAMPTZ,
    UNIQUE (document_id, deletion_epoch)
);
```

Ledger retention distinct from document, no deleted sensitive payload. DB cell/tenant/legal-entity scope, restricted roles, encryption, migrations, constraints, retention, volume-based partitioning, authoritative permission validation. Representative incremental DDL, not executed.

## 37. API contracts — Knowledge Management and Ingestion

G01, BFF, approved admins/V5.02 governance.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /v1/knowledge/sources | Propose source |
| GET | /v1/knowledge/sources/{id} | Authorized config/status |
| POST | /v1/knowledge/sources/{id}/sync | Governed sync |
| POST | /v1/knowledge/ingestion-jobs | Existing ingestion entry |
| GET | /v1/knowledge/ingestion-jobs/{id} | Status |
| POST | /v1/knowledge/ingestion-jobs/{id}/retry | Authorized retry |
| GET | /v1/knowledge/documents/{id}/versions | History |
| DELETE | /v1/knowledge/documents/{id} | Deletion |
| POST | /v1/knowledge/index-generations | Propose re-index |
| POST | /v1/knowledge/index-generations/{id}/activate | Approved activation |

```http
POST /v1/knowledge/ingestion-jobs
Content-Type: application/json
Idempotency-Key: ingestion-request-123
```

```json
{
  "sourceId": "approved-source-001",
  "knowledgeBaseId": "compliance-kb",
  "syncMode": "INCREMENTAL"
}
```

HTTP 202:

```json
{
  "jobId": "ingestion-job-201",
  "status": "ACCEPTED",
  "statusUrl": "/v1/knowledge/ingestion-jobs/ingestion-job-201"
}
```

ACCEPTED doesn't mean indexed. Authorize source/KB per request and job ownership on all operations.

| HTTP | Meaning |
|---|---|
| 400 | Invalid |
| 401 | Authentication |
| 403 | Unauthorized |
| 409 | Idempotency payload conflict/invalid state |
| 413 | Too large |
| 415 | Unsupported type |
| 429 | Quota exhausted |
| 503 | Safe capacity unavailable |

Deletion tracked blocked/purge pending/verified completion.

## 38. React Knowledge Administration Portal

Portable representation of illustrative UI (all sample data):

| Metric | Count |
|---|---:|
| Active documents | 24,800 |
| Processing | 120 |
| Quarantined | 15 |
| Failed jobs | 8 |

| Recent ingestion job | Stage | Illustrative progress |
|---|---|---:|
| KYC Policy – Revision 12.pdf | Published | 100% |
| Regulatory Guidelines.docx | Embedding | 75% |
| Policy Archive.pdf | OCR review | 35% |
| Compliance Procedures.xlsx | ACL mapping failed | 40% |

```mermaid
flowchart TB
    UI["React Knowledge Admin — Cell A Compliance"] --> BFF["Authorized BFF"]
    BFF --> SRC["Source management"]
    BFF --> JOB["Ingestion job status"]
    BFF --> VER["Version/ACL/quarantine review"]
    BFF --> DEL["Deletion and index generation approvals"]
    JOB --> OBS["Persisted stages and expected work"]
```

Source/KB management, secure upload, sync/freshness, history, quarantine, ACL review, retry/reconcile, deletion, generation comparison/approval, FinOps. Progress derive from persisted work, not arbitrary %. Use server state cache, bounded polling/authorized SSE.

```tsx
type IngestionJob = {
  jobId: string;
  documentId: string;
  sourceVersion: string;
  status:
    | "ACCEPTED"
    | "PROCESSING"
    | "READY_FOR_PUBLICATION"
    | "PUBLISHED"
    | "QUARANTINED"
    | "FAILED";
  currentStage: string;
  completedStages: number;
  totalStages: number;
  failureCode?: string;
};
```

UI hiding controls doesn't replace backend auth.

# Part G — Security, observability and evaluation

## 39. End-to-end security architecture

```mermaid
flowchart TB
    U["Authorized domain admin"] --> G1["G01 + BFF"]
    G1 --> RBAC["RBAC/ABAC + source approval"]
    RBAC --> C["Scoped connector"]
    C --> Q["Quarantine + scanning"]
    Q --> P["Sandbox parse"]
    P --> CL["Classification / ACL"]
    CL --> E["Approved embedding route"]
    E --> I["Isolated staging"]
    I --> A["Publication approval"]
    A --> G2["G02 doc-level enforcement"]
    G2 --> AUD["Protected audit/telemetry"]
```

| Layer | Controls |
|---|---|
| Onboard | Owner, approval, allowed endpoints |
| Connector | Scoped OAuth/workload identity, rotation |
| Acquire | TLS, integrity, egress |
| Quarantine | Malware/file validation |
| Parse | Sandbox/no arbitrary outbound |
| Normalize | Minimize/classify |
| Chunk | ACL/classification boundary |
| Embed | Approved model/residency |
| Store | Encryption/isolation/version lineage |
| Publish | Completeness/maker-checker |
| Retrieve | Current authorization/freshness |
| Delete | Immediate block/verified cleanup |
| Telemetry | Redaction/restricted audit |

Strongest control consistent trust-boundary enforcement, not single guardrail model.

## 40. Knowledge ingestion observability

```mermaid
flowchart LR
    S["Connectors"] --> O["OpenTelemetry instrumentation"]
    K["Kafka/workers"] --> O
    P["Parser/OCR"] --> O
    E["Embedding"] --> O
    I["Index/publication"] --> O
    O --> COL["Collectors"]
    COL --> M["Prometheus metrics"]
    COL --> T["Distributed traces"]
    COL --> L["Protected logs"]
    M --> D["Grafana and alerts"]
```

| Metric | Detects |
|---|---|
| Source sync lag | Stale knowledge |
| Kafka lag | Backlog |
| Oldest queued age | SLA risk |
| Docs/min | Throughput |
| Stage failures | Unhealthy component |
| OCR review rate | Extraction |
| Chunks/doc | Abnormality |
| Embedding tokens/sec | Saturation |
| Missing index records | Publication |
| ACL sync lag | Security freshness |
| Block-to-purge | Lifecycle |
| Cost/doc/domain | FinOps |

Low cardinality; no default raw document IDs, ACL group memberships, text in metric labels.

## 41. Knowledge ingestion quality evaluation

V5.05 retrieval and answer quality; V5.06 upstream correctness.

| Area | Evaluation |
|---|---|
| Source completeness | Expected vs discovered |
| File integrity | Version/checksum |
| Parser | Text/table/heading accuracy |
| OCR | WER/CER, critical fields |
| Chunk | Structure/relevance/boundary |
| Embedding | Profile/dimensions |
| Index | Expected vs verified chunks |
| ACL | Source permission vs effective policy |
| Temporal | Approved version/effective period |
| Deletion | Stale derivatives don't serve |
| Retrieval regression | Golden dataset recall/precision |

| Candidate metric | Target |
|---|---:|
| Valid docs successfully processed | ≥99% |
| Published manifest completeness | 100% |
| Required ACL mapping before publication | 100% |
| Successful unauthorized evidence disclosure | 0 tolerated |
| V5.05 Recall@10 | ≥90% |
| Citation correctness | ≥98% |

Proposed, agree scope/test data/approval. Critical regulatory accuracy may require deterministic validation/SME review beyond averages.

| Workload | Illustrative freshness objective |
|---|---|
| Critical policy | Within 15 min after eligible change captured |
| Support | Within 30 min |
| Feedback batch | Within 4 h |
| ACL restriction | Current authorizations, not ingestion SLA |

Not measured provider latency, not instantaneous detection.

# Part H — Scalability, capacity and cost planning

## 42. Enterprise ingestion capacity planning

V5.01 online 100K registered, 41.67 peak RPS unchanged. Separate ingestion workload.

| KB | Illustrative initial docs |
|---|---:|
| Compliance | 150,000 |
| Risk | 200,000 |
| Protection | 100,000 |
| Support | 200,000 |
| Feedback | 250,000 |
| Enterprise | 100,000 |
| Total | 1,000,000 |

| Parameter | Base |
|---|---:|
| Docs | 1M |
| Avg tokens/doc | 2,000 |
| Chunk size | 500 |
| Overlap | 100 |
| Approx chunks/doc | 5 |
| Embedding tokens/doc | 2,400 |
| Daily changes | 2% |
| Active window | 10 h |

Initial: 5M chunks, 2B raw tokens, 2.4B embedding input. Daily: 20K changed docs, 100K chunks, 48M embedding input (content changes requiring full processing; ACL-only not equivalent).

Portable workload calculator: D=docs, f=daily content change fraction, T=avg tokens, H=hours. N fixed-window using section 23 with C500/O100, B=T+(N−1)×100. Changed docs=round(Df); daily chunks=round(Df)×N; embedding tokens=round(Df)×B; avg TPM=ceil(tokens/(60H)).

| D | f | T | H | Docs/day | Chunks/day | Embed tokens/day | TPM |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1,000,000 | 2% | 2,000 | 10 | 20,000 | 100,000 | 48,000,000 | 80,000 |
| 1,000,000 | 5% | 2,000 | 10 | 50,000 | 250,000 | 120,000,000 | 200,000 |
| 1,000,000 | 2% | 5,000 | 10 | 20,000 | 260,000 | 124,000,000 | 206,667 |
| 10,000,000 | 2% | 2,000 | 24 | 200,000 | 1,000,000 | 480,000,000 | 333,334 |

Ranges D 100K–10M, f .5–20%, T 500–10K, H 1–24. Excludes retries/OCR/bursts/ACL-only/headroom. Backfill vs incremental separate quota/scheduling.

## 43. Backfill duration and worker sizing

Allocated sustained 200K TPM, target utilization 70% → effective 140K TPM. 2.4B/(140K×60)=285.7 h, 11.9 days continuous or 28.6 ten-hour windows. Embedding-stage theoretical time only.

| Allocated TPM | Effective @70% | Backfill h |
|---:|---:|---:|
| 100,000 | 70,000 | 571.4 |
| 200,000 | 140,000 | 285.7 |
| 500,000 | 350,000 | 114.3 |
| 1,000,000 | 700,000 | 57.1 |

Other limits: messages, batches, parser, indexing, retries, online budget. Parallel-stage example separate from TPM sizing:

| Stage | Docs/sec | Relative throughput bar (1 block = 2 docs/s) |
|---|---:|---|
| Source acquisition | 20 | ██████████ |
| Parsing | 10 | █████ |
| Chunking | 30 | ███████████████ |
| Embedding | 4 | ██ |
| Indexing | 8 | ████ |

Embedding bottleneck 4 docs/s. More connectors just deepen queue. Separate illustrative scenario, not equivalent to 140K TPM unless adjusted token/doc.

## 44. Kubernetes and queue-based autoscaling

```mermaid
flowchart TB
    subgraph CELL["Cell-local ingestion"]
        K1["Discovery queue"] --> W1["Connector workers"]
        W1 --> K2["Parse jobs"]
        K2 --> W2["Parser workers"]
        K2 --> W3["Isolated OCR workers"]
        W2 --> K3["Chunk/embed jobs"]
        W3 --> K3
        K3 --> W4["Embedding workers"]
        W4 --> K4["Index jobs"]
        K4 --> W5["Index writers"]
        W5 --> IDX["Staging"]
    end
    S["HPA / queue autoscaling"] -.-> W1
    S -.-> W2
    S -.-> W3
    S -.-> W4
    S -.-> W5
```

| Group | Scale signal |
|---|---|
| Connector | Jobs + API quota |
| Parse | Age, CPU/memory |
| OCR | Page throughput/backlog/resources |
| Embed | Tokens/quota/age |
| Index | Write pressure/backlog |
| Reconcile | Stuck/repair backlog |

KEDA or custom HPA candidates. Concurrency bounded by API rates, object bandwidth, model allocation, search writes, DB connections, domain budget, reserved online capacity. Isolate Protection/Feedback batch per V5.03.

## 45. Ingestion cost calculator and FinOps

```mermaid
flowchart TB
    C["Ingestion TCO"] --> F["Source API + transfer"]
    C --> P["Parsing compute"]
    C --> O["OCR pages"]
    C --> E["Embedding tokens"]
    C --> S["Object/index storage"]
    C --> M["Migration/re-index"]
    C --> A["Audit/security/recovery/ops"]
```

Hypothetical rates (not quotes): embeddings $0.02/million tokens, OCR $0.01/page, avg pages 5, OCR docs 10%.

| Initial one-million-document backfill | Calculation | USD |
|---|---|---:|
| Embedding | 2,400M tokens × $0.02 | 48 |
| OCR | 1M×10%×5×$0.01 | 5,000 |
| Subtotal | | 5,048 |

OCR dominates this scenario. Incremental 22 days×20K docs/day:

| Component | Monthly amount | USD |
|---|---:|---:|
| Changed docs | 440,000 | — |
| Embedding input | 1.056B tokens | 21.12 |
| OCR | 220,000 pages | 2,200 |
| Subtotal | | 2,221.12 |

Portable monthly variable cost calculator:
- M monthly docs, f OCR fraction, p pages/doc, o USD/page, e USD/million embed tokens.
- OCR=M×f×p×o.
- Embed=M×2,400/1,000,000×e.
- Total=OCR+Embed.

| M | f | p | o | e | OCR USD | Embed USD | Total USD |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 440,000 | 10% | 5 | .01 | .02 | 2,200 | 21.12 | 2,221.12 |
| 440,000 | 0% | 5 | .01 | .02 | 0 | 21.12 | 21.12 |
| 440,000 | 25% | 5 | .01 | .02 | 5,500 | 21.12 | 5,521.12 |
| 440,000 | 10% | 5 | .005 | .02 | 1,100 | 21.12 | 1,121.12 |
| 1,000,000 | 10% | 5 | .01 | .02 | 5,000 | 48 | 5,048 |

Ranges M20K–2M, f0–100%, p1–30, o.001–.05, e.01–.5; 2,400 tokens/doc, no reuse. Excludes parser compute, connector licenses, indexes/storage/replication, egress, backups, security/ops. Not all-in TCO.

Optimizations: incremental, scoped dedup, selective page OCR, ACL-only changes no unnecessary embedding, changed chunks when consistency permits, bounded batches, budgeted off-peak migration, domain/source allocation, storage retention, reconcile actual tokens/pages. Avoid double counting costs across V5 modules.

# Part I — Resilience, disaster recovery and production readiness

## 46. Major failure scenarios

| Failure | Proposed recovery |
|---|---|
| SharePoint unavailable | Durable cursor, retry policy |
| Drive cursor invalid | Controlled inventory resync |
| Credentials revoked | Pause, block if access freshness uncertain |
| Kafka down | Outbox, resume relay |
| Duplicate Kafka | Idempotent job/stage |
| Out-of-order revision | Reject stale publish |
| Worker crashes | Lease expiry/fence/resume/reconcile |
| Corrupt/malicious | Quarantine |
| OCR unavailable | Pause, approved alternative only |
| Embedding unavailable | Bounded retry/compatible approved alternative |
| Dimension mismatch | Reject incompatible indexing |
| Partial vector write | Unpublished; reconcile manifest |
| ACL mapping fail | Block protected publication |
| Deletion delayed | Current authorization/tombstone blocks |
| Re-index consumes capacity | Throttle, protect online |
| CP down | Valid local manifests/bounded lease |
| Protection cell down | Approved isolated recovery only |

Eventual consistency is no justification for disclosure. Never mark successful before lifecycle/completeness/security pass.

## 47. Disaster recovery and reconciliation architecture

```mermaid
flowchart TB
    subgraph Primary["Primary cell"]
        SRC["Approved inventory"]
        OBJ["Original + normalized content"]
        DB["Metadata, ACL, outbox, job state"]
        KAFKA["Kafka processing state"]
        IDX["Published search"]
    end
    SRC --> BACK["Approved backups/recovery metadata"]
    OBJ --> BACK
    DB --> BACK
    KAFKA --> BACK
    IDX --> BACK
    BACK --> DR["Approved DR"]
    DR --> D["Apply deletion ledger/revocations"]
    D --> C["Reconcile source/checkpoints"]
    C --> I["Restore/rebuild eligible indexes"]
    I --> V["Validate ACL/version/completeness"]
    V --> SERVE["Activate authorized retrieval"]
```

Order: trusted identities/config → restore metadata → reconcile blocked/deleted → authoritative current ACL → restore/rebuild eligible indexes → recover checkpoints/jobs → security/retrieval test → serve. Never restore stale vectors directly to searchable.

| Tier | V5.05 proposed retrieval RTO | RPO |
|---|---:|---:|
| Protection | 30 min | 5 min |
| Compliance/Risk | 1 h | 15 min |
| Support | 1 h | 15 min |
| Feedback batch | 4 h | 1 h |

Ingestion freshness/completion recovery may differ from retrieval restoration. All need approval/testing, current access not relaxed by RPO.

## 48. Architecture trade-offs and major challenges

| Decision | Benefit | Challenge |
|---|---|---|
| Event-driven | Independent scale | Eventual consistency |
| Outbox | Reliable DB/event | Persistence/reconcile |
| Cell pipelines | Isolation | More infra |
| Central connector governance | Consistency | Approval overhead |
| Incremental | Cost | Cursor/reconcile |
| Immutable versions | Audit/history | Storage/retention |
| ACL sync | Filtered retrieval | Revocation consistency |
| Staging | Completeness | Temp storage |
| Blue-green | Safe migration | Extra capacity |
| Python workers | Flexible extraction | Runtime ops |

Avoid microservice each stage, DB per file type, agents for deterministic ETL, unrestricted global credentials, daily full re-index, arbitrary public URL ingestion, unlimited OCR/embedding. Start modular deterministic pipeline, preserve cell boundaries.

## 49. Architecture Decision Records — V5.06

65 original proposed ADRs unchanged, elaboration of 26, no approvals.

| ADR | Decision | Status |
|---|---|---|
| ADR-001 | Federated enterprise AI platform | Proposed |
| ADR-002 | Centralized control plane | Proposed |
| ADR-003 | Cell-based execution architecture | Proposed |
| ADR-005 | Domain-isolated hybrid RAG | Proposed |
| ADR-008 | Spring AI + selective LangGraph | Proposed |
| ADR-010 | Zero-trust security | Proposed |
| ADR-011 | Multi-stage guardrails | Proposed |
| ADR-013 | Centralized AI observability | Proposed |
| ADR-014 | Domain-specific evaluation datasets | Proposed |
| ADR-017 | Event-driven knowledge ingestion | Proposed |
| ADR-018 | Multi-AZ resilience and disaster recovery | Proposed |
| ADR-021 | Control-plane failure independence | Proposed |
| ADR-024 | RAG ACL synchronization | Proposed |
| ADR-030 | Telemetry data protection | Proposed |
| ADR-031 | Distributed workflow recovery | Proposed |
| ADR-033 | Data residency and network egress | Proposed |
| ADR-034 | Hierarchical resource quotas | Proposed |
| ADR-041 | Independent batch execution | Proposed |
| ADR-042 | AI-specific autoscaling metrics | Proposed |
| ADR-045 | Department-level cost attribution | Proposed |
| ADR-048 | Backpressure and load shedding | Proposed |
| ADR-057 | Immutable execution manifests | Proposed |
| ADR-058 | Knowledge lifecycle and consistency | Proposed |
| ADR-059 | AI supply-chain security | Proposed |
| ADR-064 | Automated domain onboarding | Proposed |
| ADR-065 | Architecture simplification and unit economics | Proposed |

Especially ADR-017 + ADR-024 + ADR-058: events, current permissions and lifecycle consistency together.

## 50. Production acceptance criteria

Portable checklist; 0/21 verified in lesson. Progress = completed/21×100%; mark only with actual evidence.

### Source onboarding
- [ ] All connectors use approved source scopes and least-privileged credentials.
- [ ] Initial snapshot and incremental checkpoint recovery are validated.
- [ ] Source deletion, access loss, moves and inherited permission changes are reconciled.

### Ingestion consistency
- [ ] Duplicate events do not create duplicate document versions or index records.
- [ ] Transactional outbox and worker crash recovery are validated.
- [ ] Stale workers cannot publish older document revisions.
- [ ] Partially indexed versions remain unavailable for retrieval.

### Document processing
- [ ] PDF, Word, Excel and supported file formats pass parsing evaluation.
- [ ] OCR and table quality meet domain-approved thresholds.
- [ ] Chunking preserves source lineage, structure and security boundaries.
- [ ] Embedding model revision and vector dimensions are validated.

### Security and lifecycle
- [ ] Malicious files are quarantined and parser resource limits are tested.
- [ ] Missing or invalid ACL mapping blocks publication.
- [ ] Current authorization prevents disclosure after revocation.
- [ ] Deletion removes eligible derived data and protected recovery reapplies tombstones.
- [ ] Re-indexing and rollback never restore revoked permissions or deleted content.

### Operational readiness
- [ ] Ingestion backfill and incremental workloads meet tested capacity targets.
- [ ] Feedback and re-indexing cannot exhaust reserved online retrieval capacity.
- [ ] Observability, cost attribution, DLQ and reconciliation are validated.
- [ ] Disaster recovery and approved rollback procedures are exercised.
- [ ] Enterprise architecture, security, business and data governance approval obtained.

## 51. Proposed implementation roadmap — planning only

| Phase | Scope | Exit criteria |
|---|---|---|
| 1 | Source registry/governance | Approved ownership/scope |
| 2 | Connector framework | Durable checkpoints |
| 3 | Quarantine/processing | Secure normalization |
| 4 | Kafka/outbox/lifecycle | Idempotency/recovery |
| 5 | Chunk/embedding | Versioned profiles |
| 6 | ACL/publication | Protected evidence |
| 7 | Deletion/re-index | Lifecycle/rollback |
| 8 | Capacity/cost/resilience | Load/failure tests |
| 9 | Ops/governance | Formal authorization |

### Twelve practical architecture assignments
1. Design SharePoint incremental synchronization for Compliance.
2. Design Google Drive onboarding with scoped access.
3. Design database CDC for Feedback records.
4. Handle duplicate and delayed Kafka events.
5. Design a transactional outbox and connector checkpoint.
6. Design secure OCR processing for protected documents.
7. Normalize a multi-sheet financial workbook.
8. Handle a permission revocation during embedding.
9. Prevent publication of a partially indexed document.
10. Design a deletion workflow covering caches and backups.
11. Calculate backfill duration for 10 million documents.
12. Design a safe V1-to-V2 embedding-model migration.

Design exercises only, no implementation.

# Part J — Principal Architect interview preparation

## 52. Twenty English interview questions and answers

### Q1. What is an enterprise knowledge ingestion platform?
An enterprise knowledge ingestion platform securely acquires, processes, classifies, versions and publishes knowledge from multiple approved source systems. It maintains document provenance, access controls, lifecycle consistency and quality before making knowledge available for RAG retrieval.

### Q2. Why should ingestion and retrieval use separate runtime resources?
Ingestion is primarily throughput-oriented asynchronous processing, while retrieval is latency-sensitive online execution. Separating their worker pools, queues and quotas prevents document backfills, OCR or re-indexing from degrading interactive AI responses.

### Q3. How do you design a multi-source connector architecture?
Define a common connector interface for discovery, content acquisition, permissions and capabilities. Implement provider-specific adapters behind that interface. Normalize source changes into a common event contract while preserving stable source identity, versions, access scope and checkpoints.

### Q4. What is the difference between full synchronization and incremental synchronization?
Full synchronization enumerates and reconciles the complete source inventory. Incremental synchronization processes changes since a durable checkpoint. Incremental sync is more efficient for routine operations, while periodic reconciliation and controlled full sync help detect inconsistencies.

### Q5. What is Change Data Capture?
CDC captures changes from an approved database's transaction log or another supported mechanism instead of repeatedly scanning entire tables. It enables incremental processing of inserts, updates and deletes while requiring durable offsets, schema compatibility and downstream reconciliation.

### Q6. Why is the transactional outbox pattern important in ingestion?
It allows the service to persist business state and an outbound event in the same database transaction. This avoids losing an ingestion event after a successful database commit. The event relay and consumers must still support duplicate delivery and idempotent processing.

### Q7. How would you implement idempotent ingestion?
Use stable source identities, immutable document versions, unique ingestion job keys, stage-specific idempotency identifiers and deterministic index record IDs. Persist progress and reconcile uncertain external side effects rather than repeating expensive processing blindly.

### Q8. Does Kafka exactly-once semantics guarantee exactly-once ingestion?
No. Kafka's exactly-once capabilities do not automatically make writes to PostgreSQL, object storage, embedding endpoints or search indexes exactly once. End-to-end consistency requires idempotency, unique constraints, transactional state transitions and reconciliation.

### Q9. How do you handle out-of-order document updates?
Use authoritative source version semantics, durable discovery ordering where appropriate, optimistic concurrency control and fencing. Before publishing, verify that the candidate version is still eligible and has not been superseded, blocked or deleted.

### Q10. How do you securely process user-uploaded documents?
Validate authorization and supported content, store uploads in quarantine, scan for malicious files, restrict decompression and processing resources, and parse in isolated workers. Classify extracted content and validate permissions before embedding or indexing.

### Q11. Why is document normalization important?
Normalization creates a common representation from different formats while preserving structure, source references, table relationships, permissions and versions. This allows downstream chunking, embedding and indexing to remain independent of file-specific parsing details.

### Q12. How would you design OCR for enterprise RAG?
Detect pages that need OCR, use an approved processing environment, preserve document layout and table structure, evaluate extraction quality and route low-confidence or critical content to appropriate review. OCR output must be validated before publication.

### Q13. How do you chunk financial spreadsheets correctly?
Preserve workbook and sheet identity, headers, row relationships, units, formulas and permissions. Use schema-aware chunking rather than flattening the entire spreadsheet into text. Exact financial calculations should use deterministic approved computation.

### Q14. How do you avoid embedding a document again after an ACL change?
Separate content version from ACL version. When only permissions change, update authoritative policy and derived ACL metadata while preserving compatible embeddings. Reprocess content only if classification, processing eligibility or the embedding input actually changes.

### Q15. How do you ensure a partially indexed document is not retrieved?
Write immutable records to a staging generation, validate the expected chunk manifest and metadata, and activate an authoritative publication pointer only after required conditions pass. The RAG Gateway must enforce published-version eligibility.

### Q16. How do you implement secure document deletion in RAG?
Block new access through authoritative policy or a tombstone, then remove eligible original content, normalized content, chunks, embeddings, caches and other derivatives. Track retention and legal-hold exceptions, verify cleanup and reconcile restored backups with the deletion ledger.

### Q17. How do you migrate embedding models without downtime?
Build a compatible new index generation, backfill eligible documents, reconcile concurrent content and ACL changes, run completeness and retrieval evaluation, and activate through a controlled rollout. Rollback must respect current permissions and deletion requirements.

### Q18. How do you scale an enterprise document ingestion pipeline?
Scale connectors, ordinary parsers, OCR workers, embedding workers and index writers based on their respective queue age, throughput, resource requirements and downstream quotas. Use backpressure and isolate bulk workloads from online retrieval.

### Q19. How do you optimize ingestion cost?
Use incremental synchronization, permission-scoped deduplication, selective OCR, changed-content processing, compatible embedding reuse and bounded batching. Measure cost per successfully published document, allocate expenditure to domains and prevent expensive uncontrolled re-indexing.

### Q20. What makes an enterprise knowledge ingestion architecture production-ready?
Production readiness requires approved source ownership, secure connectors, isolated document processing, durable synchronization, idempotency, current ACL enforcement, versioned publication, reliable deletion, measurable quality, tested resilience, predictable costs and formal governance approval.

## 53. Final V5.06 architecture recommendation

```mermaid
flowchart TB
    S["PDF / Word / Excel / SharePoint / Drive / CDC / CRM"] --> C["Approved domain connectors"]
    C --> Q["Quarantine and secure acquisition"]
    C --> DB["PostgreSQL lifecycle state + outbox"]
    DB --> K["Kafka cell-scoped ingestion events"]
    K --> A["Cell A processing: Compliance + Risk"]
    K --> B["Cell B processing: Protection"]
    K --> CC["Cell C processing: Support + Feedback"]
    A --> PA["Parse / OCR / ACL / chunk / embed"]
    B --> PB["Isolated parse / OCR / ACL / chunk / embed"]
    CC --> PC["Interactive and batch worker pools"]
    Q -. "Authorized content references" .-> PA
    Q -.-> PB
    Q -.-> PC
    PA --> IA["Cell A staging indexes"]
    PB --> IB["Cell B staging index"]
    PC --> IC["Cell C staging indexes"]
    IA --> VA["Cell A validation and publication"]
    IB --> VB["Cell B validation and publication"]
    IC --> VC["Cell C validation and publication"]
    VA --> GA["Cell A G02"]
    VB --> GB["Cell B G02"]
    VC --> GC["Cell C G02"]
    E["Governed shared-KB ingestion"] --> SH["Enterprise KB"]
    SH --> GOV["Authorized shared retrieval"]
    GOV --> GA
    GOV --> GB
    GOV --> GC
    CP["Central Control Plane"] -. "Signed policies and profiles" .-> C
    CP -.-> A
    CP -.-> B
    CP -.-> CC
    ACL["Authoritative ACL and deletion controls"] -.-> VA
    ACL -.-> VB
    ACL -.-> VC
    ACL -.-> GA
    ACL -.-> GB
    ACL -.-> GC
    GA --> AI["Cell-local Spring AI / LangGraph with G04"]
    GB --> AI
    GC --> AI
    AI --> U["Verified response via BFF and React"]
```

Logical shared nodes represent consistently governed processing patterns; protected content stores, identities, jobs, authorization isolated per V5.

| Layer | Proposed technology |
|---|---|
| Admin | React + TypeScript |
| Coordination | Java Spring Boot |
| Authorization | Spring Security, OAuth2, RBAC/ABAC, workload identity |
| Connectors | Microsoft Graph, Drive API, approved repository APIs |
| CDC | Debezium candidate |
| Events | Kafka |
| Lifecycle | PostgreSQL |
| Quarantine/storage | Governed S3-compatible |
| Java parse | Tika, PDFBox, POI |
| Specialized | Python |
| OCR | Approved local/managed |
| Chunk/AI | Spring AI, specialized processors |
| Embedding | Approved profiles |
| Hybrid search | OpenSearch |
| Execution | Kubernetes |
| Observability | OpenTelemetry, Prometheus, Grafana |
| Evaluation | Golden datasets, SME review |

**Discover securely → Process idempotently → Preserve lineage → Synchronize permissions → Publish consistently → Retrieve authorized evidence → Delete reliably.**

Incorrect ingestion defeats best LLM/RAG. Production-oriented proposed blueprint, not production certification. Connector choices, schemas, code, sizing, hypothetical rates, quality/DR targets require validation/formal approval. No implementation, compilation, testing or deployment performed.

| Module | Status |
|---|---|
| V5.01 Complete Enterprise Master HLD | Referenced baseline, no separate page here |
| V5.02 Centralized Control Plane | Available under Problem |
| V5.03 Cell-Based Execution Architecture | Available under Problem |
| V5.04 API Gateway, BFF and Intelligent Routing | Available under Problem |
| V5.05 Federated RAG | Available under Problem |
| V5.06 Knowledge Ingestion and Document Lifecycle | Lesson complete |
| V5.07 Enterprise MCP Gateway and Tool Management | Recommended next |

### Official technical references retained from lesson

- Microsoft Graph driveItem delta: https://learn.microsoft.com/en-us/graph/api/driveitem-delta
- Microsoft Graph delta overview: https://learn.microsoft.com/en-us/graph/delta-query-overview
- Google Drive changes guide: https://developers.google.com/workspace/drive/api/guides/manage-changes
- Drive changes.list: https://developers.google.com/workspace/drive/api/reference/rest/v3/changes/list
- Debezium outbox event router: https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html
- Spring AI document transformers: https://docs.spring.io/spring-ai/reference/rag/etl/transformers.html
- Spring AI ETL pipeline: https://docs.spring.io/spring-ai/reference/1.0/api/etl-pipeline.html
- OWASP file upload: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html

Verify compatible versions and policies before implementation.
