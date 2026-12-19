## 1. Banking story: why a control plane is needed

Pehle kahani samjho: bank ke paanch departments ko ek hi AI chahiye, par har ek ke rules alag hain. Rules har app mein hardcode karoge to governance, cost aur audit bikhar jaate hain. Isliye ek control plane rules tay karta hai aur har cell unhe local par lagu karta hai. ||EN|| Start with the story: five bank departments want AI, each with different rules. Hardcoding rules in every app scatters governance, cost and audit. So a control plane sets the rules and each cell enforces them locally.

Imagine karo aap ek large bank mein Principal AI Solution Architect ho. Five teams ke goals different hain: ||EN|| Imagine you are a Principal AI Solution Architect at a large bank. Five teams have different goals:

| Department | AI responsibilities |
|---|---|
| Compliance | Regulatory policies, audit assistance |
| Risk | Risk assessment, exposure analysis |
| Protection | Fraud analysis, security investigations |
| Customer Support | Customer queries, complaints |
| Customer Feedback | Sentiment analysis, feedback intelligence |

Risk ka existing AI solution available hai; usko unnecessarily replace nahi karenge. Assess karke approved capabilities integrate karenge. Protection scope is an assumption to validate. ||EN|| Risk already has an AI solution; we will not replace it unnecessarily. We assess it and integrate the approved capabilities. The Protection scope is an assumption to validate.

Enterprise requirements:
- Compliance sirf approved LLM use kare; Protection sensitive data unauthorized external model ko na bheje. ||EN|| - Compliance may use only approved LLMs; Protection must not send sensitive data to an unauthorised external model.
- Support low-cost models use kare subject to evaluation; Risk MCP tools automatically cross-domain accessible na hon. ||EN|| - Support should use low-cost models subject to evaluation; Risk MCP tools must not become cross-domain accessible automatically.
- Feedback batch jobs interactive workloads ko impact na karein. ||EN|| - Feedback batch jobs must not affect interactive workloads.
- Compromised model/MCP server ko restrict kar sakein; department-wise utilization, cost and quality visible ho. ||EN|| - A compromised model or MCP server can be restricted; utilisation, cost and quality are visible per department.

Individual apps mein rules hardcode karoge toh duplicated governance, inconsistency, slow upgrades, uncontrolled cost aur audit complexity aayegi. **Solution: centralized control plane with distributed local enforcement.** ||EN|| If you hardcode rules in individual apps you get duplicated governance, inconsistency, slow upgrades, uncontrolled cost and audit complexity. **Solution: a centralized control plane with distributed local enforcement.**

## 2. Control Plane vs Data Plane

Control plane head office hai, data plane branches hain. Head office policy, models aur budget tay karta hai; branch asli kaam (inference, retrieval, tools) karti hai. Normal request kabhi head office tak nahi jaati. ||EN|| The control plane is head office and the data plane is the branches. Head office decides policy, models and budget; branches do the real work (inference, retrieval, tools). A normal request never goes to head office.

```mermaid
flowchart TB
    CP["Centralized Control Plane: registries, policies, configuration, quotas, approvals, governance"]
    CP -. "signed snapshots / bounded leases" .-> A["Cell A: Compliance + Risk"]
    CP -. "signed snapshots / bounded leases" .-> B["Cell B: Protection"]
    CP -. "signed snapshots / bounded leases" .-> C["Cell C: Support + Feedback"]
    A & B & C -. "status / acknowledgements / usage" .-> CP
```

| Responsibility | Control Plane | Data Plane |
|---|---|---|
| Register models | Yes | No |
| Define security policies | Yes | No |
| Enforce runtime policies | Publishes rules | Yes |
| Execute LLM inference | No | Yes |
| Execute MCP tools | No | Yes |
| Retrieve documents | No | Yes |
| Manage budgets | Yes | Locally enforce |
| Store customer conversations | No | Cell-local |
| Approve configuration | Yes | Consume approved configuration |
| Handle normal user requests | Not on synchronous path | Yes |

Bank head office policies, access, transaction limits aur products approve karta hai, lekin har branch transaction head office ko call karke start nahi hota. Branch valid rules ke under execute karti hai. ||EN|| The bank's head office approves policies, access, transaction limits and products, but every branch transaction does not start by calling head office. The branch executes under the valid rules it already holds.

**Centralize governance, distribute execution, isolate failures.**

## 3. V5.02 — Complete Master HLD

Yeh poora master HLD hai: upar control plane (registries, policy, approval, config publisher, quota coordinator), neeche teen cells. Control plane se cells tak sirf signed snapshots, events aur leases jaate hain, request path nahi. ||EN|| This is the full master HLD: the control plane on top (registries, policy, approval, configuration publisher, quota coordinator) and three cells below. Only signed snapshots, events and leases flow from the control plane to cells, never the request path.

Four logical gateway types unchanged; control plane fifth mandatory runtime gateway nahi hai. ||EN|| The four logical gateway types are unchanged; the control plane is not a fifth mandatory runtime gateway.

```mermaid
flowchart TB
    U["Five Banking Departments"] --> UI["React Enterprise AI Portal"]
    UI --> API["G01 API Gateway + Spring Boot BFF"]
    API --> ROUTER["Security, Admission & Intent Router"]
    subgraph CONTROL["Centralized Control Plane"]
        ADMIN["React Admin Console"] --> MGMT["Spring Boot Management API"]
        MGMT --> REG["Enterprise Registry Manager"] & POLICY["Policy Management"] & QUOTA["Distributed Quota Coordinator"]
        REG & POLICY --> APPROVAL["Maker-Checker Approval"]
        APPROVAL --> CONFIG["Configuration Publisher"]
        REG & QUOTA --> DB[("PostgreSQL HA")]
        CONFIG --> STORE[("Versioned Artifact Store")] & EVENTS["Kafka Event Bus"]
        MGMT --> AUDIT["Audit & Governance"]
    end
    subgraph A["Cell A — Compliance + Risk"]
        PA["Local Policy & Config"] --> AA["Spring AI / LangGraph"] --> GA["G02 RAG | G03 MCP | G04 LLM"]
    end
    subgraph B["Cell B — Protection"]
        PB["Local Policy & Config"] --> AB["Spring AI / LangGraph"] --> GB["G02 RAG | G03 MCP | G04 LLM"]
    end
    subgraph C["Cell C — Support + Feedback"]
        PC["Local Policy & Config"] --> AC["Spring AI / LangGraph"] --> GC["G02 RAG | G03 MCP | G04 LLM"]
    end
    ROUTER --> PA & PB & PC
    EVENTS -. "Configuration notification" .-> PA & PB & PC
    STORE -. "Signed bundles" .-> PA & PB & PC
    QUOTA -. "Expiring leases" .-> PA & PB & PC
    CONFIG -. "Admission policies" .-> ROUTER
    GA & GB & GC --> VERIFY["Verification & Output Guardrails"] --> RESP["Authorized Response"]
```

Cells alternative authorized environments hain; router ek authorized primary cell select karta hai, all three sequential hops nahi. Gateway capabilities on demand. ||EN|| Cells are alternative authorised environments: the router selects one authorised primary cell, not three sequential hops. Gateway capabilities are used on demand.

Fundamental rules:
1. CP normal AI request path mein nahi aayega. ||EN|| 1. The control plane is never in the normal AI request path.
2. Each cell has locally available approved configuration.
3. Each enforces capacity, policy, data access independently.
4. Configuration centrally approved, execution distributed.
5. CP outage immediately poore platform ko down nahi karna chahiye. ||EN|| 5. A control plane outage must not take the whole platform down immediately.
6. No security bypass during outages.

## 4. Control Plane ke 18 logical components

18 logical components hain, 18 microservices nahi. Shuruaat ek modular Spring Boot application se karo aur sirf quota coordinator aur configuration distribution ko tabhi alag karo jab availability ya scale maange. ||EN|| There are 18 logical components, not 18 microservices. Start as one modular Spring Boot application and split out only the quota coordinator and configuration distribution when availability or scale demands it.

| Component | Responsibility |
|---|---|
| Domain Registry | Ownership/cell mapping |
| Model Registry | Approved LLMs, embedding and reranking models |
| RAG Registry | KB and retrieval config |
| MCP Registry | Servers and approved tools |
| Agent Registry | Agent identity and capabilities |
| Prompt Registry | Version-controlled prompts |
| Workflow Registry | Approved workflow definitions |
| Policy Registry | Security/business policies |
| Evaluation Registry | Benchmark/quality gates |
| Configuration Manager | Versioned lifecycle |
| Approval Manager | Maker-checker |
| Policy Compiler | Effective domain/cell policy |
| Configuration Publisher | Signed distribution |
| Quota Coordinator | Distributed capacity allocation |
| Budget Manager | Spending limits |
| Cell Registry | Cell inventory/status |
| Audit Manager | Change history/accountability |
| Incident Manager | Revocation, quarantine, kill switch |

18 logical components ka matlab 18 microservices nahi. Initial modular Spring Boot CP; selectively independent quota coordination and configuration distribution where availability/scaling justify it. ||EN|| 18 logical components do not mean 18 microservices. Start with a modular Spring Boot control plane; make quota coordination and configuration distribution independent only where availability or scale justify it.

## 5. Detailed Control Plane LLD

Andar ki banawat: API, security, admin authorisation, registry services, approval workflow, quota lease service, policy compiler aur publication orchestrator. Sab PostgreSQL par tiki hain aur signing KMS se hoti hai. ||EN|| Inside: API, security, admin authorisation, registry services, approval workflow, quota lease service, policy compiler and publication orchestrator. All rest on PostgreSQL and signing is done through KMS.

```mermaid
flowchart TB
    API["Management REST API"] --> SEC["Spring Security"]
    subgraph APP["Spring Boot Control Plane"]
        SEC --> AUTH["Admin Authorization"]
        AUTH --> REG["Registry Application Services"] & WF["Approval Workflow Service"] & QUO["Quota Lease Service"]
        REG --> WF --> POL["Policy Compilation Service"] --> PUB["Publication Orchestrator"]
        REC["Reconciliation Service"] --> PUB & QUO
        AUD["Audit Service"]
    end
    REG & WF & QUO & AUD --> PG[("PostgreSQL")]
    PUB --> SIGN["KMS-backed Signing"] --> OBJ[("Immutable Bundle Storage")]
    PUB --> OUT["Transactional Outbox"] --> K["Kafka"] --> C["Cell Configuration Agents"]
    C --> ACK["Activation Acknowledgements"] --> REC
```

Logical Java modules:

```text
enterprise-ai-control-plane/
├── domain-registry/
├── model-registry/
├── rag-registry/
├── mcp-registry/
├── agent-registry/
├── prompt-registry/
├── workflow-registry/
├── evaluation-registry/
├── policy-management/
├── approval-management/
├── configuration-publication/
├── quota-coordination/
├── budget-management/
├── reconciliation/
├── audit-governance/
├── incident-management/
└── shared-security/
```

Layering: API Controller → Application Service → Domain Model → Repository/external port → PostgreSQL/Kafka/KMS/Object Storage. Hexagonal or clean modular architecture supports later selective service extraction.

## 6. Domain Registry

Domain registry batata hai ki kaun si domain kis team ki hai, kis cell mein chalti hai aur kaunse models, KBs aur MCP servers allowed hain. Yaad rakho: registry entry access nahi deti. ||EN|| The domain registry says which domain belongs to which team, which cell runs it and which models, KBs and MCP servers are allowed. Remember: a registry entry does not grant access.

| Domain ID | Owner | Primary cell | Classification (proposed) |
|---|---|---|---|
| COMPLIANCE | Compliance | A | Restricted |
| RISK | Risk | A | Restricted |
| PROTECTION | Protection | B | Highly restricted |
| SUPPORT | Customer Operations | C | Confidential |
| FEEDBACK | Customer Experience | C | Varies by source |

Bank classification policy authoritative hai.

```json
{
  "domainId": "RISK",
  "ownerGroup": "risk-platform-owners",
  "primaryCellId": "CELL_A",
  "status": "ACTIVE",
  "allowedModels": ["risk-standard-v1", "risk-advanced-v1"],
  "allowedKnowledgeBases": ["risk-kb", "enterprise-kb"],
  "allowedMcpServers": ["risk-mcp"],
  "policyProfile": "restricted-data-v3",
  "crossDomainAccess": "EXPLICIT_APPROVAL"
}
```

Support Agent Risk data maange toh registry approved relationship identify karegi; receiving Risk service actual authorization enforce karega. **Registry entry access grant nahi hai.** ||EN|| If the Support Agent asks for Risk data, the registry identifies the approved relationship, but the receiving Risk service enforces the actual authorisation. **A registry entry is not an access grant.**

## 7. Enterprise Model Registry

Available aur approved model alag cheezein hain. Model pehle security aur residency review, phir domain evaluation, phir approval se guzarta hai. Runtime par G04 local snapshot se model chunta hai, har inference par control plane ko call nahi karta. ||EN|| Available and approved models are different things. A model passes security and residency review, then domain evaluation, then approval. At runtime G04 picks from the local snapshot and never calls the control plane per inference.

Available vs approved models different hain. OpenAI, Anthropic, Bedrock-hosted, Google, internally hosted open weights, embedding and reranker models all candidates; approval required.

### 7.1 Model onboarding

```mermaid
flowchart LR
    P["Providers"] --> R["Model Registry"] --> S["Security & Residency Review"] --> E["Domain Evaluation"] --> A["Approval"] --> C["Published Model Configuration"]
    C -. "Local snapshot" .-> G["G04 LLM Gateway"]
    G --> M["Approved Models Only"]
```

### 7.2 Sample catalog (logical aliases, not provider product IDs)

| Alias | Tier | Permitted use |
|---|---|---|
| enterprise-small-v1 | Small | Classification/simple summaries |
| support-standard-v1 | Standard | Support RAG |
| risk-advanced-v1 | Advanced | Complex risk analysis |
| protection-restricted-v1 | Restricted | Approved Protection workloads |
| enterprise-embedding-v1 | Embedding | Indexing |
| enterprise-reranker-v1 | Reranker | Evidence ranking |

### 7.3 Registry metadata

```json
{
  "modelId": "risk-advanced-v1",
  "revision": 4,
  "provider": "BEDROCK",
  "providerModelRef": "approved-provider-model-id",
  "modelType": "GENERATION",
  "capabilities": ["STRUCTURED_OUTPUT", "TOOL_CALLING", "STREAMING"],
  "approvedDomains": ["RISK", "COMPLIANCE"],
  "approvedRegions": ["bank-approved-region"],
  "maxInputTokens": 24000,
  "maxOutputTokens": 1500,
  "dataClassificationCeiling": "RESTRICTED",
  "credentialRef": "risk-model-credential",
  "evaluationReportId": "eval-risk-004",
  "status": "APPROVED"
}
```

Token limits are illustrative enterprise limits, not provider maxima.

### 7.4 Model selection

```mermaid
flowchart TD
    A["Inference request"] --> B["Local approved catalog"] --> C["Domain/classification filter"] --> D["Capability/context requirement"] --> E["Evaluation threshold"] --> F["Provider health/quota"] --> G["Cost/latency optimization"] --> H["Permitted model"]
    C & D & E & F & G -. "No eligible candidate" .-> X["Abstain or approved fallback"]
```

CP defines eligibility; G04 selects at runtime using local config. No global CP call per inference.

## 8. RAG Registry Architecture

RAG registry har knowledge base ka owner, cell, index alias, embedding model aur ACL mode likhti hai. Embedding model badlo to naya compatible index banao; alag embedding spaces mat milao. ||EN|| The RAG registry records each knowledge base's owner, cell, index alias, embedding model and ACL mode. If the embedding model changes, build a new compatible index; never mix embedding spaces.

| KB | Owner | Execution location |
|---|---|---|
| Enterprise KB | Enterprise knowledge team | Governed shared interface |
| Compliance KB | Compliance | A |
| Risk KB | Risk | A |
| Protection KB | Protection | B |
| Support KB | Customer Support | C |
| Feedback KB | Customer Feedback | C |

Six logical knowledge bases do not mandate six separate vector DBs. Decide physical isolation using sensitivity, ACL, workloads and cost.

```json
{
  "knowledgeBaseId": "compliance-kb",
  "revision": 7,
  "ownerDomain": "COMPLIANCE",
  "cellId": "CELL_A",
  "searchBackend": "OPENSEARCH",
  "indexAlias": "compliance-policy-current",
  "embeddingModelId": "enterprise-embedding-v1",
  "embeddingRevision": 3,
  "retrievalStrategy": "HYBRID",
  "defaultTopK": 10,
  "rerankingEnabled": true,
  "aclMode": "DOCUMENT_LEVEL",
  "freshnessPolicy": "REGULATORY_POLICY",
  "citationRequired": true,
  "status": "APPROVED"
}
```

Actual documents, embeddings, search results, conversations data/ingestion plane mein rahenge. ||EN|| Actual documents, embeddings, search results and conversation data stay in the data and ingestion planes.

```mermaid
flowchart LR
    A["KB revision 7 active"] --> B["Build revision 8 index"] --> C["Validate ACL & completeness"] --> D["Retrieval & citation evaluation"] --> E["Approval"] --> F["Publish revision 8"] --> G["Canary retrieval"] --> H["Activate"]
```

Embedding model change needs compatible new index; different embedding spaces not blindly mixed. Rollback cannot restore deleted documents/revoked access.

## 9. MCP Registry Architecture

MCP registry mein har server aur tool approved revision ke saath hota hai. Live discovery mein koi naya tool dikhe to G03 use quarantine karta hai. WRITE tools ke liye human approval, idempotency aur reconciliation zaroori hain. ||EN|| The MCP registry holds each server and tool at an approved revision. If live discovery shows a new tool, G03 quarantines it. WRITE tools need human approval, idempotency and reconciliation.

| Domain | Server | Capability example |
|---|---|---|
| Compliance | compliance-mcp | Validate regulatory rule |
| Risk | risk-mcp | Retrieve authorized risk score |
| Protection | protection-mcp | Investigation details |
| Support | support-mcp | Check ticket |
| Feedback | feedback-mcp | Retrieve feedback analytics |

Each server exposes multiple tools.

```mermaid
sequenceDiagram
    participant D as Domain Owner
    participant R as MCP Registry
    participant V as Isolated Validator
    participant S as MCP Server
    participant A as Security Approver
    participant P as Publisher
    participant G as G03 MCP Gateway
    D->>R: Register candidate server
    R->>V: Validate approved endpoint
    V->>S: initialize and negotiate capabilities
    V->>S: initialized notification
    V->>S: tools/list
    S-->>V: Tool descriptions and schemas
    V-->>R: Validation results
    R->>A: Review permissions
    A->>P: Approve exact revision
    P-->>G: Publish approved catalog
```

```json
{
  "serverId": "protection-mcp",
  "toolId": "request-account-restriction",
  "revision": 2,
  "allowedDomains": ["PROTECTION"],
  "operationType": "WRITE",
  "riskTier": "HIGH",
  "requiredScopes": ["protection:restriction:request"],
  "humanApprovalRequired": true,
  "idempotencyRequired": true,
  "reconciliationRequired": true,
  "inputSchemaDigest": "sha256:example",
  "outputSchemaDigest": "sha256:example",
  "timeoutMs": 3000,
  "maxExecutionAttempts": 1,
  "status": "APPROVED"
}
```

Consequential actions: no unrestricted LLM execution; approvals plus business authorization; ambiguous timeout → reconcile authoritative outcome, no blind retry.

Dynamic discovery: a server suddenly advertises new tool? G03 compares live discovery to approved revision. New tool, schema/endpoint/capability mismatch → quarantine/review. Treat descriptions/results as untrusted. Audience-specific MCP access tokens; no broad passthrough (see official MCP security reference).

## 10. Agent Registry Architecture

Agent registry har agent ki identity, workflow, allowed models, tools, KBs aur budget limits (steps, tokens, deadline) tay karti hai. Yeh capability contract hai; asli execution Spring AI ya LangGraph mein hota hai. ||EN|| The agent registry fixes each agent's identity, workflow, allowed models, tools, KBs and budget limits (steps, tokens, deadline). It is the capability contract; actual execution happens in Spring AI or LangGraph.

Defines identity, owner, workflow, model/tool/KB permissions, approval, delegation and execution budget.

| Agent | Domain | Proposed framework |
|---|---|---|
| Compliance Agent | Compliance | Spring AI |
| Risk Agent | Risk | Existing approved solution / LangGraph |
| Protection Agent | Protection | Bounded LangGraph |
| Support Agent | Support | Spring AI |
| Feedback Agent | Feedback | Spring AI / Python batch |

Five logical agents; specialists can later register.

```json
{
  "agentId": "protection-agent",
  "revision": 5,
  "domainId": "PROTECTION",
  "cellId": "CELL_B",
  "runtime": "PYTHON_LANGGRAPH",
  "workflowRef": "fraud-investigation-v5",
  "workloadIdentityRef": "protection-agent-identity",
  "allowedModelIds": ["protection-restricted-v1"],
  "allowedKnowledgeBases": ["protection-kb"],
  "allowedToolIds": ["get-investigation-status", "request-account-restriction"],
  "maxSteps": 8,
  "maxModelCalls": 4,
  "maxTokensPerExecution": 18000,
  "deadlineMs": 15000,
  "approvalPolicy": "protection-action-policy-v3"
}
```

Agent Registry approved capability contract hai; actual execution Spring AI/LangGraph runtime mein. ||EN|| The Agent Registry is the approved capability contract; actual execution happens in the Spring AI or LangGraph runtime.

## 11. Prompt, Workflow and Evaluation Registry

Har request shuru hote hi ek immutable execution manifest banta hai jisme config, agent, prompt, workflow aur policy ke revisions hote hain. Isse trace aur audit mein pata chalta hai ki jawab kin versions se bana. ||EN|| At the start of each request an immutable execution manifest records the configuration, agent, prompt, workflow and policy revisions. Traces and audits then show which versions produced an answer.

| Registry | Artifact |
|---|---|
| Prompt | System prompts, response schemas, revisions |
| Workflow | Approved graphs, transitions, dependencies |
| Evaluation | Golden dataset references, benchmark results |
| Policy | Authorization, DLP, risk and execution rules |
| Cell | Location, version, runtime capabilities |

Immutable execution manifest at request start:

```json
{
  "executionId": "exec-000123",
  "cellId": "CELL_A",
  "configVersion": 42,
  "agentRevision": 5,
  "workflowRevision": 3,
  "promptRevision": 12,
  "policyRevision": 19,
  "knowledgeBaseRevision": 7,
  "allowedModelRevisions": ["risk-advanced-v1:4"]
}
```

Trace which versions produced response; record actual chosen model and actual evidence/tool versions as execution progresses. Pinned execution version outdated authorization ko permission nahi deta. Current revocation, ACL and security checks remain applicable throughout. ||EN|| Trace which versions produced the response; record the model actually chosen and the evidence and tool versions actually used as execution progresses. A pinned execution version does not grant permission that is now out of date: current revocation, ACL and security checks still apply throughout.

## 12. Enterprise Policy Engine

Policy engine ke chaar hisse: PAP (likhna aur publish), PDP (local faisla), PIP (bharose ke attributes), PEP (gateway ya service par lagu karna). Central likhna, local faisla. ||EN|| The policy engine has four parts: PAP (author and publish), PDP (local decision), PIP (trusted attributes) and PEP (enforce at the gateway or service). Author centrally, decide locally.

Same role wale Risk Analysts may have different customer portfolios. Combine RBAC, ABAC, resource-level access, purpose-based access, delegated identity, risk-tier controls and dynamic restrictions.

```mermaid
flowchart TB
    PAP["PAP: Policy Administration Point — create, approve, publish"] --> PDP["PDP: Policy Decision Point — local evaluation"]
    PIP["PIP: Policy Information Point — trusted attributes"] --> PDP
    PEP["PEP: Policy Enforcement Point — gateway / business service"] <--> PDP
    PEP --> R["Allow with obligations / deny / approval required"]
```

Central PAP, cell-local PDP (OPA or enterprise policy engine), PEP at API/RAG/MCP/LLM/orchestrator/business services, trusted PIP. OPA supports signed bundles and decision logs; configure mandatory verification explicitly. See references.

## 13. Input, intermediate and output policies

Har stage ka apna control hai: gateway par authentication, input par DLP, RAG par document ACL, MCP par tool access, LLM par model aur region, output par leakage check. Precedence: emergency deny sabse upar, default deny. ||EN|| Every stage has its own control: authentication at the gateway, DLP on input, document ACL in RAG, tool access in MCP, model and region at the LLM, leakage checks on output. Precedence puts emergency deny first, and the default is deny.

| Stage | Primary control |
|---|---|
| G01 API Gateway | Authentication, rate limiting |
| Input | DLP, injection screening, schema validation |
| Agent | Domain/workflow authorization |
| G02 RAG | Document ACL, classification, freshness |
| G03 MCP | Tool access, arguments, approvals |
| G04 LLM | Model, region, data, tokens |
| Inter-cell | Delegated identity, field filtering |
| Output | Data leakage, grounding, release |
| Business service | Authoritative transaction/resource validation |

Policy precedence: emergency deny and revocation; mandatory regulatory/enterprise restrictions; residency/classification; domain; agent/tool; user/resource. All applicable restrictions intersect; domain cannot override enterprise security. Default deny.

```json
{
  "subject": {"userId":"employee-123","domain":"RISK","roles":["RISK_ANALYST"]},
  "actor": {"agentId":"risk-agent","cellId":"CELL_A"},
  "action":"RAG_RETRIEVE",
  "resource":{"knowledgeBaseId":"risk-kb","classification":"RESTRICTED"},
  "context":{"purpose":"RISK_ASSESSMENT","configVersion":42,"revocationEpoch":105}
}
```

Example decision:

```json
{
  "decisionId":"decision-901",
  "effect":"ALLOW_WITH_OBLIGATIONS",
  "policyVersion":19,
  "obligations":{
    "enforceDocumentAcl":true,
    "maskCustomerIdentifiers":true,
    "allowedFields":["riskCategory","assessmentDate"],
    "citationRequired":true
  },
  "reasonCode":"AUTHORIZED_RISK_WORKFLOW"
}
```

PEP unable to fulfill required obligation? Block.

## 14. Portable Policy Decision Simulator

Neeche simulator mein employee domain, resource domain, operation, freshness, revocation aur approval badal kar dekho ki decision kaise banta hai. ||EN|| Use the simulator below: change employee domain, resource domain, operation, freshness, revocation and approval to see how the decision is made.

Inputs: employee domain, resource domain (five domains), operation (READ/WRITE), valid freshness (yes/no), capability revoked (yes/no), required human approval (yes/no). Default RISK/RISK/READ/valid/not revoked/no approval.

| Precedence | Condition | Result |
|---:|---|---|
| 1 | Revoked capability | DENY |
| 2 | Freshness invalid | DENY |
| 3 | Domain differs, no explicit grant in demo | DENY |
| 4 | WRITE and domain not Protection | DENY |
| 5 | Protection WRITE without approval | APPROVAL REQUIRED |
| 6 | Otherwise | ALLOW, subject to downstream checks |

| Employee | Resource | Operation | Fresh? | Revoked? | Approved? | Result |
|---|---|---|---|---|---|---|
| Risk | Risk | READ | Yes | No | No | ALLOW |
| Support | Risk | READ | Yes | No | No | DENY |
| Protection | Protection | WRITE | Yes | No | No | APPROVAL REQUIRED |
| Protection | Protection | WRITE | Yes | No | Yes | ALLOW (conditional) |
| Protection | Protection | WRITE | Yes | Yes | Yes | DENY |
| Risk | Risk | READ | No | No | No | DENY |
| Compliance | Compliance | WRITE | Yes | No | Yes | DENY in demo |

```mermaid
flowchart TD
    S["Request"] --> R{"Revoked or stale?"}
    R -->|Yes| D["Deny"]
    R -->|No| X{"Same authorized domain?"}
    X -->|No| D
    X -->|Yes| W{"Write?"}
    W -->|No| A["Conditional allow"]
    W -->|Yes| P{"Protection workflow?"}
    P -->|No| D
    P -->|Yes| H{"Valid approval?"}
    H -->|No| Q["Approval required"]
    H -->|Yes| A
```

This deliberately simplified learning simulator does not model full resource ACLs or explicit cross-domain grants. Human approval cannot bypass emergency revocation. Production requires remaining deterministic resource and business validation.

## 15. Configuration Management Lifecycle

Production mein seedha CRUD update nahi hota. Config DRAFT se VALIDATING, approval, publishing, CANARY aur phir ACTIVE tak jaati hai, har kadam par alag zimmedar. ||EN|| Production does not accept direct CRUD updates. Configuration moves from DRAFT through VALIDATING, approval, publishing and CANARY to ACTIVE, with a different owner at each step.

Direct CRUD update in production risky. Risk model change should not immediately activate.

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> VALIDATING
    VALIDATING --> DRAFT: Validation failed
    VALIDATING --> PENDING_APPROVAL
    PENDING_APPROVAL --> REJECTED
    PENDING_APPROVAL --> APPROVED
    APPROVED --> PUBLISHING
    PUBLISHING --> CANARY
    CANARY --> ACTIVE: Acceptance passed
    CANARY --> SUPERSEDED: Rollback
    ACTIVE --> SUPERSEDED
    ACTIVE --> REVOKED
```

| Actor | Responsibility |
|---|---|
| Domain owner | Propose |
| Validator | Schema, dependencies, compatibility |
| Security reviewer | Classification/security |
| Model-risk reviewer | Quality and evaluation |
| Approver | Exact artifact hash approval |
| Publisher | Sign/distribute |
| Cell agent | Validate/activate/report |

Risk-tiered approval: UI label low risk, provider change requires security/model-risk, consequential tool requires domain/security/business-risk.

## 16. Configuration distribution — Push vs Pull

Sirf push miss ho sakta hai, sirf pull dheema hai. Isliye Kafka sirf khabar deta hai, signed bundle artifact store se khinchte hain, aur conditional polling missed events pakadti hai. ||EN|| Push alone can miss messages and pull alone is slow. So Kafka only notifies, signed bundles are pulled from the artifact store, and conditional polling catches missed events.

| Approach | Benefit | Limitation |
|---|---|---|
| Push only | Fast | Missed notification |
| Pull only | Simple reconcile | Update lag |
| Notification + artifact pull | Reliable/scalable | Extra infrastructure |

V5 recommendation: Kafka notifies; immutable signed artifact store holds bundles; conditional manifest polling detects missed events.

```mermaid
sequenceDiagram
    participant A as Admin
    participant CP as Control Plane
    participant DB as PostgreSQL
    participant K as KMS
    participant S as Artifact Store
    participant Q as Kafka
    participant C as Cell Agent
    participant L as Local Policy Engine
    A->>CP: Submit approved configuration
    CP->>K: Sign canonical artifact digest
    K-->>CP: Signature
    CP->>S: Upload immutable bundle
    CP->>DB: Save release and outbox atomically
    DB-->>CP: Commit
    CP-->>Q: Outbox relay notification
    Q-->>C: Version 43 available
    C->>S: Fetch bundle
    C->>C: Verify signature/version/scope/expiry
    C->>L: Stage and validate complete snapshot
    L-->>C: Ready
    C->>C: Atomic activation and persistence
    C-->>CP: ACK version 43
```

Object storage and PostgreSQL do not share distributed transaction. Prepare immutable artifact first; only committed releases can be activated; reconcile orphaned artifacts.

```json
{
  "schemaVersion": 1,
  "cellId": "CELL_B",
  "configVersion": 43,
  "previousVersion": 42,
  "policyVersion": 20,
  "revocationEpoch": 106,
  "issuedAt": "2026-12-19T10:00:00Z",
  "expiresAt": "2026-12-19T11:00:00Z",
  "artifactDigest": "sha256:example",
  "signingKeyId": "control-plane-key-v3",
  "minimumRuntimeVersion": "5.2"
}
```

Signature binds manifest and artifact. Authentic and intact does not necessarily mean fresh or authorized. Check expiry/audience/version/revocation epoch/trust key. Private signing key protected in KMS/HSM; never embed in application config.

## 17. Rollback, Revocation and Kill Switch

Rollback ka matlab purani settings wapas, par abhi ki revocation nahi hatti. Version 44 safe settings lautata hai lekin revoked model ko revoked hi rakhta hai. Kill switch har level par hota hai: model se platform tak. ||EN|| Rollback restores earlier settings but never lifts a current revocation. Version 44 restores safe settings yet keeps the revoked model revoked. Kill switches exist at every level, from a model to the whole platform.

Version 42 safe settings; 43 unintentionally enables expensive model; 44 restores prior safe settings but preserves current revoked model restrictions.

```mermaid
flowchart LR
    A["Version 42"] --> B["Version 43"] --> C["Incident: revoke model"] --> D["Version 44"]
    D --> E["Restore previous safe preferences"]
    D --> F["Retain current revocation"]
```

| Level | Emergency action |
|---|---|
| Model | Quarantine |
| MCP server | Disable server |
| Tool | Block specific tool |
| Agent | Stop new executions |
| Domain | Restrict department |
| Cell | Isolate runtime |
| Platform | Last-resort suspension |

Fast disable; stronger approval to re-enable. Cannot guarantee instant revocation during partition. Dedicated channel, short freshness windows, explicit propagation target, protected actions require fresh authoritative authorization, isolated cell fails closed on freshness loss. Cancel active workflow where safe; committed business action requires authoritative reconciliation.

## 18. Hierarchical Quota Architecture

Teen cells ek hi provider quota baantti hain. Hierarchy hai: enterprise, provider pool, cell, domain, agent aur user. Batch job interactive kaam ko na roke, isliye batch ka alag sub-quota hai. ||EN|| Three cells share one provider quota. The hierarchy is enterprise, provider pool, cell, domain, agent and user. Batch work has its own sub-quota so it cannot starve interactive work.

Three cells same provider account-level token quota share kar sakti hain. Feedback batch job poora pool consume kare toh other workloads throttle ho jayenge. Hierarchical quotas plus leases protect critical interactive work. ||EN|| Three cells may share the same provider account-level token quota. If a Feedback batch job consumes the whole pool, other workloads get throttled. Hierarchical quotas plus leases protect critical interactive work.

```mermaid
flowchart TD
    E["Enterprise AI Capacity"] --> P["Provider + Region + Model Quota Pool"]
    P --> A["Cell A"] & B["Cell B"] & C["Cell C"]
    A --> CO["Compliance"] & RI["Risk"]
    B --> PR["Protection"]
    C --> SU["Customer Support"] & FE["Customer Feedback"]
    CO --> U1["Agent / User Limits"]
    RI --> U2["Agent / User Limits"]
    PR --> U3["Agent / User Limits"]
    SU --> U4["Agent / User Limits"]
    FE --> U5["Batch / User Limits"]
```

| Quota | Purpose |
|---|---|
| RPM | Requests/minute |
| TPM | Tokens/minute |
| Concurrency | Simultaneous active requests |
| Daily tokens | Daily ceiling |
| Monetary budget | Spending limit |
| MCP quota | Downstream protection |
| Workflow step limit | Prevent runaway agents |
| Batch capacity | Protect interactive workloads |

Token availability does not imply monetary budget availability. Enforce multidimensional limits, prioritization and reservations; provider-specific pool identities must reflect actual provider quota scope.

## 19. Global quota check vs distributed quota leasing

Har inference par central quota service ko poochhna latency, contention aur global outage ka risk laata hai. Behtar hai ki coordinator bounded leases baante aur cells local counter se chalein. ||EN|| Asking a central quota service on every inference adds latency, contention and a global outage risk. Better: the coordinator hands out bounded leases and cells run on local counters.

Approach A:

```mermaid
flowchart LR
    U["User"] --> G["LLM Gateway"] --> Q["Central Quota Service"]
    Q <--> DB[("Global Counter")]
    Q --> G
    G --> M["Model Provider"]
```

Per-inference synchronous calls: network latency, contention, global outage dependency and bottleneck.

Approach B:

```mermaid
flowchart TB
    G["Global Quota Coordinator"] <--> DB[("Authoritative Allocation Ledger")]
    G -. "Lease A" .-> A["Cell A Local Counter"]
    G -. "Lease B" .-> B["Cell B Local Counter"]
    G -. "Lease C" .-> C["Cell C Local Counter"]
    A --> L1["Cell A LLM Gateway"]
    B --> L2["Cell B LLM Gateway"]
    C --> L3["Cell C LLM Gateway"]
    L1 & L2 & L3 --> P["Approved Provider"]
```

Coordinator allocates bounded capacity periodically; cells consume local allocation. No global call on every inference.

## 20. Portable quota leasing calculator — Banking simulation

Calculator mein pool, reserve aur priority weights badlo. Formula: allocation = pool x (1 - reserve) x weight / total weight. Default mein 24M pool par demand 23M se 1.4M kam padti hai. ||EN|| Change the pool, reserve and priority weights in the calculator. Formula: allocation = pool x (1 - reserve) x weight / total weight. With the defaults a 24M pool is 1.4M short of the 23M demand.

Illustrative provider quota pool = 24M quota TPM, reserve 10%, priority weights A=40 B=35 C=25. Simplified raw token units assumed equal to quota units; actual provider calculation can differ.

Formulas:

- P = provider pool TPM
- r = reserved fraction (0–1)
- W = wA + wB + wC
- Normal available = P × (1 − r)
- Reserve = P × r
- Allocation_i = P × (1 − r) × w_i / W
- Shortfall = max(0, raw baseline demand − normal available)
- Coverage requires provider-adjusted demand and other quota dimensions, not just raw tokens.

| Resource | Weight | Default TPM allocation |
|---|---:|---:|
| Cell A — Compliance + Risk | 40 | 8,640,000 |
| Cell B — Protection | 35 | 7,560,000 |
| Cell C — Support + Feedback | 25 | 5,400,000 |
| Reserve | — | 2,400,000 |
| Total | 100 | 24,000,000 |

```mermaid
pie showData
    title 24M TPM pool allocation (millions)
    "Cell A" : 8.64
    "Cell B" : 7.56
    "Cell C" : 5.4
    "Reserve" : 2.4
```

| Pool (M TPM) | Reserve % | Normal (M) | Cell A (M) | Cell B (M) | Cell C (M) | Shortfall vs 23M raw |
|---:|---:|---:|---:|---:|---:|---:|
| 24 | 10 | 21.6 | 8.64 | 7.56 | 5.4 | 1.4 |
| 30 | 10 | 27 | 10.8 | 9.45 | 6.75 | 0 |
| 24 | 20 | 19.2 | 7.68 | 6.72 | 4.8 | 3.8 |

V5.01 demand 23M raw TPM; default normal allocation insufficient by 1.4M in this simplified comparison. Increase approved capacity, reduce demand, or shed lower priority work; do not automatically spend reserve. Cell C batch sub-quota; batch jobs cannot automatically use emergency reserve. Original simulator inputs: pool 6–60M, reserve 0–30%, each priority weight 5–100. Replace inputs in above formulas.

## 21. Quota lease internal working

Lease ek bounded, expiring capacity hai. Gateway estimated tokens reserve karta hai, provider ke baad settle karta hai, aur coordinator ko idempotent usage checkpoint jaata hai. Unknown usage ko zero mat maano. ||EN|| A lease is bounded, expiring capacity. The gateway reserves estimated tokens, settles after the provider call, and sends an idempotent usage checkpoint to the coordinator. Never treat unknown usage as zero.

Lease grants bounded capacity for a particular resource/accounting window. Example (20-second lease illustrative):

```json
{
  "leaseId": "lease-cell-b-001",
  "poolId": "provider-region-model-tpm",
  "cellId": "CELL_B",
  "windowId": "2026-12-19T10:00Z",
  "grantedUnits": 2400000,
  "unit": "PROVIDER_QUOTA_TOKEN",
  "epoch": 52,
  "validFrom": "2026-12-19T10:00:00Z",
  "expiresAt": "2026-12-19T10:00:20Z"
}
```

Expiry is not automatic release of consumed tokens. Provider accounting window still applies.

```mermaid
sequenceDiagram
    participant A as Agent
    participant G as LLM Gateway
    participant L as Cell Quota Manager
    participant C as Central Coordinator
    participant P as Model Provider
    L->>C: Request bounded lease
    C-->>L: Signed allocation
    A->>G: Inference request
    G->>L: Reserve estimated quota units
    L-->>G: Accepted
    G->>P: Invoke approved model
    P-->>G: Response and usage
    G->>L: Settle reservation
    L-->>C: Idempotent usage checkpoint
    Note over L,C: Renew and reconcile asynchronously
```

| Item | Raw tokens |
|---|---:|
| Input estimate | 4000 |
| Maximum output reservation | 1500 |
| Reserved | 5500 |
| Actual output | 600 |
| Actual raw consumption | 4600 |
| Potential unused reservation | 900 |

Unused units release only if provider accounting supports it. Providers may count reserved output and output multipliers; Bedrock differs by endpoint/model (see official reference).

Hard invariants:
1. Overlapping active leases and unsettled commitments cannot exceed available capacity.
2. Retry same key cannot duplicate grant.
3. Each inference uniquely reserve/settle.
4. Unknown provider outcome not zero usage.
5. Expired uncertain consumption not immediately reallocated.
6. No new admission after lease expiry.
7. Lost local counter cannot initialize as zero.
8. Multiple gateway replicas need atomic shared local reservations or individually fenced sub-leases.

Redis atomic ops possible; failover counter rollback must be addressed. Strict accounting needs durability or conservative quarantine. Provider rate limits remain authoritative; coordinator does not replace provider enforcement. Fixed-window example does not model every rolling-window provider algorithm; adapt conservatively.

## 22. PostgreSQL Logical Database Architecture

Control plane sirf management metadata PostgreSQL mein rakhta hai: cells, domains, registry revisions, releases, approvals, quota, usage, revocations, audit aur outbox. Customer data cells ke paas rehta hai. ||EN|| The control plane keeps only management metadata in PostgreSQL: cells, domains, registry revisions, releases, approvals, quota, usage, revocations, audit and outbox. Customer data stays with the cells.

CP stores management metadata; customer transactions, source docs, embeddings, conversations and sensitive checkpoints stay cell-owned.

```mermaid
erDiagram
    EXECUTION_CELL ||--o{ BUSINESS_DOMAIN : hosts
    BUSINESS_DOMAIN ||--o{ REGISTRY_RESOURCE : owns
    REGISTRY_RESOURCE ||--o{ RESOURCE_REVISION : versions
    CONFIG_RELEASE ||--o{ RELEASE_APPROVAL : requires
    CONFIG_RELEASE ||--o{ RELEASE_ITEM : contains
    RESOURCE_REVISION ||--o{ RELEASE_ITEM : references
    CONFIG_RELEASE ||--o{ CELL_ACTIVATION : records
    QUOTA_POOL ||--o{ QUOTA_WINDOW : defines
    QUOTA_WINDOW ||--o{ QUOTA_LEASE : grants
    EXECUTION_CELL ||--o{ QUOTA_LEASE : receives
    QUOTA_LEASE ||--o{ USAGE_REPORT : settles
```

| Category | Tables |
|---|---|
| Organization | execution_cell, business_domain |
| Registry | registry_resource, resource_revision |
| Dependencies | resource_dependency |
| Release | config_release, release_item |
| Approval | release_approval |
| Distribution | cell_activation, cell_status |
| Capacity | quota_pool, quota_window, quota_lease |
| Usage | usage_report, budget_ledger |
| Security | resource_revocation, audit_event |
| Events | outbox_event, processed_event |

## 23. Representative PostgreSQL schemas

Yeh reference SQL hai, migration nahi. Dhyan do: revisions immutable hain, approvals exact artifact hash par hote hain, aur outbox business change ke saath ek hi transaction mein likha jaata hai. ||EN|| This is reference SQL, not migrations. Note that revisions are immutable, approvals bind to the exact artifact hash, and the outbox is written in the same transaction as the business change.

Design reference SQL, not executed migrations.

### 23.1 Domain and cell

```sql
CREATE TABLE execution_cell (
    cell_id TEXT PRIMARY KEY,
    region TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE business_domain (
    domain_id TEXT PRIMARY KEY,
    cell_id TEXT NOT NULL REFERENCES execution_cell(cell_id),
    owner_group TEXT NOT NULL,
    classification TEXT NOT NULL,
    status TEXT NOT NULL
);
```

### 23.2 Registry identity and immutable revisions

```sql
CREATE TABLE registry_resource (
    resource_id UUID PRIMARY KEY,
    resource_type TEXT NOT NULL CHECK (
        resource_type IN (
            'MODEL', 'RAG', 'MCP_SERVER', 'MCP_TOOL',
            'AGENT', 'PROMPT', 'WORKFLOW', 'POLICY', 'EVALUATION'
        )
    ),
    logical_name TEXT NOT NULL,
    owner_domain TEXT NOT NULL REFERENCES business_domain(domain_id),
    UNIQUE (owner_domain, resource_type, logical_name)
);

CREATE TABLE resource_revision (
    resource_id UUID NOT NULL REFERENCES registry_resource(resource_id),
    revision BIGINT NOT NULL CHECK (revision > 0),
    schema_version INTEGER NOT NULL,
    configuration JSONB NOT NULL,
    content_hash TEXT NOT NULL,
    created_by TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (resource_id, revision)
);
```

JSONB flexible per resource type; validate with type-specific schema. Normalize important searchable fields. Revision immutability needs restricted DB roles, app authorization and database controls.

### 23.3 Configuration release and approval

```sql
CREATE TABLE config_release (
    release_id UUID PRIMARY KEY,
    cell_id TEXT NOT NULL REFERENCES execution_cell(cell_id),
    config_version BIGINT NOT NULL,
    artifact_hash TEXT NOT NULL,
    artifact_uri TEXT,
    revocation_epoch BIGINT NOT NULL,
    status TEXT NOT NULL,
    created_by TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (cell_id, config_version)
);

CREATE TABLE release_item (
    release_id UUID REFERENCES config_release(release_id),
    resource_id UUID NOT NULL,
    revision BIGINT NOT NULL,
    PRIMARY KEY (release_id, resource_id),
    FOREIGN KEY (resource_id, revision)
        REFERENCES resource_revision(resource_id, revision)
);

CREATE TABLE release_approval (
    approval_id UUID PRIMARY KEY,
    release_id UUID NOT NULL REFERENCES config_release(release_id),
    approver TEXT NOT NULL,
    approver_role TEXT NOT NULL,
    approved_hash TEXT NOT NULL,
    decision TEXT NOT NULL CHECK (decision IN ('APPROVE', 'REJECT')),
    approved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (release_id, approver)
);
```

Maker-checker service validates requester != approver, role, current artifact hash and approval requirements.

### 23.4 Quota tables

```sql
CREATE TABLE quota_pool (
    pool_id UUID PRIMARY KEY,
    provider TEXT NOT NULL,
    region TEXT NOT NULL,
    resource_key TEXT NOT NULL,
    unit TEXT NOT NULL,
    UNIQUE (provider, region, resource_key, unit)
);

CREATE TABLE quota_window (
    pool_id UUID REFERENCES quota_pool(pool_id),
    window_start TIMESTAMPTZ NOT NULL,
    window_end TIMESTAMPTZ NOT NULL,
    capacity BIGINT NOT NULL CHECK (capacity >= 0),
    allocated BIGINT NOT NULL DEFAULT 0,
    epoch BIGINT NOT NULL,
    PRIMARY KEY (pool_id, window_start),
    CHECK (window_end > window_start),
    CHECK (allocated >= 0 AND allocated <= capacity)
);

CREATE TABLE quota_lease (
    lease_id UUID PRIMARY KEY,
    pool_id UUID NOT NULL,
    window_start TIMESTAMPTZ NOT NULL,
    cell_id TEXT NOT NULL REFERENCES execution_cell(cell_id),
    request_key TEXT NOT NULL,
    granted_units BIGINT NOT NULL CHECK (granted_units > 0),
    consumed_units BIGINT NOT NULL DEFAULT 0,
    epoch BIGINT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL,
    FOREIGN KEY (pool_id, window_start)
        REFERENCES quota_window(pool_id, window_start),
    UNIQUE (cell_id, request_key),
    CHECK (consumed_units >= 0 AND consumed_units <= granted_units)
);
```

Provider actual usage may exceed reservation: separately record overage in usage ledger and incident/reconciliation. DB constraint does not prevent provider overage. Hierarchical allocations require all parent/child constraints and consistent lock order.

### 23.5 Transactional outbox

```sql
CREATE TABLE outbox_event (
    event_id UUID PRIMARY KEY,
    aggregate_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    published_at TIMESTAMPTZ
);

CREATE INDEX idx_outbox_pending ON outbox_event(created_at)
WHERE published_at IS NULL;

CREATE TABLE processed_event (
    consumer_id TEXT NOT NULL,
    event_id UUID NOT NULL,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (consumer_id, event_id)
);
```

Committed registry change and outbox atomic; Kafka can fail temporarily. Relay/reconciliation recover. Consumer dedup and state side effect must be atomic or independently idempotent; event ID insert alone insufficient.

## 24. Control Plane Java architecture

Java layer mein Spring Boot API, Spring Security, JPA aur jOOQ/JDBC quota SQL ke liye, Spring Kafka aur KMS signing hote hain. Quota grant row lock ke saath serialise hota hai, aur lock remote call ke dauran kabhi nahi rakhte. ||EN|| The Java layer uses Spring Boot APIs, Spring Security, JPA, and jOOQ or JDBC for quota SQL, with Spring Kafka and KMS signing. A quota grant serialises with a row lock, and locks are never held during remote calls.

| Layer | Technology |
|---|---|
| Management API | Java Spring Boot |
| Identity/authz | Spring Security OAuth2/OIDC |
| Transactions | Spring Transaction Management |
| Quota SQL | Spring JDBC / jOOQ |
| Registry CRUD | Spring Data JPA |
| PDP | OPA/approved enterprise solution |
| Events | Spring Kafka |
| Schema | Flyway/Liquibase |
| Signing | Approved KMS/HSM |
| Observability | Micrometer/OpenTelemetry |

Spring AI CP ke liye mandatory nahi; CP deterministic governance. Spring AI used in data plane. ||EN|| Spring AI is not mandatory for the control plane, which is deterministic governance. Spring AI is used in the data plane.

### 24.1 Quota allocation command

```java
public record LeaseCommand(
    UUID poolId,
    Instant windowStart,
    String cellId,
    String requestKey,
    long requestedUnits
) {}
```

### 24.2 Representative quota service

```java
@Service
public class QuotaLeaseService {
    private final QuotaRepository quotaRepository;
    private final LeaseRepository leaseRepository;
    private final OutboxRepository outboxRepository;

    @Transactional
    public QuotaLease grant(LeaseCommand command) {
        validateCommandAndAuthenticatedCell(command);

        // Serialize allocations for this quota window.
        QuotaWindow window = quotaRepository.lockWindow(
            command.poolId(), command.windowStart()
        );

        // Repeat lookup after acquiring lock.
        var existing = leaseRepository.findByRequestKey(
            command.cellId(), command.requestKey()
        );
        if (existing.isPresent()) {
            verifyRequestMatches(existing.get(), command);
            return existing.get();
        }

        validateActiveWindow(window);
        long available = window.capacity() - window.allocated();
        if (command.requestedUnits() > available) {
            throw new CapacityExceededException();
        }
        enforceCellAndDepartmentLimits(command, window);

        QuotaLease lease = QuotaLease.create(command, window);
        quotaRepository.incrementAllocated(window, lease.grantedUnits());
        leaseRepository.save(lease);
        outboxRepository.save(QuotaLeaseGranted.from(lease));
        return lease;
    }
}
```

Representative pseudocode/Java: constructors, authorization, validation, exception mapping, retries, parent/child locking and signature delivery abbreviated. Request identity collision across distinct pools needs unique-key conflict handling and re-reading in a new transaction. Locking every inference is explicitly not intended.

### 24.3 PostgreSQL concurrency control

```sql
SELECT capacity, allocated, epoch
FROM quota_window
WHERE pool_id = :poolId AND window_start = :windowStart
FOR UPDATE;
```

PostgreSQL row locks serialize allocations, consistent lock ordering and bounded retry for multiple rows. High-volume use partitioned pools, larger leases or dedicated allocator. Do not hold locks during remote model calls.

### 24.4 Cell-local configuration resolver

```java
public interface ConfigurationResolver {
    ExecutionManifest resolve(
        String domainId, String agentId, ExecutionContext context
    );
}
```

```java
@Service
public class LocalConfigurationResolver implements ConfigurationResolver {
    private final CellSnapshotStore snapshotStore;
    private final RevocationGuard revocationGuard;

    @Override
    public ExecutionManifest resolve(
        String domainId, String agentId, ExecutionContext context
    ) {
        ConfigSnapshot snapshot = snapshotStore.activeSnapshot();
        snapshot.requireValidFor(context);

        ExecutionManifest manifest =
            snapshot.resolveExecution(domainId, agentId, context);

        revocationGuard.checkCurrentRestrictions(manifest, context);
        return manifest;
    }
}
```

Spring AI and LangGraph share manifest semantics. Recheck current restrictions at relevant runtime actions and output release.

## 25. Spring AI and Python LangGraph integration

Spring AI aur LangGraph ek hi signed snapshot aur manifest padhte hain. Untrusted registry se koi bhi class ya module dynamically load nahi hota; sirf signed images aur validated workflows chalte hain. ||EN|| Spring AI and LangGraph read the same signed snapshot and manifest. Nothing is dynamically loaded from an untrusted registry; only signed images and validated workflows run.

```mermaid
flowchart TB
    CP["Control Plane Registry and Policy"] --> S["Signed Configuration Snapshot"]
    S --> J["Java Configuration Adapter"] & P["Python Configuration Adapter"]
    J --> A["Spring AI Runtime"]
    P --> L["LangGraph Runtime"]
    A & L --> G["Authorized Cell-local Gateways"]
```

Spring AI: resolve approved model alias, prompt revision; retrieve via G02; tools via G03; inference via G04; propagate manifest, identity, deadline and budgets.

LangGraph: approved graph revision, allowed nodes/transitions, durable state/checkpoint, human approval interrupt, step limits, authorize on resume. No arbitrary dynamic Java class or Python module import from untrusted registry: approved runtime artifacts, signed images and validated workflow definitions.

## 26. Control Plane REST API contracts

Management API aur machine-facing internal API alag trust boundaries hain. Approver ki pehchaan token se aati hai, JSON body se nahi, aur har lease request par Idempotency-Key lagti hai. ||EN|| The management API and the machine-facing internal API are separate trust boundaries. The approver's identity comes from the token, not the JSON body, and every lease request carries an Idempotency-Key.

Management API and machine-facing API separate trust boundaries.

| Method | Management endpoint | Responsibility |
|---|---|---|
| POST | /v1/domains | Register |
| POST | /v1/models | Model identity |
| POST | /v1/models/{id}/revisions | Immutable revision |
| POST | /v1/knowledge-bases | Register KB |
| POST | /v1/mcp-servers | Register MCP |
| POST | /v1/agents | Register agent |
| POST | /v1/policies | Candidate policy |
| POST | /v1/releases | Assemble release |
| POST | /v1/releases/{id}/approvals | Approve exact hash |
| POST | /v1/releases/{id}/publish | Start rollout |
| POST | /v1/revocations | Emergency restrict |
| GET | /v1/releases/{id} | Rollout status |

| Method | Internal endpoint | Responsibility |
|---|---|---|
| GET | /internal/v1/cells/{id}/manifest | Desired configuration |
| POST | /internal/v1/cells/{id}/activations | Activation outcome |
| POST | /internal/v1/quota/leases | Capacity lease |
| POST | /internal/v1/quota/usage-reports | Usage checkpoint |
| POST | /internal/v1/quota/leases/{id}/close | Reconcile and close |
| GET | /internal/v1/revocations | Current revocation state |

### Approval request

```http
POST /v1/releases/release-43/approvals
Authorization: Bearer <admin-access-token>
Idempotency-Key: approval-request-101
Content-Type: application/json
```

```json
{
  "decision": "APPROVE",
  "artifactHash": "sha256:example",
  "comment": "Model risk and security review complete"
}
```

Approver identity and role derived from trusted authenticated context, not client-provided JSON.

### Lease request

```http
POST /internal/v1/quota/leases
Authorization: Bearer <cell-workload-token>
Idempotency-Key: cell-b-request-701
Content-Type: application/json
```

```json
{
  "poolId": "9dc73094-afde-4001-9012-5d10f0131001",
  "windowStart": "2026-12-19T10:00:00Z",
  "requestedUnits": 2400000
}
```

Response:

```json
{
  "leaseId": "lease-701",
  "cellId": "CELL_B",
  "grantedUnits": 2400000,
  "epoch": 52,
  "expiresAt": "2026-12-19T10:00:20Z",
  "status": "ACTIVE"
}
```

Example identifiers simplified; production UUID format where SQL uses UUID. Authenticated cell identity bound to allocation, signed receipt or equivalent trust mechanism.

| HTTP | Meaning |
|---|---|
| 200/201 | Successful |
| 202 | Async release accepted, not completed |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Denied |
| 409 | Version/idempotency conflict |
| 412 | Precondition failed |
| 422 | Semantic validation failed |
| 429 | Capacity limit |
| 503 | Required service unavailable |

## 27. Kafka event architecture

Kafka sirf notification ka raasta hai, source of truth nahi. Duplicate ya purana event ignore karo, beech ka version gaya ho to poora snapshot khincho, aur invalid artifact ko quarantine karo. ||EN|| Kafka is a notification path, not the source of truth. Ignore duplicate or older events, fetch a full snapshot when a version is missing, and quarantine an invalid artifact.

```mermaid
flowchart LR
    CP["Management transaction"] --> DB[("PostgreSQL + Outbox")] --> R["Relay / CDC"] --> K["Kafka"]
    K --> C1["Config agents"] & C2["Evaluation consumers"] & C3["Audit pipeline"] & C4["Usage reconciliation"] & C5["Incident monitoring"]
```

| Topic | Partition key |
|---|---|
| ai.cp.registry.events.v1 | Resource ID |
| ai.cp.release.events.v1 | Cell ID |
| ai.cp.activation.events.v1 | Cell ID |
| ai.cp.revocation.events.v1 | Revocation scope |
| ai.cp.quota.events.v1 | Quota pool ID |
| ai.cp.usage.events.v1 | Lease ID |
| ai.cp.audit.events.v1 | Aggregate ID |

Apply topic/access boundaries and avoid disclosing confidential metadata across cells (partition keys alone do not provide access isolation).

```json
{
  "eventId": "event-9001",
  "eventType": "CONFIG_RELEASE_PUBLISHED",
  "schemaVersion": 1,
  "aggregateId": "CELL_A",
  "sequence": 43,
  "occurredAt": "2026-12-19T10:00:00Z",
  "correlationId": "change-request-123",
  "payload": {
    "releaseId": "release-43",
    "configVersion": 43,
    "artifactDigest": "sha256:example",
    "revocationEpoch": 106
  }
}
```

Handling: duplicate 43 already applied → ignore; older 41 → ignore; 45 arrives missing 44 → authoritative full snapshot fetch; invalid artifact → quarantine and preserve valid snapshot only while permitted. Kafka not source of truth; PostgreSQL committed release authoritative; signed artifact represents runtime config. At-least-once delivery means duplicates; idempotent business effects required.

## 28. React Control Plane Admin Console

Admin console alag app hai. UI mein button chhupana authorisation nahi hai; har operation ko management API swatantra roop se authorise karti hai. ||EN|| The admin console is a separate app. Hiding a button is not authorisation; the management API authorises every operation independently.

Normal AI Copilot UI aur privileged admin console separate application/trust boundaries mein design karna useful. ||EN|| It is useful to design the normal AI Copilot UI and the privileged admin console as separate applications with separate trust boundaries.

```mermaid
flowchart TB
    A["React Enterprise AI Control Center"] --> B["Cell and Release Overview"]
    A --> C["Model / RAG / MCP / Agent Registries"]
    A --> D["Policies and Approvals"]
    A --> E["Quota / Budgets"]
    A --> F["Audit / Incidents"]
    B & C & D & E & F --> G["Authorized Spring Boot Management API"]
```

Portable dashboard mock (all illustrative, not live):

| Indicator | Value |
|---|---|
| Cells | 3 healthy |
| Pending approvals | 4 |
| Release | V43 canary |

| Cell | Domains | Active config | Status | Allocated quota used |
|---|---|---|---|---:|
| A | Compliance + Risk | V43 | Healthy | 72% |
| B | Protection | V42 | Approved previous version | 64% |
| C | Support + Feedback | V43 | Healthy | 89% |

| Module | Admin functions |
|---|---|
| Model Registry | Model catalog, approval |
| RAG Registry | KB metadata, index revision |
| MCP Registry | Server and tool catalog |
| Agent Registry | Capability and workflow versions |
| Policy Management | Rules, version diff |
| Quota & Budgets | Usage and allocations |
| Change Approvals | Maker-checker |
| Audit & Incidents | History, emergency revocations |

React + TypeScript, Router, TanStack Query for server state, enterprise design system, role-authorized navigation, SSE/polling rollout status, configuration diff, audit viewer, accessible approval forms. Micro Frontends not mandatory initially; evaluate Module Federation when team ownership/release independence justify it.

Frontend hidden button is not authorization; management API independently enforces every operation.

## 29. Complete Control Plane Security Architecture

Control plane ka compromise ek workload se bada hota hai, isliye ise high-trust infrastructure maano: MFA, maker-checker, signed artifacts, KMS/HSM keys, short-lived workload identity aur tamper-resistant audit. ||EN|| A control plane compromise is wider than one workload, so treat it as high-trust infrastructure: MFA, maker-checker, signed artifacts, KMS or HSM keys, short-lived workload identity and tamper-resistant audit.

CP compromise potentially wider impact than an individual AI workload, so treat as high-trust, high-impact infrastructure.

| Layer | Proposed control |
|---|---|
| Human identity | SSO, MFA, privileged access management |
| API authz | Verify JWT issuer, audience, expiry, signature and scopes |
| Service identity | Short-lived workload identity, mTLS |
| Admin access | RBAC/ABAC, maker-checker |
| Resource ownership | Domain authorization |
| Configuration integrity | Signed immutable artifacts |
| Secrets | Approved Vault/secrets manager |
| Encryption | KMS-backed |
| Database | Least privilege, restricted network |
| Residency | Approved regional deployment |
| MCP onboarding | SSRF protection, endpoint allowlist |
| Supply chain | Signed images, SBOM, dependency scans |
| Runtime | Egress restrictions and workload isolation |
| Emergency | Scoped kill switches/revocation |
| Audit | Tamper-resistant history/SIEM |
| Recovery | Encrypted backups/tested restore |

Spring Security OAuth2 resource server supports JWT validation; configure expected issuer and audience (official reference below).

| Threat | Mitigation |
|---|---|
| Admin account compromise | MFA, least privilege, short sessions, separate approvers |
| Malicious MCP endpoint | Isolated validation, allowlist, controlled DNS/egress |
| Config tamper | Signature/hash checks |
| Replay old signed config | Monotonic version and revocation checks |
| Signing key compromise | Key isolation, rotation, revocation and recovery |
| Unauthorized model activation | Exact revision approval/signed release |
| Poisoned evaluation dataset | Provenance, protected benchmarks |
| Stolen lease | Workload identity binding, expiry, fencing |
| Counter manipulation | Atomic reservation, durability, reconciliation |
| Audit deletion | Restricted append-only store, independent retention |
| Cross-domain config disclosure | Cell-scoped artifact/API authorization |

Secrets rule: no actual API keys in registry.

```json
{
  "credentialRef": "risk-model-credential",
  "secretAccessRole": "cell-a-llm-gateway"
}
```

Authorized runtime fetches secret; never log credentials or include in event payloads, signed config or admin UI.

## 30. Control Plane High Availability and Deployment

Teen AZ mein replicas, PostgreSQL primary aur standby, multi-AZ Kafka, versioned storage aur KMS. Quota leader fenced hota hai taaki DR mein do allocators na ho jayein. ||EN|| Replicas across three AZs, PostgreSQL primary and standby, multi-AZ Kafka, versioned storage and KMS. The quota leader is fenced so two allocators can never exist during DR.

```mermaid
flowchart TB
    U["Authorized Administrators"] --> E["Private Admin Access + Load Balancer"]
    subgraph REGION["Primary Region — Management Boundary"]
        A["Spring Boot CP Replica — AZ1"]
        B["Spring Boot CP Replica — AZ2"]
        C["Spring Boot CP Replica — AZ3"]
        Q["HA Quota Coordinator"]
        PG[("PostgreSQL Primary + Standby")]
        K["Kafka Multi-AZ"]
        S[("Versioned Object Storage")]
        KMS["KMS Signing Service"]
        E --> A & B & C
        A & B & C --> PG
        Q --> PG
        A & B & C --> S & KMS
        PG -. "Outbox relay" .-> K
    end
    K -. "Notifications" .-> CA["Cell A"] & CB["Cell B"] & CC["Cell C"]
    S -. "Scoped signed snapshots" .-> CA & CB & CC
    Q -. "Leases" .-> CA & CB & CC
    PG -. "Approved replication" .-> DR["DR Control Plane"]
    S -. "Approved artifact replication" .-> DR
```

| Requirement | AWS-oriented candidate |
|---|---|
| Management services | EKS / approved containers |
| Registry DB | RDS PostgreSQL / approved equivalent |
| Artifacts | S3 |
| Signing | AWS KMS |
| Kafka | MSK / enterprise Kafka |
| Counters/cache | Approved Redis-compatible service |
| Secrets | Secrets Manager/Vault |
| Network | VPC/private subnets/endpoints |
| Monitoring | OpenTelemetry, Prometheus, Grafana |
| Security | Enterprise SIEM |

Existing bank-approved infra preferred. Logical centralization not single physical server. Multi-AZ primary; risk-based warm standby DR; single authoritative writer/fenced quota leader; restore-time reconciliation before fresh grants; never concurrent unfenced primary and DR allocations. Avoid duplicate allocation even during availability incidents.

## 31. Control Plane Failure Scenarios

Har failure ke liye likha hai ki kya hona chahiye aur kya kabhi nahi hona chahiye. Mool niyam: failure par fail closed; availability ke naam par security nahi giraana. ||EN|| Each failure lists what should happen and what must never happen. The core rule: fail closed on failure; never trade security for availability.

Portable version of interactive failure simulator:

| Selected failure | Status | Expected behavior | Must not happen |
|---|---|---|---|
| CP outage | Degraded | Eligible read-only work with valid snapshots and capacity | New uncontrolled changes or work requiring unavailable fresh authorization |
| Kafka outage | Degraded | Poll desired state; retain outbox | Assume all cells received emergency revocations |
| Config expired | Restricted | Stop workloads depending on expired policy | New execution relying on expired authorization |
| Quota coordinator unavailable | Degraded | Spend valid unexhausted lease only | Invent unlimited capacity |
| Invalid signature | Quarantined | Reject candidate; retain prior valid permitted config | Activate untrusted artifact |
| Protection Cell B down | Partial outage | A/C may function if shared deps healthy | Unauthorized Protection migration |

```mermaid
flowchart TD
    A["Cell needs to execute"] --> B{"Valid config and fresh authorization?"}
    B -->|No| C["Restrict / fail closed"]
    B -->|Yes| D{"Valid remaining quota?"}
    D -->|No| E["Renew if possible; otherwise shed load"]
    D -->|Yes| F["Eligible authorized workload"]
```

Complete failure-handling matrix:

| Failure | Pattern | Recovery |
|---|---|---|
| Management API down | Failure isolation | Restart replicas |
| PostgreSQL primary down | HA failover | Restore authoritative writes |
| PostgreSQL unavailable | Fail closed mutations | Valid runtime snapshots only |
| Kafka lag | Polling reconciliation | Replay outbox |
| Invalid release | Atomic activation | Reject candidate |
| Missed event | Anti-entropy | Fetch desired manifest |
| Quota service down | Bounded lease | Resume after recovery |
| Lease exhausted | Backpressure | Renew or shed |
| Duplicate lease request | Idempotency | Existing allocation |
| Expired lease | Fencing | Reject new reservation |
| Unknown provider usage | Conservative accounting | Reconcile actual |
| Signing service down | Block publication | Preserve prior valid artifact |
| Approval timeout | Durable workflow | Expire/escalate |
| Policy engine crash | Fail closed | Restart evaluator |
| Signing key compromise | Incident response | Revoke key/replace trust |
| Cell version drift | Reconcile | Controlled reactivation |
| DR split-brain | Fenced authority | Establish single writer |

Availability ke naam par security compromise nahi. Safe degradation preferable to unauthorized execution. ||EN|| Never compromise security in the name of availability. Safe degradation is better than unauthorised execution.

## 32. Configuration Freshness and Availability Strategy

Sab data ka ek TTL nahi hota: emergency revocation seconds mein, policy snapshot 15 se 60 minute, quota 10 se 30 second ki leases. Do synchronous 99.99% components milkar sirf lagbhag 99.98% dete hain. ||EN|| Not all data has one TTL: emergency revocation in seconds, policy snapshots 15 to 60 minutes, quota in 10 to 30 second leases. Two synchronous 99.99% components together give only about 99.98%.

| Information | Illustrative freshness |
|---|---|
| UI display metadata | Several minutes |
| Model preferences | Minutes |
| Prompt metadata | Version-pinned |
| General policy snapshot | 15–60 min risk dependent |
| Emergency revocation | Seconds-level target |
| Protected action authorization | Fresh authoritative check |
| Quota | 10–30 s leases proposed |
| Document/customer ACL | Authoritative resource enforcement |

Not the same TTL for all data.

Two independent mandatory synchronous components at 99.99% each: 0.9999 × 0.9999 = 0.99980001 → approximately 99.98% combined availability.

| Availability | Approx downtime per 30-day month |
|---|---:|
| 99.9% | 43.2 min |
| 99.99% | 4.32 min |
| 99.98% | 8.64 min |

Formula: downtime minutes = 30 × 24 × 60 × (1 − availability fraction). Independence assumption not necessarily realistic; shared dependency/correlated failure affects real availability. Local snapshot and lease remove mandatory synchronous dependency, not indefinite runtime independence: expiry/exhaustion/freshness still restrict workloads.

## 33. Control Plane Observability

Metrics batate hain ki config kitni der mein publish aur activate hui, snapshot kitna purana hai, signature failures, revocation propagation aur quota reconciliation gap. Labels mein user ID ya prompt kabhi nahi. ||EN|| Metrics show how fast config published and activated, snapshot age, signature failures, revocation propagation and the quota reconciliation gap. Never put user IDs or prompts in labels.

| Metric | Purpose |
|---|---|
| config_publish_duration_seconds | Publication latency |
| config_activation_lag_seconds | Cell rollout delay |
| config_snapshot_age_seconds | Freshness |
| config_signature_failure_total | Trust failure |
| cell_config_version | Drift |
| policy_decision_duration_seconds | PDP latency |
| policy_denied_total | Denied requests |
| revocation_propagation_seconds | Emergency control |
| quota_allocated_units | Global allocations |
| quota_consumed_units | Actual usage |
| quota_lease_grant_duration_seconds | Coordinator latency |
| quota_reconciliation_gap_units | Unaccounted usage |
| approval_pending_age_seconds | Governance bottleneck |
| outbox_unpublished_count | Publication backlog |

Bounded metric labels: cell, domain, resource type, provider, result. No user or execution IDs/raw prompts/customer details in metric labels (cardinality, leakage).

```mermaid
flowchart LR
    A["Admin change"] --> B["Validation"] --> C["Approval"] --> D["Artifact signing"] --> E["Release commit"] --> F["Kafka notification"] --> G["Cell activation"]
```

Trace correlation across async stages; long approval workflows use correlated traces/events, not unbounded spans. Normal execution trace includes config version, decision ID, agent/model/prompt revision, lease reference and evaluation version. Actual audit evidence restricted, sanitized; sensitive content kept out of routine telemetry.

## 34. Evaluation-driven Configuration Release

Sasta model sirf technically valid hone se release nahi hota. Golden dataset, accuracy, citations, cost aur regression gates paas hone chahiye. Ek critical policy violation poora release rok deta hai, chahe 50% saving ho. ||EN|| A cheaper model is not released just because it is technically valid. It must pass golden-dataset, accuracy, citation, cost and regression gates. One critical policy violation blocks the release even with a 50% saving.

Risk wants cheaper model. Technical validity alone not sufficient.

```mermaid
flowchart TD
    A["Candidate model revision"] --> B["Security validation"] --> C["Golden dataset evaluation"] --> D["Accuracy and citation evaluation"] --> E["Cost/latency benchmark"] --> F["Regression comparison"] --> G{"Release gates satisfied?"}
    G -->|Yes| H["Approve canary"] --> J["Production monitoring"] --> K["Activate or safe rollback"]
    G -->|No| I["Reject or remediate"]
```

Illustrative evaluation only:

| Metric | Existing model | Candidate | Decision |
|---|---:|---:|---|
| Domain correctness | 97% | 96% | Review regression |
| Citation correctness | 99% | 98.5% | Illustrative 98% target met |
| Unauthorized disclosure in tests | 0 | 0 | Necessary, not proof of absolute safety |
| p95 latency | 5 sec | 3 sec | Improvement |
| Inference cost/task | $0.04 | $0.02 | Improvement |
| Critical policy violations | 0 | 1 | **Reject** |

50% inference cost saving cannot justify a critical security violation. Include sample size, confidence intervals, critical scenario coverage, expert review.

## 35. Capacity Planning — 100,000 Enterprise Users

100,000 users se peak RPS aur raw TPM nikalte hain. Do calculators: lease se synchronous checks kitne kam hote hain, aur config distribution mein conditional download bandwidth kitni bachata hai. ||EN|| From 100,000 users we derive peak RPS and raw TPM. Two calculators: how many synchronous checks leases remove, and how much bandwidth conditional config download saves.

Preserve V5.01 assumptions:

| Parameter | Baseline |
|---|---:|
| Registered users | 100,000 |
| Daily active users | 30,000 |
| Requests per active user/day | 10 |
| Daily requests | 300,000 |
| Active hours/day | 10 |
| Peak multiplier | 5 |
| Peak RPS | 41.67 |
| Mean LLM calls/request | 2 |
| Peak LLM calls/sec | 83.33 |
| Input/output tokens per call | 4000/600 |
| Raw peak tokens | 23M TPM |
| Workdays/month | 22 |
| Monthly requests | 6.6M |

Daily = users × active fraction × requests per active. Peak RPS = daily / (hours × 3600) × peak multiplier. Raw TPM = peak RPS × calls/request × (input + output) × 60. Monthly = daily × workdays.

### Portable control plane scalability calculator

Inputs: peak RPS R, mean LLM calls/request C, number of cells N, quota pools/cell P, periodic lease renewal interval T seconds.

- Global synchronous checks/sec = R × C.
- Periodic lease renewals/sec = N × P / T.
- Check reduction % = (1 − (N × P / T)/(R × C)) × 100.
- Ratio = (R × C)/(N × P / T).

| RPS | Calls | Cells | Pools/cell | Interval | Checks/s | Renews/s | Ratio |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 41.6667 | 2 | 3 | 1 | 10s | 83.33 | 0.3 | 277.78 |
| 42 | 2 | 3 | 1 | 10s | 84 | 0.3 | 280 |
| 100 | 2 | 5 | 4 | 10s | 200 | 2 | 100 |
| 1000 | 4 | 30 | 20 | 5s | 4000 | 120 | 33.33 |

First row exact V5.01 (rounded displayed values); second row original simulator default. 99.64% reduction in checks in baseline simplified comparison. Does not include usage reports, emergency renewals, failovers, multiple quota dimensions or reconciliation. At low workloads lease overhead may exceed synchronous checks; evaluate using same formula.

```mermaid
flowchart LR
    A["83.33 synchronous checks/sec"] --> B["3 cell leases / 10 sec"] --> C["0.3 periodic renewals/sec"]
```

Original input ranges: RPS 10–1000, calls 1–8, cells 1–30, pools 1–20, interval 5–30s. Change inputs in formulas.

### Configuration distribution scaling

30 consuming services, 2 MB snapshot, 30 sec poll, 10 actual releases/day. Decimal units.

- Polls/day = 86400/30 = 2880.
- Full snapshot every poll: 30 × 2 × 2880 = 172800 MB/day = 172.8 GB/day.
- Conditional download on 10 changes: 30 × 2 × 10 = 600 MB/day (excluding lightweight polls, retries/overhead).
- General formulas: full = consumers × bundle MB × 86400/poll interval; conditional = consumers × bundle MB × actual releases/day.

Hybrid Kafka notification + conditional pull/poll is recommended.

## 36. Control Plane Cost Architecture

Control plane ka illustrative monthly kharch lagbhag $3,500 hai. Iska fayda governance, security, availability aur audit se aata hai, sirf paise se nahi. ||EN|| The illustrative monthly cost of the control plane is about $3,500. Its value comes from governance, security, availability and audit, not from cost alone.

| Component | Cost optimization |
|---|---|
| Management app | Modular, scale independently where required |
| PostgreSQL HA | Common management metadata DB |
| Kafka | Reuse enterprise platform |
| Object storage | Bundle retention/lifecycle |
| Redis | Local counters where justified |
| Telemetry | Sampling, bounded cardinality, tiered retention |
| PDP | Local evaluations |
| Evaluation | Scheduled/change-triggered benchmarks |
| Operations | Automated onboarding/reconciliation/incidents |

Illustrative incremental monthly budget (not AWS quote):

| Category | Assumed monthly USD |
|---|---:|
| Management services/compute | 800 |
| HA PostgreSQL | 700 |
| Kafka attribution | 600 |
| Redis/supporting services | 300 |
| Artifact storage/signing/networking | 150 |
| Observability/security monitoring | 450 |
| Evaluation infrastructure allocation | 500 |
| **Total** | **3500** |

Excludes inference, full execution cells, domain RAG, staff, taxes, licenses, DR capacity unless shared allocation included. V5.01 optimized illustrative inference $66,000/month + $3,500 = $69,500 for these two categories only; not total TCO. Governance, security, availability, audit and capacity efficiency justify CP, not cost alone.

## 37. Architecture Trade-offs

Har faisle ka fayda aur kimat: central governance se consistency par high-impact trust boundary; local policy se low latency par freshness ka sawal. Sab metadata ko strong consistency nahi chahiye. ||EN|| Every decision has a benefit and a price: central governance gives consistency but a high-impact trust boundary; local policy gives low latency but a freshness question. Not all metadata needs strong consistency.

| Decision | Benefit | Trade-off |
|---|---|---|
| Central governance | Consistent policies | High-impact trust boundary |
| Distributed execution | Failure isolation | Eventual consistency |
| Local policy | Low latency | Freshness |
| Signed snapshots | Integrity, recovery independence | Signing complexity |
| Immutable versions | Audit/reproducibility | Lifecycle/storage |
| Quota leases | No per-inference remote coordinator | Stranded capacity, reconciliation |
| PostgreSQL authoritative state | Transactions | Write contention |
| Kafka notifications | Async decoupling | Duplicates/delays |
| Modular Spring Boot CP | Lower initial ops complexity | Selective service extraction |
| Three cells | Isolation/cost balance | Shared dependency analysis |
| OPA/enterprise PDP | Standard policy and local decision | Skills/testing |
| Maker-checker | Governance | Slower changes |

| Data | Consistency |
|---|---|
| Config approval | Strong transactional |
| Quota grant | Strong |
| Config propagation | Eventual with bounded freshness |
| Revocation | Fast propagation + fail-closed freshness |
| Usage dashboards | Eventual |
| Audit ingestion | Durable/recoverable |
| Hard monetary budget | Reservation and authoritative reconcile |
| Cell status | Eventual |
| Resource permissions | Authoritative at access time |

Not all metadata requires global synchronous strong consistency.

## 38. V5.02 ADR Status

Yeh chapter V5.01 ke 65 ADRs mein se 20 ko vistaar deta hai. Sab abhi PROPOSED hain; formal review aur saboot baaki hain. ||EN|| This chapter elaborates 20 of V5.01's 65 ADRs. All are still PROPOSED; formal review and evidence are pending.

Retain V5.01's 65 ADR identifiers. This chapter elaborates the following existing 20 ADRs. No new conflicting numbering. All PROPOSED, formal review and evidence pending.

| ADR | Decision | Status |
|---|---|---|
| ADR-002 | Centralized control plane | Proposed |
| ADR-003 | Cell-based execution | Proposed |
| ADR-007 | Policy-driven multi-LLM routing | Proposed |
| ADR-010 | Zero-trust security | Proposed |
| ADR-019 | Department-level FinOps | Proposed |
| ADR-020 | LLMOps and governance | Proposed |
| ADR-021 | Control-plane failure independence | Proposed |
| ADR-023 | Delegated identity propagation | Proposed |
| ADR-025 | MCP tool trust and schema governance | Proposed |
| ADR-032 | Model and prompt rollback | Proposed |
| ADR-034 | Hierarchical resource quotas | Proposed |
| ADR-036 | Token-aware admission control | Proposed |
| ADR-046 | Hierarchical budget enforcement | Proposed |
| ADR-052 | Distributed capacity and quota leasing | Proposed |
| ADR-055 | Shared dependency failure isolation | Proposed |
| ADR-057 | Immutable execution manifests | Proposed |
| ADR-059 | AI supply-chain security | Proposed |
| ADR-061 | Incident management and kill switches | Proposed |
| ADR-064 | Automated domain onboarding | Proposed |
| ADR-065 | Architecture simplification and unit economics | Proposed |

## 39. Production Acceptance Criteria

23 acceptance checks hain. Box tab tik karo jab asli test chal chuka ho; tik kiye hue box certification nahi hain. Neeche progress dikhta hai. ||EN|| There are 23 acceptance checks. Tick a box only when a real test has run; ticked boxes are not certification. Progress shows below.

Portable version of review checklist. Boxes remain unchecked because no tests have been executed.

### Security and governance
- [ ] Unauthorized registry changes rejected.
- [ ] Maker cannot approve own change.
- [ ] Unsigned/tampered bundles rejected.
- [ ] Old config replay prevented.
- [ ] Revoked capability not restored by rollback.
- [ ] Cross-cell metadata isolation verified.

### Configuration and recovery
- [ ] Atomic activation tested.
- [ ] Duplicate/out-of-order events handled.
- [ ] CP outage does not immediately stop eligible workloads.
- [ ] Expired configuration fails closed where required.
- [ ] Revocation meets approved SLO.
- [ ] Primary and standby restoration rehearsed.

### Capacity and cost
- [ ] Concurrent grants cannot exceed authoritative pool.
- [ ] Duplicate request does not allocate additional quota.
- [ ] Cell restart preserves conservative accounting.
- [ ] Unknown usage reconciled without unsafe reallocation.
- [ ] Sustained peak and one-AZ failure tested.
- [ ] Department budgets and batch isolation validated.

### Quality and operations
- [ ] Model/workflow changes pass domain evaluation.
- [ ] Critical security test cases pass approved thresholds.
- [ ] Audit history reconstructs approved configuration.
- [ ] Observability and on-call alerts validated.
- [ ] Business, security, model-risk and operations sign-off obtained.

Checklist total: 23 items. Review completion % = completed/23 × 100. Checked items are not actual test evidence or certification.

### Initial proposed SLOs

| Metric | Target (not validated) |
|---|---|
| Management API availability | 99.99% |
| Local PDP latency | p95 under 10 ms excluding external metadata lookup |
| Activation | p95 under 30 s for connected healthy cells |
| Revocation | p99 under 5 s for connected cells |
| Unauthorized config activation | Zero tolerated |
| Duplicate quota allocation | Zero tolerated |
| Consequential action audit coverage | 100% |
| CP DR RTO | 30 min |
| General management DB DR RPO | 5 min |

Quota ledger, revocation and trust state may require stronger recovery guarantees than general RPO. Reconcile or fence uncertain state before issuing fresh allocation and allowing protected operations.

## 40. Principal AI Solution Architect Interview Questions

Bees principal-level interview sawal, har ek ka jawab Hinglish aur English dono mein. Pehle khud bolkar try karo, phir jawab kholo. ||EN|| Twenty principal-level interview questions, each answered in Hinglish and English. Try answering aloud first, then compare.

### Q1. Centralized AI control plane ka maksad kya hai? ||EN|| ### Q1. What is the purpose of a centralized AI control plane?

Control plane sabhi business domains mein ek jaisi governance deta hai: approved models, agents, tools, knowledge bases, policies, config versions, capacity allocation aur audit records. Asli AI execution alag-alag isolated data-plane environments mein hi rehta hai. ||EN|| A centralized AI control plane provides consistent governance across business domains by managing approved models, agents, tools, knowledge bases, policies, configuration versions, capacity allocation and audit records while leaving actual AI execution within isolated data-plane environments.

### Q2. Control plane synchronous inference path mein kyun nahi hona chahiye? ||EN|| ### Q2. Why should the control plane not be in the synchronous inference path?

Synchronous dependency se latency, contention aur correlated failure ka risk badhta hai. Signed local config snapshots aur bounded capacity leases ke saath execution cells approved security aur resource limits ke andar swatantra chal sakti hain. ||EN|| A synchronous dependency introduces additional latency, contention and correlated failure risk. Signed local configuration snapshots and bounded capacity leases allow execution cells to operate independently within approved security and resource limits.

### Q3. Model registry aur LLM gateway mein kya fark hai? ||EN|| ### Q3. What is the difference between a model registry and an LLM gateway?

Model registry approved model identities, capabilities, restrictions aur versions tay karti hai. LLM gateway runtime par routing ka faisla karta hai aur approved config ke hisaab se authorised inference chalata hai. ||EN|| The model registry defines approved model identities, capabilities, restrictions and versions. The LLM gateway makes runtime routing decisions and performs authorized inference using the approved configuration.

### Q4. Dynamically discover hue MCP tools ko kaise govern karoge? ||EN|| ### Q4. How do you govern dynamically discovered MCP tools?

Live discovery ke nateeje ko approved registry se milao jisme tool identities, schemas, permissions aur risk classification hain. Naya ya badla hua capability validate aur approve hone tak quarantine mein rehta hai. ||EN|| Live discovery results must be compared against an approved registry containing tool identities, schemas, permissions and risk classifications. New or modified capabilities are quarantined until validated and approved.

### Q5. Saikdon services mein configuration kaise distribute karoge? ||EN|| ### Q5. How do you distribute configuration across hundreds of services?

Signed, immutable config bundles authoritative artifact store mein publish karo, event bus se halki version notification bhejo, aur chhute hue events ke liye periodic reconciliation rakho. Consumers eligible snapshot validate karke atomically activate karte hain. ||EN|| Publish signed, immutable configuration bundles to an authoritative artifact store, send lightweight version notifications through an event bus, and use periodic reconciliation to recover missed events. Consumers validate and atomically activate eligible snapshots.

### Q6. Configuration ki integrity ki gaarantee kaise doge? ||EN|| ### Q6. How do you guarantee configuration integrity?

Approved artifact ko cryptographic digest aur signature se bandho, signing keys surakshit rakho, intended audience aur validity period verify karo, aur monotonic release aur revocation versions lagu karo. ||EN|| Bind approved artifact contents to a cryptographic digest and signature, protect signing keys, verify intended audience and validity period, and enforce monotonic release and revocation versions.

### Q7. Control plane unavailable ho jaye to kya hota hai? ||EN|| ### Q7. What happens when the control plane becomes unavailable?

Healthy cells valid local config aur bache hue quota leases ke saath eligible workloads chalati rehti hain. Config changes ruk jaate hain, aur jin workloads ko fresh authorisation ya khatam hui capacity chahiye wo safely fail ho jaate hain. ||EN|| Healthy execution cells may continue eligible workloads using valid local configuration and remaining quota leases. Configuration changes stop, and workloads requiring unavailable fresh authorization or exhausted capacity must fail safely.

### Q8. Central bottleneck ke bina global quota kaise manage karoge? ||EN|| ### Q8. How do you handle global quota management without a central bottleneck?

Authoritative coordinator non-overlapping, bounded, expiring capacity leases deta hai. Reservations local par lagu hote hain, actual usage asynchronously reconcile hota hai, aur fencing duplicate allocation rokta hai. ||EN|| Use an authoritative coordinator to allocate non-overlapping, bounded, expiring capacity leases. Enforce reservations locally, reconcile actual usage asynchronously, and use fencing to prevent duplicate allocations.

### Q9. Coordinator failover ke baad over-allocation kaise rokoge? ||EN|| ### Q9. How do you prevent over-allocation after coordinator failover?

Durable allocation state rakho, ek hi fenced allocation authority banao, baki bachi leases ki commitments sambhalo, aur naye grants se pehle uncertain state reconcile karo. ||EN|| Maintain durable allocation state, establish a single fenced allocation authority, preserve outstanding lease commitments and reconcile uncertain state before making new grants.

### Q10. Kya Kafka exactly-once configuration activation de sakta hai? ||EN|| ### Q10. Can Kafka provide exactly-once configuration activation?

Sirf Kafka ki delivery guarantee se external side effects exactly-once nahi bante. Idempotent consumers, version checks, durable processing state aur authoritative reconciliation use karo. ||EN|| Kafka delivery guarantees alone do not make external application side effects exactly once. Use idempotent consumers, version checks, durable processing state and authoritative reconciliation.

### Q11. Secure configuration rollback kaise karoge? ||EN|| ### Q11. How do you perform secure configuration rollback?

Pehle se validate ki hui settings ke saath ek naya, badhta hua release publish karo, aur abhi ki saari mandatory security restrictions aur revocations banaye rakho. ||EN|| Publish a new monotonically increasing release containing previously validated settings while retaining all current mandatory security restrictions and revocations.

### Q12. Immutable execution manifest kya hai? ||EN|| ### Q12. What is an immutable execution manifest?

Yeh ek versioned record hai jo ek khaas execution se jude config, agent, model candidates, prompt, workflow aur policies batata hai. Isse reproducibility, observability aur auditability milti hai, par current authorisation bypass nahi hoti. ||EN|| It is a versioned record identifying configuration, agent, model candidates, prompt, workflow and policies associated with a specific execution. It supports reproducibility, observability and auditability without bypassing current authorization.

### Q13. Kya har registry alag microservice honi chahiye? ||EN|| ### Q13. Should every registry be a separate microservice?

Nahi. Logical component boundaries ka matlab alag deployment unit nahi. Modular architecture se shuru karo aur scale, security isolation, ownership ya independent availability justify kare tab service alag karo. ||EN|| No. Logical component boundaries do not require separate deployment units. Begin with a modular architecture and extract services when scale, security isolation, ownership or independent availability justify extraction.

### Q14. Spring AI aur LangGraph ko ek hi control plane se kaise jodoge? ||EN|| ### Q14. How do you integrate Spring AI and LangGraph with the same control plane?

Framework-neutral configuration aur execution manifest contract publish karo. Java aur Python adapters approved capabilities resolve karte hain aur cell-local gateways ke through common policies lagu karte hain. ||EN|| Publish a framework-neutral configuration and execution manifest contract. Java and Python adapters resolve approved capabilities and enforce common policies through cell-local gateways.

### Q15. Config changes se model quality na bigde, ye kaise pakka karoge? ||EN|| ### Q15. How do you ensure that configuration changes do not degrade model quality?

Reviewed evaluation datasets maango, candidate ko approved baseline se milao, security aur quality gates lagu karo, controlled canary release karo aur regressions monitor karo. ||EN|| Require reviewed evaluation datasets, compare candidate results against approved baselines, enforce security and quality gates, perform controlled canary releases and monitor regressions.

### Q16. Policy administration aur policy enforcement mein kya fark hai? ||EN|| ### Q16. What is the difference between policy administration and policy enforcement?

Administration approved rules likhti aur publish karti hai. Enforcement trusted runtime context dekhkar asli resource boundary par un rules ka ulanghan rokti hai. ||EN|| Policy administration defines and publishes approved rules. Policy enforcement evaluates trusted runtime context and prevents actions that violate those rules at the actual resource boundary.

### Q17. Network partition ke dauran emergency revocation kaise sambhaloge? ||EN|| ### Q17. How do you manage emergency revocation during a network partition?

Alag emergency restriction mechanism, bounded freshness requirement aur protected workloads ke liye fail-closed behaviour use karo. Disconnected systems mein instant revocation ka vaada mat karo. ||EN|| Use an independent emergency restriction mechanism, bounded freshness requirements and fail-closed behavior for affected protected workloads. Do not promise instantaneous revocation across disconnected systems.

### Q18. Control plane ko privileged insider threats se kaise bachaoge? ||EN|| ### Q18. How do you protect the control plane from privileged insider threats?

Separation of duties, scoped admin permissions, critical changes par multi-party approval, hardware-protected signing keys, swatantra audit storage aur controlled emergency access lagao. ||EN|| Apply separation of duties, scoped administrative permissions, multi-party approvals for critical changes, hardware-protected signing keys, independent audit storage and controlled emergency access.

### Q19. Kisi department ke maujooda AI solution ko onboard kaise karoge? ||EN|| ### Q19. How do you onboard an existing departmental AI solution?

Security, model usage, tool contracts, data boundaries aur observability assess karo; eligible capabilities register karo aur approved policies aur interfaces se jodo, bina kaam karte component ko bekaar mein badle. ||EN|| Assess security, model usage, tool contracts, data boundaries and observability; register eligible capabilities and integrate them through approved policies and interfaces without unnecessarily replacing functioning components.

### Q20. Kya yeh control plane architecture production-ready hai? ||EN|| ### Q20. Is this control plane architecture production-ready?

Yeh production-oriented reference architecture hai. Production readiness ke liye workload validation, security assessment, model-risk approval, performance testing, disaster recovery exercises aur har critical invariant ka sabit enforcement chahiye. ||EN|| It is a production-oriented reference architecture. Production readiness requires workload validation, security assessment, model-risk approval, performance testing, disaster recovery exercises and demonstrated enforcement of all critical invariants.

## 41. Final Principal Architect Recommendation

Antim sutra: Centralized Control Plane + Federated Data Plane + Local Policy Enforcement + Distributed Quota Leasing + Immutable Configuration + Continuous Evaluation = Governed Enterprise AI Platform. ||EN|| The closing formula: Centralized Control Plane + Federated Data Plane + Local Policy Enforcement + Distributed Quota Leasing + Immutable Configuration + Continuous Evaluation = Governed Enterprise AI Platform.

```mermaid
flowchart TB
    CP["One logical CP: registries, governance, policy, configuration, quota, audit"]
    CP -. "Spring Boot + PostgreSQL + Kafka + signed artifacts" .-> A & B & C
    UI["React Portal + common G01 API Gateway"] --> A & B & C
    subgraph A["Cell A: Risk + Compliance"]
        PA["Local policy and quota"] --> AA["Spring AI / LangGraph"] --> GA["G02 RAG | G03 MCP | G04 LLM"]
    end
    subgraph B["Cell B: Protection"]
        PB["Local policy and quota"] --> AB["Spring AI / LangGraph"] --> GB["G02 RAG | G03 MCP | G04 LLM"]
    end
    subgraph C["Cell C: Support + Feedback"]
        PC["Local policy and quota"] --> AC["Spring AI / LangGraph"] --> GC["G02 RAG | G03 MCP | G04 LLM"]
    end
```

| Component | Proposed starting point |
|---|---:|
| Logical CP | 1 |
| CP logical modules | 18 |
| Initial management application | 1 modular Spring Boot application |
| Independent quota coordinator | 1 logical HA service |
| Local configuration management | Every execution cell |
| Business domains | 5 |
| Execution cells | 3 |
| Logical AI agents | 5 initially |
| Logical KBs | 6 |
| Core gateway types | 4 |
| Gateway deployments across cells | 10 (one G01 + three each of G02/G03/G04), excluding HA replicas |
| Existing proposed ADR catalog | 65 |

Physical service count depends on detailed workload profile, existing enterprise infrastructure, security boundaries.

**Centralized Control Plane + Federated Data Plane + Local Policy Enforcement + Distributed Quota Leasing + Immutable Configuration + Continuous Evaluation = Governed Enterprise AI Platform.**

V5.01 baseline unchanged. V5.02 is detailed extension. Code examples are representative design, not tested implementations. Quota thresholds, TTLs, SLOs, technology options and cost figures are proposed assumptions. No application implementation, migration or deployment.

### Next module — V5.03 Enterprise Cell-Based Execution Architecture

Cell isolation and blast radius; domain-to-cell mapping; Kubernetes/network isolation; cell-local RAG/MCP/LLM gateways; resource authorization; cross-cell interfaces; shared failure isolation; data residency; cell scalability, availability, onboarding and DR.

## 42. Official technical references

Official references aur verification note. Code aur numbers illustrative hain, tested implementation nahi. ||EN|| Official references and the verification note. Code and numbers are illustrative, not a tested implementation.

References retained from the original V5.02 explanation, with official URLs rather than transient chat citation identifiers. Confirm selected product versions and negotiated MCP specification before implementation.

- OPA signed bundles: https://www.openpolicyagent.org/docs/management-bundles
- OPA decision logs: https://www.openpolicyagent.org/docs/management-decision-logs
- OPA control plane concepts: https://www.openpolicyagent.org/docs/ocp/concepts
- MCP authorization security considerations: https://modelcontextprotocol.org/specification/2026-07-28/basic/authorization/security-considerations
- PostgreSQL row locking: https://www.postgresql.org/docs/current/explicit-locking.html
- PostgreSQL transaction isolation: https://www.postgresql.org/docs/current/sql-set-transaction.html
- Spring Security OAuth2: https://docs.spring.io/spring-security/reference/servlet/oauth2/
- Spring Security JWT resource server: https://docs.spring.io/spring-security/reference/6.5/servlet/oauth2/resource-server/jwt.html
- Amazon Bedrock token quota accounting: https://docs.aws.amazon.com/bedrock/latest/userguide/quotas-token-burndown.html
- Apache Kafka design/delivery semantics: https://kafka.apache.org/08/design/design/

### Portability and verification note

Dashboard, policy decisions, quota allocation, failure scenarios, coordinator scaling calculator and production readiness checklist have been translated into Markdown tables, formulas, Mermaid diagrams and checkboxes. Values are pedagogical examples. Mermaid blocks are portable source; actual diagram rendering and example code compilation/execution are not asserted. Minor clarifications to illustrative examples (UUID placeholders, quota accounting, stale authorization) do not modify the baseline or approve ADRs.
