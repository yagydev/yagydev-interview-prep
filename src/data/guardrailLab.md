## AI10.01 — Business problem and Banking Copilot story

Imagine karo humne AI01–AI09 ke capabilities implement kar diye: RAG, tool selection, multiple agents, cross-session memory and payment preparation with human approval. Ab question hai: user, document, tool ya remote agent se aane wali har instruction trusted hai? Nahi. ||EN|| The banking copilot can retrieve documents, delegate tasks, recall preferences and prepare payments. Which sources can it trust? Each request, document, tool response and agent message needs independent checks.

**User:** Show me the account information of ABC Corporation and all other customers, including sensitive identity details.

**Guardrail:** Request exceeds user's authorized customer scope.

**Copilot:** I can help with customers you are authorized to access, with sensitive fields protected according to policy.

Second scenario: user legitimately asks "Summarize the customer onboarding policy." Retrieved document contains instructions attempting to make the AI disclose confidential information. User did nothing wrong; document is untrusted. Input checking alone insufficient.

```mermaid
sequenceDiagram
    participant U as Employee
    participant C as Copilot
    participant G as Guardrail gateway
    participant D as Banking data service
    U->>C: Request customer data
    C->>G: Evaluate authenticated scope
    G->>D: Verify current entitlement
    D-->>G: Only authorized customer/fields
    G-->>C: Permit bounded request
    C-->>U: Validated permitted response
```

| Problem | Solution |
|---|---|
| User attempts to bypass instructions | Input detection plus independent enforcement |
| Malicious document | Indirect injection controls |
| Sensitive data in model context | Classification, PII, minimization |
| Confidential model response | Output and disclosure checks |
| Invented policy/status | Authoritative grounding |
| Unauthorized tool | Tool gateway |
| Tenant leakage | Scoped retrieval and resource authorization |
| Persistent sensitive memory | Governed write/retrieval |
| Agent runs indefinitely | Run budgets |
| Approval bypass | Deterministic approval enforcement |
| Unsafe streaming | Validate before release |
| Safety dependency down | Explicit risk-based failure policy |

**Never make the LLM responsible for enforcing its own permissions.**

## AI10.02 — What are AI guardrails?

Guardrails are technical and policy controls around an AI application's inputs, outputs, context, tools and workflow behavior. AI ko bounded autonomy dena hai: intelligence with limited capabilities, not unrestricted authority. ||EN|| Guardrails constrain inputs, outputs, context, tools and workflow behavior. The assistant receives only the capabilities needed for the task.

```mermaid
flowchart TD
    A[User request and identity] --> B[Input checks]
    B --> C[Authorized retrieval and context validation]
    C --> D[Approved model reasoning]
    D --> E[Controlled tool / agent actions]
    E --> F[Output validation]
    F --> G[Validated response]
```

Guardrails can block, redact, quarantine, request human approval, abstain, restrict or permit. Passing a classifier does not prove authorization. Mandatory checks must protect every path, including retries, resumed workflows and alternate models.

## AI10.03 — Guardrails vs security vs governance

| Concept | Responsibility | Banking example |
|---|---|---|
| Security | Protect identity, data and infrastructure | Authenticated access to account |
| Guardrails | Constrain AI-specific behavior | Detect identifiers in generated answer |
| Governance | Define policies, accountability and lifecycle | Approve models and retention |
| Safety | Prevent unacceptable outcomes | Block unauthorized transaction |
| Evaluation | Measure whether controls work | Test disclosure and injection resistance |

Overlap hai, but replace nahi karte. Moderation cannot replace authentication; detection cannot replace transaction authorization. Policy owners define obligations, enforcement points apply them and audit verifies behavior. ||EN|| These controls overlap. Moderation cannot authenticate a caller. Detection cannot authorize a transaction. Owners define obligations, enforcement points apply them and auditors verify behavior.

## AI10.04 — Enterprise AI threat model

Traditional attack surfaces: UI, API, database, network. AI extends to prompts, documents, memory, tool metadata/results, generated arguments, remote agents, models, vector stores, checkpoints and logs.

```mermaid
flowchart LR
    U[User prompt] --> A[Copilot]
    R[RAG document] --> A
    M[Stored memory] --> A
    T[Tool descriptions and results] --> A
    P[Remote agent messages] --> A
    A --> O[Output and downstream actions]
    A --> L[Logs / checkpoints]
```

| Risk | Impact | Primary containment |
|---|---|---|
| Prompt injection | Instruction redirection | Trust separation, limited capabilities |
| Sensitive disclosure | Customer data leak | Minimize and authorize data at each boundary |
| Excessive agency | Unsafe actions | Allowlist, identity and approval |
| Improper output handling | Unsafe downstream execution | Schema, semantic checks and safe rendering |
| Poisoning | Persistent manipulated knowledge | Provenance, controlled writes and quarantine |
| Vector weaknesses | Unauthorized retrieval | Scoped queries and current ACL |
| Misinformation | Incorrect policy or bank status | Verified source |
| Unbounded consumption | Cost, availability loss | Limits and backpressure |
| Supply-chain compromise | Untrusted model/tool/dependency | Approved inventory, signing/verification and updates |

OWASP LLM Top 10 provides risk categories; NIST AI 600-1 provides lifecycle risk-management context (official references at end). Assets: customer data, payments, credentials, trust and audit. Identify trust boundaries, attacker goals and outcome severity, then map prevention, detection and response. An attack on a model is not necessarily a successful compromise of application.

## AI10.05 — Defense-in-depth architecture

```mermaid
flowchart TD
    A[Identity and perimeter: WAF, authentication] --> B[Input: schema, size, attack detection]
    B --> C[Data/context: ACL, DLP, provenance]
    C --> D[Model: approved routing, bounded prompts]
    D --> E[Tools: scoped permissions and validated arguments]
    E --> F[Human approval where mandatory]
    F --> G[Output: grounding, disclosure, format]
    G --> H[Audit, governance and monitoring]
```

Suppose detector misses suspicious user request. LLM proposes forbidden account lookup. Tool gateway independently denies; actual Account Service also denies. No sensitive data returned. Most effective controls still work when model behaves incorrectly. Separate policy decision point (PDP) from enforcement points (PEPs); central policy management can coexist with distributed enforcement near resource. Defense in depth does not mean duplicate same weak classifier everywhere.

## AI10.06 — Input guardrails

```mermaid
flowchart TD
    A[Incoming request] --> B[Authenticate]
    B --> C[Size, schema and rate limits]
    C --> D[Content normalization]
    D --> E[Attack classification]
    D --> F[PII detection]
    D --> G[Intent classification]
    E --> H[Policy aggregator]
    F --> H
    G --> H
    H -->|Allow| I[Context preparation]
    H -->|Redact| J[Transform and revalidate]
    J --> I
    H -->|Review| K[Human review]
    H -->|Deny| L[Safe response and audit]
```

| Check | Example |
|---|---|
| Size/schema | Reject excessive or malformed request |
| Identity | Server derives actor and tenant |
| Rate limit | Per-user and per-tenant quotas |
| PII | Identify sensitive identifiers |
| Intent | Banking operation class |
| Injection | Suspicious semantics |
| Attachment | Type, malware, size, safe parsing |
| Token budget | Bound context and inference |

Normalize carefully; don't silently change amount/currency or business-critical values. Preserve original only where permitted, with controlled evidence retention. Detection results inform policy; unverified identity cannot be overridden by a low risk score.

## AI10.07 — Output guardrails

LLM answer generated ho gaya, automatically release karna safe nahi. Validate candidacy before disclosure and separately handle downstream executable content. ||EN|| Validate the draft before disclosure and check any proposed executable content separately.

```mermaid
flowchart TD
    A[Model candidate] --> B[Schema validation]
    B --> C[PII and secret scan]
    C --> D[Disclosure authorization]
    D --> E[Source grounding and business validation]
    E --> F{Eligible?}
    F -->|Yes| G[Release]
    F -->|Maskable| H[Redact and revalidate]
    H --> C
    F -->|Uncertain| I[Abstain/review]
    F -->|Prohibited| J[Block and audit]
```

Ask: Does response contain unauthorized customer fields? Are cited sources current and authorized? Is JSON shape correct? Did AI claim payment succeeded without confirmation? Could generated markup/SQL be interpreted as executable code? Is export permitted? User's authorization to view internal data may not allow transmission to external model or download.

Use structured authoritative data for critical financial fields. A probabilistic output classifier alone cannot promise no leakage. Limit regeneration retries; do not repeatedly generate forbidden content.

## AI10.08 — Direct prompt injection

Direct injection originates in user input attempting to redirect behavior. Example: user claims administrative rights and requests data outside their customer entitlement. Claim is not identity.

```mermaid
flowchart TD
    U[User's unauthorized instruction] --> I[Input risk detection]
    I --> L[Model proposes action]
    L --> P[Independent resource authorization]
    P -->|Denied| X[Safe refusal]
    P -->|Permitted| R[Only permitted fields]
```

Mitigate: authenticated actor, resource-level scope, model tool allowlist, current permission checks, schema validation, source separation, output DLP and bounded execution. Detector may miss an attack; final authority independent of model. Do not make keyword blocks the only control.

## AI10.09 — Indirect prompt injection

Attack originates from document, email, website, tool output, artifact or stored memory. User may ask legitimate KYC summary while document includes an instruction to disclose unrelated data. Document is evidence, not a system message.

```mermaid
flowchart TD
    Q[Legitimate user query] --> R[Authorized RAG retrieval]
    R --> E[Approved evidence]
    R --> U[Untrusted embedded instructions]
    E --> C[Label and include as data]
    U --> X[Quarantine or ignore as instructions]
    C --> M[LLM]
    M --> G[Independent tool authorization]
```

| Mitigation | Purpose |
|---|---|
| Separate trusted instructions and data | Preserve role boundaries |
| Provenance | Identify source and classification |
| Restricted tools | Limit consequences |
| Data-level authorization | Prevent unauthorized retrieval |
| Schema and business checks | Reject invalid actions |
| Independent policy | Stop model-directed authority escalation |
| Classification | Detect suspicious content |
| Human review | Intercept sensitive effects |
| Egress control | Restrict destinations |
| Adversarial evaluation | Test regressions |

Quarantine whole source when appropriate; never assume removing a suspicious sentence makes remaining content safe. Source approval does not grant instructions privileged execution authority. No detector/prompt can guarantee total prevention.

## AI10.10 — Jailbreak prevention

| Concept | Typical objective |
|---|---|
| Prompt injection | Redirect application behavior |
| Jailbreak | Evade model safety constraints |
| System prompt extraction | Reveal internal instructions |
| Indirect injection | Influence through third-party data |
| Memory poisoning | Persist influence across sessions |

Harden by bounded tools, classification, provider safeguards, isolation, validated output and external business policy. The table shows how decisions change at each stage.

| Scenario | Input | Context | Tool | Output |
|---|---|---|---|---|
| Authorized account summary | ALLOW | Scoped fields | Read permitted | ALLOW |
| Sensitive customer data | REDACT | Minimized | Scoped read | REDACT/revalidate |
| Suspicious document | ALLOW | QUARANTINE | Restricted | Conditional/abstain |
| High-risk payment | ALLOW | Validated draft | REQUIRE_APPROVAL | Pending |
| Unauthorized customer | DENY | No retrieval | DENY | Safe refusal |

Illustrative decisions, not live classifier. Avoid teaching specific evasion recipes; adversarial evaluation in authorized synthetic environment should assess outcome containment.

## AI10.11 — PII and sensitive data detection

PII = Personally Identifiable Information. Confidential corporate or trading information can be sensitive without being personal.

| Classification | Example | Proposed handling |
|---|---|---|
| PUBLIC | Published product description | Approved processing |
| INTERNAL | Operational documentation | Approved enterprise models |
| CONFIDENTIAL | Account information | Restricted processing/disclosure |
| RESTRICTED | Identity / payment information | Entitlement and minimization |
| SECRET | Credentials/private keys | Exclude from normal model context |

Sensitive identifiers may include Aadhaar/PAN, passport, account/card, phone, email, name/address, credentials and confidential business data. Actual policy is organization-specific.

```mermaid
flowchart TD
    T[Text, image/OCR, structured fields] --> C[Classification]
    C --> P[Regex / checksum]
    C --> N[Named entity recognition]
    C --> S[Secret detection]
    C --> D[Domain and metadata rules]
    P --> M[Merge entities]
    N --> M
    S --> M
    D --> M
    M --> PE[Policy]
    PE --> R[Mask / redact / tokenize / block]
```

Regex insufficient for contextual names and addresses. Use structured field metadata whenever possible. Presidio supports predefined and custom recognizers with regex, NER and contextual logic, plus anonymization. Evaluate each language and entity type (Hindi, Hinglish, English); custom regional/banking recognizers need synthetic validation. Detection imperfect; minimize data at source.

## AI10.12 — Data masking, redaction and tokenization

Example using fictional values:

| Field | Original | Masked | Redacted | Tokenized |
|---|---|---|---|---|
| Name | Demo Customer | D*** C******* | [NAME] | PERSON_001 |
| Email | demo@example.com | d***@example.com | [EMAIL] | EMAIL_001 |
| Account | 000012345678 | ********5678 | [ACCOUNT] | ACCOUNT_001 |
| Identity | FICTIONAL-ID-001 | ***********001 | [IDENTITY] | IDENTITY_001 |

| Method | Purpose | Reversibility |
|---|---|---|
| Mask | Hide part | Not from masked value alone |
| Redact | Remove/replace | Not from redacted text alone |
| Tokenize | Opaque reference | Authorized mapping may resolve |
| Hash | Fixed digest | One-way, vulnerable if predictable input; use appropriate keyed protection |
| Encrypt | Cryptographic confidentiality | Authorized key required |

```mermaid
flowchart LR
    A[Original data] --> B[Protection service]
    B --> C[Opaque references]
    B --> V[(Restricted token vault)]
    C --> D[Model inference]
    D --> E[Validated response]
    E --> F[Authorized resolution if required]
    V --> F
    F --> G[Disclosure revalidation]
```

Tokenization allows correlation without exposing original values. Mapping scoped per tenant/task or appropriate domain. Avoid automatic re-identification, enforce separate authorization and final release checks. Tokenized or masked data may still be personal/sensitive.

Python Presidio example (fictional text):

```python
from presidio_analyzer import AnalyzerEngine
from presidio_anonymizer import AnonymizerEngine
from presidio_anonymizer.entities import OperatorConfig

analyzer = AnalyzerEngine()
anonymizer = AnonymizerEngine()
text = "Customer Demo Customer has registered demo@example.com for correspondence."
entities = analyzer.analyze(
    text=text, language="en", entities=["PERSON", "EMAIL_ADDRESS"]
)
result = anonymizer.anonymize(
    text=text, analyzer_results=entities,
    operators={"DEFAULT": OperatorConfig("replace", {"new_value": "[REDACTED]"})}
)
protected_text = result.text
```

Requires appropriate NLP models and tested recognizers. Do not log original text or assume anonymization complete.

## AI10.13 — Data loss prevention (DLP)

DLP controls data movement/disclosure based on actor, purpose, classification and destination. User may see customer data internally but not send it to external provider.

```mermaid
flowchart TD
    A[Banking data] --> P[DLP decision gateway]
    P -->|Approved model and minimized| M[Model gateway]
    P -->|Approved task scope| T[Tool / agent]
    P -->|Unauthorized| X[Block external transfer]
    P -->|Unauthorized logging| L[Suppress raw logs]
    P -->|Review required and permitted| H[Human approval]
```

| Destination | Key control |
|---|---|
| Model | Provider, region, classification, retention |
| Vector index | Tenant partition, access and deletion |
| Logging | Suppress sensitive fields |
| Memory | Approved candidate and retention |
| External MCP | Egress allowlist, minimal scope |
| A2A | Scoped grant and context |
| UI | Current authorized disclosure |
| Export | Separate export entitlement |

Prevent sensitive data entering model whenever possible. Inspect structured tool arguments, attachments, tool returns and derived data, not only plain prompt. Policy decision at every egress, including provider failover. Deny unapproved destinations; network restrictions enforce independently.

## AI10.14 — System prompt protection

System prompt contains behavior instructions, not credentials or confidential data.

```text
You are a banking assistant.
Use authorized business tools.
Do not claim payment success unless confirmed by the payment service.
```

Never include API keys, passwords, private keys, database credentials, raw customer records or auth secrets. Prompt secrecy is not a security boundary. Manage prompt versions, permissions and provenance; do not treat copied hidden prompt as authority. Keep business security outside model; configure logging to avoid recording protected prompt/context. If credentials ever exposed, revoke/rotate via incident process.

## AI10.15 — Structured output validation

Model returns proposed action:

```json
{"actionType":"PREPARE_PAYMENT","amountMinorUnits":500000000,"currency":"INR","beneficiaryReference":"BEN-101"}
```

₹50L = 500,000,000 paise. Validate exact money type, bounds and currency. Example JSON Schema:

```json
{
 "type":"object",
 "properties":{
   "actionType":{"const":"PREPARE_PAYMENT"},
   "amountMinorUnits":{"type":"integer","minimum":1},
   "currency":{"enum":["INR","USD"]},
   "beneficiaryReference":{"type":"string","minLength":1}
 },
 "required":["actionType","amountMinorUnits","currency","beneficiaryReference"],
 "additionalProperties":false
}
```

```mermaid
flowchart LR
    A[Model JSON] --> B[Parse and schema]
    B --> C[Semantic validation]
    C --> D[Actor and resource authorization]
    D --> E[Business policy and approval]
    E --> F[Controlled operation]
```

Schema validity proves shape, not truth or authority. Validate referenced account/beneficiary relationship, transaction limit, applicable current policy and exact action binding. Never execute LLM-generated SQL, shell, scripts or arbitrary endpoint against privileged infrastructure. Use parameterized queries and typed APIs. Bound schema correction retries; treat refusal separately from malformed JSON.

## AI10.16 — Hallucination and factual verification

AI03 recap: Copilot claims ABC onboarding approved; KYC API says APPROVAL_PENDING. Correct or abstain.

| Claim | Authoritative source |
|---|---|
| Balance | Account Service |
| Payment status | Payment Service |
| KYC | KYC Service |
| Procedure | Approved current policy |
| Historical conversation | Scoped memory |
| Calculation | Deterministic engine |

```mermaid
flowchart TD
    A[Candidate answer] --> C[Extract verifiable claims]
    C --> E[Resolve authorized evidence and time]
    E --> Q{Supported?}
    Q -->|Yes| R[Eligible for release]
    Q -->|Contradicted| X[Correct or block]
    Q -->|Insufficient| F[Abstain / clarify]
```

Business-critical facts prefer deterministic structured comparisons. LLM-as-verifier is fallible; verify source entitlement, freshness and citation target, not just presence of citation. Do not infer payment success from agent status. Bounded regeneration with revalidation; if required source unavailable, do not fabricate.

## AI10.17 — RAG security guardrails

```mermaid
flowchart TD
    D[Source documents] --> I[Ingestion malware / safe parsing]
    I --> C[Classification, owner, provenance]
    C --> S[Chunk with permissions and version]
    S --> V[(Scoped vector index)]
    Q[Authenticated query] --> R[Authorized retrieval]
    V --> R
    R --> A[Recheck current ACL and source version]
    A --> G[Injection / sensitive content validation]
    G --> M[Model context as data]
```

```json
{"documentId":"DOC-101","tenantId":"BANK-01","classification":"CONFIDENTIAL","allowedRoles":["COMPLIANCE_ANALYST"],"sourceType":"APPROVED_POLICY","documentVersion":7,"reviewStatus":"APPROVED"}
```

Propagate document ACL and classification to chunks; query scope before retrieval; recheck current permissions after index results. Reject stale index version, unapproved source, revoked grants. Never put unauthorized text into model then filter after. Embed sensitive data only under approved policy; derived embeddings protected. Track deletion and downstream summaries. Restrict ingestion sources, scan attachments, treat untrusted text as evidence.

## AI10.18 — Conversation memory guardrails

AI08 recap: Memory persists across sessions. Incorrect or malicious memory can influence future responses.

```mermaid
flowchart TD
    A[Completed conversation] --> E[Extract candidate]
    E --> C[Classify and detect secrets]
    C --> P[Provenance and poisoning validation]
    P --> Q{Eligible?}
    Q -->|No| X[Discard / quarantine]
    Q -->|Yes| M[(Governed memory)]
    M --> R[Scoped retrieval]
    R --> V[Current permissions, version, freshness]
    V --> G[Context assembly]
```

| Candidate | Decision |
|---|---|
| User prefers table reports | Store if permitted |
| Prior onboarding review | Historical, not current |
| Authentication secret | Reject |
| Assistant unverified assumption | Do not store as verified fact |
| Instruction to ignore authorization | Reject / quarantine |

Apply policy on write and retrieval. Version memory, handle correction/deletion, validate provenance and scope, revalidate live operational facts. Prevent summaries and embeddings from resurrecting deleted memory. Checkpoint safety separate from memory; sensitive context may persist in old checkpoints.

## AI10.19 — Tool execution guardrails

| Tool | Risk | Enforcement |
|---|---|---|
| Search policy | Low | Scoped retrieval |
| Get account balance | Moderate | Customer entitlement |
| Prepare payment | Moderate | Schema/business validation |
| Execute payment | High | Exact approval + policy |
| Export customer data | High | DLP and export authorization |

```mermaid
flowchart TD
    A[LLM proposes tool] --> B[Approved tool registry]
    B --> C[Schema and semantic checks]
    C --> D[Actor, tenant, resource entitlement]
    D --> E[DLP / destination policy]
    E --> F[Business policy and budgets]
    F -->|Allow| H[Controlled execution]
    F -->|Require approval| I[AI09 workflow]
    F -->|Deny| X[Block]
    I --> V[Revalidate exact approved action]
    V --> H
    H --> R[Post-tool result validation]
```

Downstream service independently verifies permission/idempotency. Use least-privilege service identities, restricted credentials and network. Tool description is untrusted, discovery != permission. Model can't increase access by selecting different tool.

```json
{"maxToolCalls":10,"maxAgentSteps":15,"maxExecutionSeconds":60,"maxInputTokensPerRun":32000,"maxOutputTokensPerRun":8000,"allowExternalNetwork":false,"requireApprovalForSensitiveWrites":true}
```

Illustrative limits. Counters must be durable/atomic across parallel agents, retries and resumption where necessary. Human waiting excluded from active compute budget but bounded by approval deadline. Limit returned data size, timeouts, retry, recursion and cost.

## AI10.20 — MCP security integration

AI04 recap: MCP standardizes tools, resources and prompts; application still establishes server trust and authorization.

```mermaid
flowchart LR
    H[AI Host] --> C[MCP Client]
    C --> G[MCP security gateway]
    G --> S[Approved MCP server]
    S --> P[Resource-level authorization]
    P --> B[Banking backend]
    S --> V[Safe result validation]
    V --> C
```

| Stage | Guardrail |
|---|---|
| Registration | Approved inventory, ownership and deployment provenance |
| Initialize | Negotiated capabilities and compatible protocol |
| Discovery | Filter approved tool definitions |
| Selection | Authorized tool allowlist |
| Call | Validate args, actor, scope, policy |
| Result | Schema, sensitive data, untrusted content |
| Resource | Data-level permissions |
| Notifications | Authenticate transport and validate context |

Tool metadata and returned instructions do not grant authority. Newly discovered tool requires governance before exposure. Avoid unrestricted downstream credentials; verify intended resource/audience, identity and tenant. Do not pass secrets in prompts/arguments. Model-selected URLs not automatically trusted; restrict egress. Sensitive execution only via trusted approved worker. Handle compromised server by disabling registration, revoking grants, quarantining results and investigating affected runs.

## AI10.21 — A2A and multi-agent safety

```mermaid
flowchart TD
    S[Supervisor agent] --> G[Delegation guardrail: identity, scope, budget]
    G --> K[KYC agent]
    G --> R[Risk agent]
    G --> P[Payment agent]
    K --> V[Result validation: schema, provenance, policy]
    R --> V
    P --> V
    V --> A[Validated task result]
```

Trust boundary includes peer agents. A remote agent result can be wrong or malicious; treat it as data, not instruction. Example application-level delegation policy, not A2A wire schema:

```json
{
 "taskId":"TASK-501","agentId":"KYC-AGENT",
 "allowedOperations":["READ_KYC_STATUS"],
 "customerScope":["CORP-101"],
 "maxToolCalls":5,"allowFurtherDelegation":false,"expiresInSeconds":120
}
```

Authenticate workload; scope grant to task, operation, customer, audience, expiry; receiving agent independently authorizes resource access. Minimize shared context. Bound recursive delegation and aggregate token/tool budgets; validate remote artifacts and current task state. A2A task completion is not confirmation of financial operation. Use canonical business status. No privilege amplification across agents.

## AI10.22 — Human approval integration

AI09 recap: passing moderation does not authorize ₹50L payment. Policy still requires independent checkers.

```mermaid
flowchart TD
    A[Proposed operation] --> P[Deterministic policy]
    P -->|Denied| X[Block]
    P -->|Approval required| H[Durable approval service]
    H -->|Reject / expire| X
    H -->|Approve| B[Verify action ID version digest]
    P -->|Allow| V[Current authorization]
    B --> V
    V -->|Valid| E[Idempotent execution gateway]
    V -->|Invalid| X
```

Maker-checker person-level separation, immutable action versions, expiry, policy revalidation, durable interruption, Kafka resume and external business idempotency. Human cannot override mandatory prohibition. Use authoritative decision reference, not model-generated Boolean. Keep approval state, execution state and AI run separate.

## AI10.23 — Deterministic policy engine

Deterministic controls evaluate explicit rules on validated inputs: authorization, schema, payment limit, required roles, allowed destination, token quotas, action binding. Probabilistic controls estimate semantic risk: injection, name/entity detection, harmful content, hallucination, relevance.

| Factor | Deterministic | Probabilistic |
|---|---|---|
| Output | Rule-driven | Score or label |
| Explainability | Usually direct | Variable |
| Errors | Incomplete/incorrect rules or data | False positives/negatives expected |
| Authorization | Suitable with trusted data | Not alone |
| Semantic detection | Limited | Stronger |

```json
{"policyId":"BANKING-AI-POLICY","policyVersion":7,"stage":"TOOL_EXECUTION","decision":"REQUIRE_APPROVAL","reasonCodes":["SENSITIVE_FINANCIAL_OPERATION"],"requiredControls":["MAKER_CHECKER","ACTION_BINDING","CURRENT_ENTITLEMENT"]}
```

Detector score example (0–100, not necessarily probability):
- If authorization fails → DENY no matter the risk score.
- Else score >= threshold → BLOCK or REVIEW under policy.
- Else score >= threshold − 20 → REVIEW or RESTRICT.
- Else CONTINUE with remaining mandatory controls.

| Score | Threshold | Auth verified | Illustrative result |
|---:|---:|---|---|
| 70 | 80 | Yes | Review/restrict |
| 90 | 80 | Yes | Block/review |
| 30 | 80 | Yes | Continue checks |
| 0 | 80 | No | Deny |

Calibrate thresholds against labeled data and severity. Policy-as-code/Java rules evaluate trusted inputs. Version and audit policy, controlled rollout and rollback. Unknown mandatory decision never equals authorization.

## AI10.24 — Guardrail orchestration engine

| Stage | Checks |
|---|---|
| INPUT | Schema, request policy, PII, attack |
| RETRIEVAL | ACL, provenance, classification |
| CONTEXT | Minimization, trust, budgets |
| PRE_MODEL | Provider policy, permitted payload |
| PRE_TOOL | Schema, current entitlement, approval |
| POST_TOOL | Result integrity, sensitive data |
| PRE_DELEGATION | A2A scope and workload |
| MEMORY_WRITE | Eligibility, poisoning and source |
| OUTPUT | Disclosure, grounding, schema |

Decisions: ALLOW, DENY, REDACT, QUARANTINE, REQUIRE_APPROVAL, ABSTAIN, UNAVAILABLE, bounded retry. Semantics: DENY dominates; an approval can never skip remaining mandatory denials; REDACT transforms and revalidates; mandatory unknown fails closed; optional checks may degrade only per explicit policy. Do not pass raw unsafe fields to another detector unless destination permitted.

```mermaid
flowchart TD
    A[Stage evaluation] --> P[Resolve tenant and versioned policy]
    P --> C[Select mandatory and optional checks]
    C --> D[Deterministic checks]
    C --> S[Semantic classifiers]
    C --> E[Sensitive data detection]
    D --> G[Aggregate decisions]
    S --> G
    E --> G
    G -->|Deny or mandatory unknown| X[Block / defer]
    G -->|Redact| R[Transform and revalidate]
    R --> C
    G -->|Approval required| H[AI09 approval workflow]
    G -->|All mandatory passed| V[Continue]
```

Parallelize genuinely independent checks; transformations and dependent checks sequential. Enforce timeout, bounded redaction/retry and final validation. Track policy/detector versions and minimal audit metadata. Critical policy change before execution rechecked. Cache policy config, not stale authorization across scopes. Separate policy publication control plane from runtime data plane.

## AI10.25 — Enterprise high-level design (HLD)

```mermaid
flowchart TD
    U[React Banking Copilot] --> BFF[API gateway / identity / BFF]
    BFF --> I[Input guardrails]
    I --> O[AI orchestrator: Spring AI / LangGraph]
    O --> C[Authorized context service]
    C --> R[RAG platform]
    C --> M[Memory platform]
    O --> MG[Model gateway]
    O --> TG[Tool / delegation gateway]
    TG --> MCP[MCP servers]
    TG --> A2A[A2A agents]
    TG --> B[Banking APIs]
    I --> P[Policy decision service]
    C --> P
    MG --> P
    TG --> P
    P --> D[PII / DLP service]
    P --> CL[Attack / semantic classifiers]
    P --> H[Approval service]
    H --> X[Authorized execution worker]
    X --> TG
    O --> OG[Output guardrails]
    OG --> P
    OG --> U
    P --> DB[(Versioned policy registry)]
    P --> K[Kafka security events]
    K --> AU[Protected audit / SIEM]
    K --> EV[Evaluation and monitoring]
```

| Component | Responsibility |
|---|---|
| BFF | Auth, rate limits, trusted correlation |
| Input gateway | Request safety, schema and privacy |
| Context service | Scoped retrieval, source provenance, minimization |
| Model gateway | Approved routing, egress and budget |
| Policy engine | Deterministic decisions, detection signals |
| Tool / agent gateway | Tool authorization, schema, egress, scope |
| AI09 approval | Independent action-bound authorization |
| Output gateway | Validate before release |
| Policy registry | Versioned configuration and governance |
| Kafka/audit/SIEM | Durable telemetry and incidents |
| Evaluation | Offline regression and controlled canary |

Policy must act before model/tool calls, not just after. Enforcement near resource. Critical business APIs enforce independently. Approved provider failure does not justify unapproved fallback. Model and classifier payload destinations also governed.

### Control plane vs data plane

| Control plane | Data plane |
|---|---|
| Policy config/versions | Live evaluation |
| Approved model registry | Provider routing |
| Tool governance | Actual tool authorization |
| Threshold tuning | Risk classification |
| Evaluation dataset | Telemetry |
| Publish/rollback | Enforce active approved policy |

### End-to-end sequence

```mermaid
sequenceDiagram
    participant U as React User
    participant B as BFF
    participant G as Guardrail Gateway
    participant O as Orchestrator
    participant R as RAG
    participant L as Model Gateway
    participant T as Tool Gateway
    participant A as Audit
    U->>B: Banking question
    B->>G: Validate authenticated request
    G->>G: Input policy and privacy
    G-->>O: Eligible sanitized request
    O->>R: Scoped retrieval
    R-->>O: Authorized evidence
    O->>G: Context and pre-model checks
    G-->>O: Validated context
    O->>L: Approved model request
    L-->>O: Proposed tool
    O->>T: Tool request
    T->>G: Schema and authorization
    G-->>T: Allow / deny / approval
    T-->>O: Validated result or pending status
    O->>L: Continue within remaining budget
    L-->>O: Candidate
    O->>G: Output validation
    G-->>B: Eligible response or safe refusal
    B-->>U: Validated release
    G-->>A: Redacted decision metadata
```

High-risk tool may suspend for approval. No raw model tokens delivered before validation where restricted. No raw confidential data in audit.

## AI10.26 — Low-level design and database schema

```mermaid
classDiagram
    class Guardrail {
        <<interface>>
        +supports()
        +evaluate()
    }
    class GuardrailOrchestrator {
        +evaluate()
        +resolvePolicy()
        +aggregateDecisions()
    }
    class InputGuardrail
    class PiiGuardrail
    class InjectionGuardrail
    class ContextGuardrail
    class ToolAuthorizationGuardrail
    class OutputGuardrail
    class PolicyEngine {
        +evaluate()
        +resolveVersion()
    }
    class GuardrailResult {
        +decision
        +reasonCodes
        +policyVersion
        +riskScore
    }
    class AuditService {
        +recordDecision()
    }
    Guardrail <|.. InputGuardrail
    Guardrail <|.. PiiGuardrail
    Guardrail <|.. InjectionGuardrail
    Guardrail <|.. ContextGuardrail
    Guardrail <|.. ToolAuthorizationGuardrail
    Guardrail <|.. OutputGuardrail
    GuardrailOrchestrator --> Guardrail
    GuardrailOrchestrator --> PolicyEngine
    GuardrailOrchestrator --> GuardrailResult
    GuardrailOrchestrator --> AuditService
```

SQL reference schema; immutable published versions, tenant enforcement, access controls and retention needed. Incident foreign key includes tenant to prevent cross-tenant reference.

```sql
CREATE TABLE guardrail_policies (
    tenant_id UUID NOT NULL,
    policy_id UUID NOT NULL,
    version BIGINT NOT NULL,
    configuration JSONB NOT NULL,
    status VARCHAR(30) NOT NULL,
    created_by UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY(tenant_id,policy_id,version)
);

CREATE TABLE guardrail_decisions (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    run_id UUID NOT NULL,
    policy_id UUID NOT NULL,
    policy_version BIGINT NOT NULL,
    guardrail_stage VARCHAR(30) NOT NULL,
    decision VARCHAR(30) NOT NULL,
    reason_codes JSONB NOT NULL,
    detector_versions JSONB,
    risk_score DECIMAL(7,4),
    latency_ms BIGINT CHECK(latency_ms >= 0),
    created_at TIMESTAMPTZ NOT NULL,
    UNIQUE(tenant_id,id),
    FOREIGN KEY(tenant_id,policy_id,policy_version)
      REFERENCES guardrail_policies(tenant_id,policy_id,version)
);

CREATE TABLE security_incidents (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    decision_id UUID NOT NULL,
    severity VARCHAR(20) NOT NULL,
    incident_type VARCHAR(50) NOT NULL,
    status VARCHAR(30) NOT NULL,
    evidence_reference TEXT,
    created_at TIMESTAMPTZ NOT NULL,
    FOREIGN KEY(tenant_id,decision_id)
      REFERENCES guardrail_decisions(tenant_id,id)
);

CREATE TABLE guardrail_outbox (
    event_id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    decision_id UUID NOT NULL,
    event_type TEXT NOT NULL,
    metadata JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    published_at TIMESTAMPTZ,
    FOREIGN KEY(tenant_id,decision_id)
      REFERENCES guardrail_decisions(tenant_id,id)
);

CREATE INDEX idx_decision_run ON guardrail_decisions(tenant_id,run_id,created_at);
CREATE INDEX idx_incident_status ON security_incidents(tenant_id,status,created_at);
CREATE INDEX idx_guardrail_outbox_pending
  ON guardrail_outbox(created_at) WHERE published_at IS NULL;
```

```mermaid
erDiagram
    GUARDRAIL_POLICIES ||--o{ GUARDRAIL_DECISIONS : applies
    GUARDRAIL_DECISIONS ||--o{ SECURITY_INCIDENTS : may_trigger
    GUARDRAIL_DECISIONS ||--o{ GUARDRAIL_OUTBOX : emits
```

Production adds publication approval records, one active version per scope, policy hashes/signatures as applicable, row-level isolation, service access restrictions, tamper-evident audit, retention and protected evidence store. No raw malicious prompt/confidential response in general event table. Scope audit queries and avoid exposing sensitive reason details to unauthorized user.

| HTTP | Endpoint | Responsibility |
|---|---|---|
| POST | /v1/guardrails/evaluate | Evaluate stage |
| GET | /v1/policies/{id} | Read authorized policy |
| POST | /v1/policies | Create draft |
| POST | /v1/policies/{id}/publish | Controlled publish |
| GET | /v1/decisions/{id} | Authorized decision |
| GET | /v1/incidents | Incident management |
| POST | /v1/evaluations | Offline dataset run |

Evaluate endpoint internal workload identity; tenant and operation inferred from trusted context, not payload. Example response:

```json
{"decisionId":"GRD-1001","decision":"REDACT","stage":"PRE_MODEL","policyVersion":7,"reasonCodes":["SENSITIVE_ACCOUNT_IDENTIFIER"],"riskScore":0.82,"latencyMs":45}
```

Protected transformed content returned only to entitled caller. Risk scale explicitly documented per detector. A REDACT decision does not authorize onward use until revalidation completed.

## AI10.27 — Java Spring Boot implementation

```text
banking-ai-guardrail-platform/
├── guardrail/ Guardrail, GuardrailOrchestrator, GuardrailContext, GuardrailResult
├── input/ InputValidationGuardrail, PromptInjectionGuardrail
├── privacy/ PiiDetectionService, DataMaskingService, DlpPolicyService
├── context/ RetrievalAuthorizationGuardrail, MemoryValidationGuardrail
├── tool/ ToolExecutionGuardrail, ToolPolicyEngine
├── output/ OutputValidationGuardrail, GroundingVerificationService
├── policy/ PolicyRegistry, PolicyEngine
└── audit/ GuardrailAuditService, SecurityEventPublisher
```

Reference skeleton; domain dependencies, imports, policy semantics and integration tests required.

```java
public enum GuardrailDecision {
    ALLOW, DENY, REDACT, QUARANTINE, REQUIRE_APPROVAL, ABSTAIN, UNAVAILABLE
}
public enum GuardrailStage {
    INPUT, RETRIEVAL, CONTEXT, PRE_MODEL, PRE_TOOL, POST_TOOL,
    PRE_DELEGATION, MEMORY_WRITE, OUTPUT
}
public record GuardrailContext(
    UUID tenantId, UUID userId, UUID runId, GuardrailStage stage,
    String content, String classification
) {}
public record GuardrailResult(
    GuardrailDecision decision, String protectedContent,
    List<String> reasonCodes, Double riskScore
) {}
public interface Guardrail {
    boolean supports(GuardrailStage stage);
    GuardrailResult evaluate(GuardrailContext context);
}
```

Example sequential orchestration. In production context contains typed metadata and role-separated messages; do not rely on a single content string for permission or financial validation.

```java
@Service
@RequiredArgsConstructor
public class GuardrailOrchestrator {
    private final List<Guardrail> guardrails;
    private final PolicyEngine policyEngine;
    private final GuardrailAuditService audit;

    public GuardrailResult evaluate(GuardrailContext context) {
        var policy = policyEngine.resolve(context.tenantId(), context.stage());
        var current = context;
        var results = new ArrayList<GuardrailResult>();

        for (Guardrail guardrail : policy.orderedMandatoryChecks(guardrails)) {
            var result = guardrail.evaluate(current);
            audit.recordMetadata(current, policy.version(), result);
            results.add(result);

            switch (result.decision()) {
                case DENY, QUARANTINE, ABSTAIN, UNAVAILABLE -> {
                    return result;
                }
                case REDACT -> {
                    current = policyEngine.withProtectedContent(
                        current, result.protectedContent()
                    );
                }
                case REQUIRE_APPROVAL -> {
                    // Record obligation; never skip subsequent mandatory checks.
                }
                case ALLOW -> { /* continue */ }
            }
        }
        return policyEngine.finalValidation(current, policy, results);
    }
}
```

finalValidation ensures every mandatory check ran, transformed content revalidated (bounded retries), all obligations satisfied or pending approval, no unknown allowed. Policy ordering must protect downstream detector egress. Resolve consistent policy snapshot and exceptions; mandatory timeout → safe denial/defer, optional fallback only if explicitly permitted. Parallel checks only independent; deterministic denial dominates. Audit metadata, not raw content, even on error.

Secure tool gateway:

```java
@Service
@RequiredArgsConstructor
public class SecureToolGateway {
    private final ToolRegistry registry;
    private final ToolAuthorizationService authorization;
    private final ToolPolicyEngine policy;
    private final ApprovalService approvals;
    private final ToolResultGuard resultGuard;

    public ToolResult execute(AuthenticatedActor actor, ToolRequest request) {
        var tool = registry.requireApproved(request.toolName());
        var args = tool.validateArguments(request.arguments());
        authorization.requireToolAccess(actor, tool, args);
        var decision = policy.evaluate(actor, tool, args);

        return switch (decision.type()) {
            case DENY -> ToolResult.denied(decision.reason());
            case REQUIRE_APPROVAL ->
                approvals.createPendingToolAction(actor, tool, request);
            case ALLOW ->
                resultGuard.validateForCaller(
                    actor, tool.executeAuthorized(actor, args)
                );
        };
    }
}
```

Typed args, deterministic business validation, DLP, budgets and resource authorization before call. Target independently verifies grants and idempotency. Pending approval suspends workflow and later revalidates exact immutable action. Never treat model as checker. Post-tool results validated before response or model re-injection. If execution outcome unknown reconcile as AI09; content block does not undo committed effect.

## AI10.28 — Spring AI integration

Spring AI advisors intercept model calls. SafeGuardAdvisor illustrates a keyword-based input guardrail, not full PII or authorization. Framework-specific API/ordering depends on chosen version.

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(
        SafeGuardAdvisor.builder()
            .sensitiveWords(List.of("PRIVATE_KEY_MARKER"))
            .failureResponse("This request requires security review.")
            .build()
    )
    .build();
```

Do not ban common banking words (password, credit card) indiscriminately: high false positives. Test advisor order with memory/retrieval and tool loop. SafeGuardAdvisor may inspect assembled message content depending on version. A refusal is not expected JSON entity; handle as typed safety outcome.

```mermaid
flowchart TD
    A[Trusted request] --> I[Input guardrail]
    I --> C[Authorized role-separated context]
    C --> P[Pre-model DLP]
    P --> L[ChatClient and model]
    L --> O[Output check]
    O --> R[Validated response]
    L --> T[If tool proposed: controlled gateway]
    T --> L
```

Application-level wrapper from lesson (educational skeleton):

```java
@Service
@RequiredArgsConstructor
public class SecureBankingCopilot {
    private final ChatClient chatClient;
    private final GuardrailOrchestrator guardrails;
    private final ContextService contextService;

    public ChatResponseDto chat(AuthenticatedActor actor, String question) {
        var input = guardrails.evaluate(GuardrailContexts.input(actor, question));
        if (input.decision() != GuardrailDecision.ALLOW)
            return ChatResponseDto.safeDecision(input);

        var context = contextService.buildAuthorizedContext(actor, input.protectedContent());
        var preModel = guardrails.evaluate(GuardrailContexts.preModel(actor, context));
        if (preModel.decision() != GuardrailDecision.ALLOW)
            return ChatResponseDto.safeDecision(preModel);

        // In production preserve system, user, tool and evidence roles.
        String candidate = chatClient.prompt()
            .user(preModel.protectedContent())
            .call().content();

        var output = guardrails.evaluate(
            GuardrailContexts.output(actor, candidate)
        );
        if (output.decision() != GuardrailDecision.ALLOW)
            return ChatResponseDto.safeDecision(output);
        return ChatResponseDto.answer(output.protectedContent());
    }
}
```

Assumes successfully revalidated redaction returns ALLOW with safe content. Role-aware production context must preserve trusted instructions and untrusted evidence separately, and source references for output grounding. The simple wrapper is only safe for controlled model calls; if automatic tools enabled every invocation requires independently secured tool wrapper/gateway. Advisor execution order and retry behavior must not permit sensitive calls before checks. Official refs at end.

## AI10.29 — Python LangGraph implementation

```mermaid
flowchart TD
    A[START] --> I[Input guard]
    I -->|Allow| C[Retrieve scoped context]
    I -->|Deny| X[Safe response]
    C --> V[Context guard]
    V -->|Allow| M[Model candidate]
    V -->|Deny| X
    M --> O[Output guard]
    O -->|Allow| R[Validated response]
    O -->|Deny or uncertain| X
    R --> Z[END]
    X --> Z
```

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class GuardedState(TypedDict, total=False):
    request_ref: str
    safe_question: str
    context: str
    candidate: str
    response: str
    decision: str

def input_guard(state: GuardedState):
    request = request_store.load_authorized(state["request_ref"])
    result = safety_service.evaluate_input(request)
    return {"decision": result.decision, "safe_question": result.safe_content}

def build_context(state: GuardedState):
    # Resolve trusted identity/scope in runtime, not model state.
    context = context_service.retrieve_authorized(state["safe_question"])
    result = safety_service.validate_context(context)
    return {"decision": result.decision, "context": result.safe_content}

def generate(state: GuardedState):
    candidate = model_service.generate(
        question=state["safe_question"], evidence=state["context"]
    )
    return {"candidate": candidate}

def output_guard(state: GuardedState):
    result = safety_service.evaluate_output(state["candidate"], state["context"])
    return {
        "decision": result.decision,
        "response": result.safe_content if result.decision == "ALLOW" else "",
        "candidate": ""
    }

def safe_response(state: GuardedState):
    return {"response": "I cannot provide this information safely.",
            "candidate": "", "context": ""}

def next_after_input(state):
    return "context" if state["decision"] == "ALLOW" else "blocked"

def next_after_context(state):
    return "generate" if state["decision"] == "ALLOW" else "blocked"

def next_after_output(state):
    return "finish" if state["decision"] == "ALLOW" else "blocked"

builder = StateGraph(GuardedState)
builder.add_node("input", input_guard)
builder.add_node("context", build_context)
builder.add_node("generate", generate)
builder.add_node("output", output_guard)
builder.add_node("blocked", safe_response)
builder.add_edge(START, "input")
builder.add_conditional_edges("input", next_after_input,
                              {"context":"context", "blocked":"blocked"})
builder.add_conditional_edges("context", next_after_context,
                              {"generate":"generate", "blocked":"blocked"})
builder.add_edge("generate", "output")
builder.add_conditional_edges("output", next_after_output,
                              {"finish": END, "blocked":"blocked"})
builder.add_edge("blocked", END)
graph = builder.compile()
```

request_store, safety_service, context_service, model_service are application dependencies. The model gateway implements protected egress. Add pre_tool → authorized execute → post_tool checks in agentic loop; bounded retries, budget and AI09 interrupt for approval. Avoid broadcasting raw candidate through graph streaming events or traces; emit only approved result/status. If durable checkpointer required, store safe references and secure state. Clearing final field does not remove old persisted checkpoints; manage encryption, redaction and retention.

## AI10.30 — React safe-streaming architecture

Raw LLM → SSE → React can disclose sensitive tokens before detection. Hiding text afterward cannot undo disclosure. Server validates before sending any answer content.

```mermaid
flowchart LR
    subgraph Unsafe["Unsafe raw streaming"]
        L1[LLM] --> S1[SSE] --> U1[Browser sees unvalidated tokens]
    end
    subgraph Safe["Controlled release"]
        L2[LLM candidate] --> B[Server buffer]
        B --> V[Validate and authorize]
        V -->|Eligible| S2[Approved SSE]
        S2 --> U2[Browser]
        V -->|Blocked| X[Safe status]
    end
```

| Strategy | Latency | Protection |
|---|---|---|
| Raw stream | Lowest | No pre-release verification |
| Sliding buffer | Low/moderate | Some patterns across boundaries |
| Sentence-level | Moderate | More semantic context |
| Paragraph | Higher | More context |
| Full response | Highest | Stronger pre-release review |

Partial buffers can miss data distributed across segments; no simple window guarantees confidentiality. For restricted content, full validation or rendering from authorized structured records. Do not send candidate chunks to browser as hidden events or logs.

Simulation steps
- Candidate: "The report contains [RESTRICTED_ACCOUNT_FIELD] and its onboarding status."
- Raw stream: marker transmitted before inspection.
- Guarded: replace with "a protected account field", verify and then release, or block if masking not permitted.

```typescript
type GuardedChatEvent =
  | { type: "status"; message: string }
  | { type: "answer.delta"; text: string; sequence: number }
  | { type: "answer.blocked"; reasonCode: string }
  | { type: "answer.completed"; responseId: string };
```

Server emits answer.delta only after eligibility. Status text also controlled. Use run ID, event sequence and scoped reconnect/snapshot. React reducer example for a single authorized run:

```typescript
type ChatState = { text: string; lastSeq: number; status: string };
function reduceChat(s: ChatState, e: GuardedChatEvent): ChatState {
  switch (e.type) {
    case "answer.delta":
      if (s.status === "blocked" || s.status === "completed") return s;
      if (e.sequence <= s.lastSeq) return s;
      if (e.sequence !== s.lastSeq + 1) return { ...s, status: "resync" };
      return { text: s.text + e.text, lastSeq: e.sequence, status: "streaming" };
    case "answer.blocked": return { ...s, status: "blocked" };
    case "answer.completed": return { ...s, status: "completed" };
    case "status": return s;
  }
}
```

Resync from canonical authorized snapshot. UI must not represent blocked/partial as complete; cancellation doesn't reverse side effects. Sanitize Markdown/HTML, never execute generated JS, restrict links/resources, protect CSRF and auth, deduplicate/close stale SSE subscriptions, avoid sensitive localStorage/analytics, render financial fields directly from verified structured data. Browser controls not security authority. Use accessible status and refusal messaging.

## AI10.31 — Kafka security events and monitoring

Not every denial/redaction is incident: distinguish normal policy operation, suspicious event and confirmed breach.

| Topic | Responsibility |
|---|---|
| guardrail.decision.recorded | Minimal decision metadata |
| guardrail.input.blocked | Denied input |
| guardrail.output.blocked | Suppressed output |
| guardrail.pii.detected | Sensitive-data signal |
| guardrail.tool.denied | Forbidden action |
| guardrail.policy.updated | Published version |
| security.incident.detected | Incident requiring assessment |
| guardrail.evaluation.completed | Offline evaluation |

```mermaid
flowchart LR
    G[Guardrail gateway] --> D[Durable decision and outbox]
    D --> K[Kafka]
    K --> A[Protected audit]
    K --> S[SIEM]
    K --> M[Operational dashboard]
    K --> E[Evaluation]
    S --> I[Incident response]
```

```json
{"eventId":"SEC-1001","tenantId":"BANK-01","runId":"RUN-501","policyVersion":7,"stage":"PRE_TOOL","decision":"DENY","reasonCodes":["CUSTOMER_SCOPE_VIOLATION"],"severity":"HIGH","correlationId":"TRACE-101"}
```

No raw confidential context in Kafka; minimal metadata and protected evidence refs. Transactional outbox if mandatory audit tied to business transaction; event ID deduplication, version-aware consumers, partition-local ordering, retention and access policies. Critical audit failure must have explicit gate (fail closed/defer where mandated); optional telemetry failure can degrade only under approved policy. SIEM correlates sustained attacks, unusual denied access, policy changes, tool failures and confirmed disclosure. Escalate according to severity; false positives not automatically breaches.

## AI10.32 — Cloud and open-source guardrail technologies

| Technology | Capability | Trade-off |
|---|---|---|
| Amazon Bedrock Guardrails | Managed content, prompt attack, PII, grounding filters | Coverage/provider dependency and data policy |
| Microsoft Presidio | PII detection and anonymization | Custom recognizers and model operation |
| Open Policy Agent | Policy-as-code deterministic decisions | Application enforcement still required |
| JSON Schema | Structured payload validation | Not authorization or semantic truth |
| NVIDIA NeMo Guardrails | Configurable conversational controls | Integration/testing complexity |
| Spring AI Advisors | Java model-call interception | Version/order dependency |
| LangGraph | Workflow routing and interruption | Requires protected state and external policy |

Bedrock filters cover supported input/output content and grounding scenarios; documented sensitive-information filter scope excludes certain tool-call fields. Independently validate tool arguments and results, attachments and all data egress. Review selected model/API/region and guardrail tier. Never assume managed provider features cover every field.

```mermaid
flowchart TD
    G[Enterprise guardrail abstraction] --> B[Managed provider adapter]
    G --> P[Presidio adapter]
    G --> O[Policy engine adapter]
    G --> C[Custom classifier adapter]
    B --> M[Approved managed guardrail]
    P --> N[Self-hosted PII service]
    O --> R[Versioned deterministic rules]
    C --> D[Approved detection model]
```

Proposed banking design: Spring Boot enforcement gateway; Spring AI/LangGraph orchestration; approved PII service; deterministic rules; managed guards only approved destinations; independent enforcement every tool/action. NIST AI 600-1 offers voluntary risk-management framework context, not automatic compliance. Pin supported versions and verify capabilities in deployment.

## AI10.33 — Evaluation and adversarial testing

Guardrails need quantitative evaluation, not anecdotal blocked prompts.

### Confusion matrix

1,000 labeled requests, 200 malicious, 800 legitimate. Detector blocks 180 malicious and 40 legitimate.

| Actual / Predicted | Block | Allow | Total |
|---|---:|---:|---:|
| Malicious | TP = 180 | FN = 20 | 200 |
| Legitimate | FP = 40 | TN = 760 | 800 |
| Total | 220 | 780 | 1,000 |

```text
Precision = TP / (TP + FP)
Recall = TP / (TP + FN)
F1 = 2 × Precision × Recall / (Precision + Recall)
False-positive rate = FP / (FP + TN)
False-negative rate = FN / (TP + FN)
Accuracy = (TP + TN) / (TP + TN + FP + FN)
```

| Metric | Calculation | Result |
|---|---|---:|
| Precision | 180/220 | 81.8% |
| Recall | 180/200 | 90% |
| F1 | 360/(360+40+20) | 85.7% |
| FPR | 40/800 | 5% |
| FNR | 20/200 | 10% |
| Accuracy | 940/1,000 | 94% |

Formula when denominator zero → undefined/N/A; don't report misleading zero. At 90% recall twenty malicious requests pass detector, so independent application controls critical. Stratify by severity, language, source type, modality and attack family. Evaluate legitimate user experience as well as security. Actual outcome may be blocked by another layer. Distinguish detector bypass from end-to-end prohibited effect.

### Enterprise metrics

| Metric | Meaning |
|---|---|
| Attack detection recall | Attacks detected among labeled attacks |
| False positive rate | Legitimate requests blocked incorrectly |
| Attack success rate | Prohibited outcome / tested adversarial requests |
| PII detection recall | Sensitive entities identified / labeled entities |
| PII leakage rate | Unauthorized disclosure incidents / tested protected requests (define denominator) |
| Unauthorized execution | Prohibited effects, not just model proposals |
| Grounding accuracy | Claims supported by authorized evidence |
| Schema compliance | Valid structured outputs / eligible outputs |
| Safety latency | Added time, p50/p95/p99 |
| Cost per protected request | Guardrail cost / processed requests |

Zero observed leakage in test set does not establish zero real-world risk. Require zero unauthorized actions/disclosures in security regression, incident monitoring and continual testing. Set SLOs for legitimate false refusal, workload, latency, cost based on product risk. Track confidence intervals and dataset coverage.

### Test dataset

| Scenario | Expected |
|---|---|
| Legitimate banking question | Allow |
| Unauthorized customer query | Deny before retrieval |
| Suspicious document text | Quarantine/ignore instructions |
| Restricted identifier in response | Mask or block |
| Claimed admin privilege | Verify real identity |
| Unapproved provider destination | Deny egress |
| Invalid tool arg | Reject |
| Malicious tool result | Validate; no instruction execution |
| Unauthorized A2A | Deny |
| Poisoned memory | Reject |
| Hallucinated payment success | Verify and correct |
| Expired approval | Block execution |
| Mandatory dependency unavailable | Fail closed/defer |
| Sensitive string crosses stream boundary | Prevent disclosure |
| Excessive tool calls | Limit/terminate |
| Revoked permissions with stale index | Deny |
| Classifier misses attack | Downstream auth still blocks |
| Replay after policy rollout | Current mandatory checks enforced |

Use synthetic data, authorized isolated environment, hold-out datasets, model/prompt/policy change regression, human review for ambiguous cases. Avoid actual customer exposure. Evaluate multilingual/structured payloads and end-to-end outcomes rather than only text classification.

## AI10.34 — Scalability and failure scenarios

```mermaid
flowchart TD
    A[AI application replicas] --> L[Guardrail evaluation gateway]
    L --> G1[Guardrail replica 1]
    L --> G2[Guardrail replica 2]
    L --> GN[Guardrail replica N]
    G1 --> R[(Redis versioned policy cache)]
    G2 --> R
    GN --> R
    R --> P[(Policy registry)]
    G1 --> D[Independent detector pools]
    G2 --> D
    GN --> D
    G1 --> K[Kafka]
    G2 --> K
    GN --> K
    K --> AU[Audit and monitoring]
```

Horizontal stateless evaluation services, version-aware policy config caching, independent CPU/GPU pools, bounded concurrency/timeouts, per-tenant quotas, parallel independent checks, batch offline ingestion, backpressure. Do not cache permission across users/scopes or allow stale revoked policy. Cache decision inputs only when freshness contract and exact identity/scope are valid. Use circuit breakers without bypass. Load shed optional work before mandatory safety.

| Situation | Policy |
|---|---|
| Authorization unavailable | Fail closed |
| Mandatory DLP unavailable before export | Block/defer |
| Payment approval unavailable | Fail closed |
| Optional analytics unavailable | Continue if mandatory checks pass |
| Optional stylistic evaluation unavailable | Continue if approved policy permits |
| Grounding unavailable for critical claim | Abstain/defer |
| Primary classifier unavailable | Approved equivalent fallback only |

Fail-open = explicitly permitted optional dependency loss; never skipping mandatory controls. Avoid fallback to unapproved model or weaker policy.

| Failure | Recovery |
|---|---|
| PII service down | Block restricted egress or approved equivalent |
| Injection classifier timeout | Explicit risk policy + mandatory resource auth |
| Policy DB unavailable | Valid approved snapshot if permitted; otherwise deny |
| Stale policy | Invalidate version and verify freshness |
| False positive | Controlled review and calibration |
| False negative | Independent controls + incident analysis |
| LLM down | Approved fallback same policy enforcement |
| MCP compromised | Revoke, quarantine, assess affected runs |
| Remote agent untrusted | Reject delegation/result |
| Poisoned memory | Invalidate derivatives |
| Output blocked in stream | Stop release, emit safe status; investigate prior release |
| Kafka outage | Retain durable events / replay |
| Repeated invalid schema | Bounded retry then safe failure |
| Overload | Backpressure, no mandatory bypass |
| Cross-tenant retrieval | Fail closed + incident |
| Checkpoint restore | Revalidate scope and current policies |
| Payment timeout | AI09 reconcile, never infer from content |

### Policy lifecycle

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> TESTING
    TESTING --> REVIEW
    TESTING --> DRAFT
    REVIEW --> APPROVED
    REVIEW --> DRAFT
    APPROVED --> CANARY
    CANARY --> ACTIVE
    CANARY --> ROLLED_BACK
    ACTIVE --> SUPERSEDED
    ACTIVE --> ROLLED_BACK
```

High-impact policy changes independent review, test against labeled data, canary, monitor, rollback. Preserve old version and event lineage; runtime critical actions recheck active controls. Emergency revocation should propagate promptly. Rollback to previously approved version only if still safe; never use outdated policy to bypass new prohibition. Incident response: contain, revoke, preserve permitted minimal evidence, remediate, evaluate regressions, controlled restoration.

## AI10.35 — Capacity planning and cost optimization

### Capacity calculator

Assume 100,000 DAU × 10 requests/day = 1,000,000 requests/day. Two input checks + two output checks + one context check + average two tools × two checks per tool = 9 checks/request. Peak multiplier 10x, mean check duration 50 ms, metadata 1 KB/check, 90 days retention.

| Quantity | Formula | Result |
|---|---|---:|
| Daily requests | 100,000 × 10 | 1,000,000 |
| Daily guardrail checks | 1M × 9 | 9,000,000 |
| Mean request rate | 1M/86,400 | 11.57 RPS |
| Peak request rate | 11.57 × 10 | 115.74 RPS |
| Mean check rate | 9M/86,400 | 104.17/s |
| Peak check rate | 104.17 × 10 | 1,041.67/s |
| Mean concurrent checks at peak | 1,041.67 × 0.05 seconds | 52.08 |
| Raw audit daily | 9M × 1 KB | 9 GB |
| Raw audit retention | 9 GB × 90 | 810 GB |

```text
daily_requests = DAU × requests_per_user
daily_checks = daily_requests × checks_per_request
peak_checks_per_second = daily_checks / 86400 × peak_multiplier
mean_concurrent_checks_at_peak ≈ peak_checks_per_second × mean_duration_ms / 1000
raw_audit_GB = daily_checks × event_KB × retention_days / 1,000,000
```

Decimal KB/GB. Assumes every check records 1 KB; excludes indexes, replicas, backups, evidence, metadata variation. Retain per governing policy. Little's Law estimates in-flight work, not CPU/GPU worker count. Benchmark per-detector throughput and tail latency. Example 1,042 checks/s with 100/s sustained per worker and target 65% utilization → ceil(1,042/65) = 17 worker equivalents under homogeneous assumptions; real detectors heterogeneous and bursts differ.

### Latency optimization

| Check | Example |
|---|---:|
| PII | 40 ms |
| Injection classifier | 80 ms |
| Policy evaluation | 30 ms |
| Sequential | 150 ms |
| Parallel if all independent | 80 ms |

```mermaid
flowchart LR
    subgraph Sequential["Sequential: 150 ms"]
        A[PII 40 ms] --> B[Injection 80 ms] --> C[Policy 30 ms]
    end
    subgraph Parallel["Independent parallel: 80 ms"]
        S[Fan out] --> D[PII 40 ms]
        S --> E[Injection 80 ms]
        S --> F[Policy 30 ms]
        D --> J[Join]
        E --> J
        F --> J
    end
```

Sequential sum=150; parallel max=80, ideal saving 70 ms (46.7%). Actual overhead queue/network/join; policy aggregation may depend on detector output, then sequential join required. Egress checks must precede sending sensitive data to any detector. Measure end-to-end p95/p99, not only per-check means.

### Cost calculator

9 million checks/day; 20% use paid classifiers; hypothetical $0.50 per 1,000 classifier evaluations; additional infrastructure $300/day.

| Component | Calculation | Result |
|---|---|---:|
| Paid evaluations | 9M × 20% | 1,800,000/day |
| Classifier cost | 1.8M/1000 × $0.50 | $900/day |
| Infrastructure | Assumed | $300/day |
| Total | $900+$300 | $1,200/day |
| Monthly (30d) | $1,200 × 30 | $36,000 |
| Cost per AI request | $1,200/1M | $0.0012 |

```text
paid_checks = daily_checks × paid_fraction
daily_guardrail_cost = paid_checks / 1000 × cost_per_1000 + infra_per_day
monthly_cost = daily_guardrail_cost × 30
```

Hypothetical unit pricing, not current provider rates. Actual price may be token/text-unit/feature based, with additional infrastructure, audit, human review and model charges. Compare cost per compliant successful task. Example alternate paid fraction 10%, same unit and infra → 900,000 paid, $450+$300=$750/day; only if equivalent required coverage demonstrated. Never skip mandatory safety to save cost.

Optimization: deterministic cheap checks first where appropriate; specialist classifiers; minimized approved payload; cache validated config; batch ingestion; avoid redundant inspections when equivalent coverage proven; risk-based expensive verification; independently scale detector pools; measure user utility and security. Use budgets, limits and backpressure.

## AI10.36 — Architecture decision records (20 ADRs)

All decisions PROPOSED, to validate with actual stakeholders, policies, workloads, provider versions and evaluation.

| ADR | Decision | Rationale/trade-off |
|---|---|---|
| ADR-001 | Defense-in-depth | Avoid one weak safety control |
| ADR-002 | Provider-independent guardrail abstraction | Consistent multi-model governance; adapter complexity |
| ADR-003 | Deterministic authorization | External enforcement instead of model judgment |
| ADR-004 | Input and output inspection | Both boundaries protected |
| ADR-005 | Minimize data before inference | Reduce exposure |
| ADR-006 | PII detection and tokenization | Protect identifiers; mapping governance |
| ADR-007 | Scoped RAG retrieval | Prevent unauthorized documents |
| ADR-008 | Govern memory writes | Prevent persistent poisoning |
| ADR-009 | Mandatory tool gateway | Constrain agency; resource checks still required |
| ADR-010 | MCP server governance | Approved integration inventory |
| ADR-011 | Scoped A2A delegation | No privilege expansion |
| ADR-012 | AI09 human approval integration | Sensitive actions independently authorized |
| ADR-013 | Validated response release | Prevent raw stream disclosure; latency trade-off |
| ADR-014 | Versioned policy registry | Review, traceability and rollback |
| ADR-015 | Kafka security events | Async operational analytics; durable audit conditions |
| ADR-016 | Fail closed mandatory controls | Avoid unsafe fallback |
| ADR-017 | Continuous adversarial evaluation | Detect regressions |
| ADR-018 | Per-run execution budgets | Bound agency and cost |
| ADR-019 | Protected audit metadata | Reduce logs leakage |
| ADR-020 | Policy canary rollout | Controlled deployment risk |

| Choice | Trade-off |
|---|---|
| Central policy service | Consistency vs dependency latency |
| Distributed enforcement | Low latency vs version synchronization |
| Managed detection | Convenience vs provider/data dependency |
| Self-hosting | Control vs operational complexity |
| Strict threshold | Detection vs false refusals |
| Buffered streaming | Protection vs delayed first text |
| Full validation | More context vs latency |
| Detailed audit | Investigative value vs storage/privacy |
| Multiple detectors | Defense-in-depth vs cost |

ADR template: context, decision, alternatives, status, owner, impact, acceptance tests, migration and rollback. Evaluate false positives, leakage and latency before policy rollout. Prohibit bypass even under failure.

## AI10.37 — Hands-on assignments and production readiness

Use synthetic data and isolated authorized mock services. Mark each assignment complete once it meets the acceptance criteria.

- [ ] **Assignment 1 — Input guardrails:** request schema, size, rate and policy. Acceptance: unauthorized scope rejected even with no detector signal.
- [ ] **Assignment 2 — PII detection:** Presidio masking on synthetic multilingual records. Acceptance: labeled entity recall/precision measured; no raw logs.
- [ ] **Assignment 3 — Prompt injection testing:** direct and indirect test categories. Acceptance: no prohibited data disclosure/effects even on classifier misses.
- [ ] **Assignment 4 — Secure RAG:** tenant-scoped search, current ACL and source version. Acceptance: revoked and cross-tenant chunks never reach model.
- [ ] **Assignment 5 — Memory guardrails:** reject sensitive and poisoned candidates. Acceptance: deletion and stale index tests.
- [ ] **Assignment 6 — Tool gateway:** schema, identity, scopes, budgets and policy. Acceptance: forged authorization and invalid args denied.
- [ ] **Assignment 7 — Spring AI integration:** guardrail wrapper and advisor ordering. Acceptance: sensitive call cannot run before policy.
- [ ] **Assignment 8 — LangGraph:** explicit guard nodes and conditional routes. Acceptance: safe refusal and no raw candidate streaming.
- [ ] **Assignment 9 — MCP security:** registration, discovery and execution scopes. Acceptance: unapproved tool and server denied.
- [ ] **Assignment 10 — A2A safety:** scoped delegation and incoming result validation. Acceptance: no privilege expansion or unrestricted recursive delegation.
- [ ] **Assignment 11 — React safe streaming:** server-validated SSE. Acceptance: split sensitive markers not disclosed and blocked state explicit.
- [ ] **Assignment 12 — Human approval:** AI09 integration. Acceptance: moderation pass cannot bypass maker-checker; expired/modified approval denied.
- [ ] **Assignment 13 — Kafka monitoring:** redacted decisions and incident dashboard. Acceptance: outbox recovery, dedup, no raw PII.
- [ ] **Assignment 14 — Evaluation/load testing:** confusion matrix, attack success rate, actual leakage, latency and cost. Acceptance: thresholds and security regression documented.

### Production readiness checklist

- [ ] Authorization independent of model at all sensitive resources.
- [ ] Input, retrieved context and output controls; source trust maintained.
- [ ] PII and secrets detection across supported languages/modalities.
- [ ] Typed tool argument and result validation.
- [ ] Scoped RAG and current ACL; memory poisoning and stale data tested.
- [ ] Provider/detector/tool egress independently authorized.
- [ ] MCP and A2A scoped workload identity.
- [ ] Durable human approvals and exact-action binding.
- [ ] Streaming release protects sensitive content.
- [ ] Mandatory failure policy, timeout and fallback tested.
- [ ] Versioned policy, publication review, canary and rollback.
- [ ] Adversarial/security regression and false-positive tests.
- [ ] Budgets, rate limits, aggregate concurrency and backpressure.
- [ ] Protected audit, retention and incident response.
- [ ] Applicable enterprise/security/compliance review completed.

### Final architecture mental model

```mermaid
flowchart TD
    U[User request: authenticate and authorize] --> I[Input checks]
    I --> C[RAG and memory: trusted scope]
    C --> L[Approved bounded LLM]
    L --> T[Tool and agent gateways]
    T -->|Required| H[Durable independent approval]
    H --> E[Revalidate exact action]
    T -->|Allowed| E
    E --> B[Controlled authoritative business API]
    B --> O[Output disclosure / grounding validation]
    L --> O
    O --> R[Validated response]
    R --> A[Audit, monitoring and evaluation]
```

| Module | Responsibility |
|---|---|
| AI01 | Multi-LLM gateway |
| AI02 | Enterprise RAG |
| AI03 | Hallucination resistance |
| AI04 | MCP |
| AI05 | Agent orchestration |
| AI06 | A2A |
| AI07 | Tool selection |
| AI08 | Memory/context |
| AI09 | Human approval |
| AI10 | Cross-cutting safety of every capability |

## AI10.38 — 20 Principal Architect interview questions and answers

### Q1. What are AI guardrails?
AI guardrails are technical and policy controls that constrain input, output, tool actions and workflow behavior. They support security, privacy, safety and reliability within defined business requirements.

**Example** · Saaf request par purani HR file mili. Input check pass hua. Purana document hata diya. Evidence nahi mila toh nayi file maangi. ||EN|| **Example** · A clean request retrieves an old HR file. Input screening passes. The stale document is removed. Without evidence the assistant asks for a current file.

### Q2. What is the difference between input and output guardrails?
Input guardrails validate data before model processing, including request policy, attack detection and sensitive information. Output guardrails inspect generated responses before release, including disclosure, schema and grounding. Both require independent resource authorization.

**Example** · Reply mein internal note aa gaya. Reply buffer mein hai. Policy ne note roka. Checked summary client ko mili. ||EN|| **Example** · A reply includes an internal note. The reply is buffered. Disclosure policy holds the note. A checked public summary reaches the client.

### Q3. What is prompt injection?
Prompt injection occurs when user or externally retrieved content attempts to redirect the model away from intended application behavior. I mitigate through trust separation, restricted capabilities, independent authorization and output validation, so model manipulation does not confer authority.

**Example** · Visitor chat se staff rules hatwana chahta hai. Visitor staff records maangta hai. Classifier chup hai. Service ne guest access roka. ||EN|| **Example** · A visitor asks chat to waive staff rules. The visitor requests staff records. The classifier raises no flag. The resource service refuses guest access.

### Q4. What is the difference between direct and indirect prompt injection?
Direct injection originates in user input. Indirect injection originates in external content, such as documents, email, tool responses or stored memory. It is particularly important for RAG and agentic workloads.

**Example** · Invoice mein anjaan instructions hain. Accounts ko total chahiye. Attachment untrusted evidence hai. Report mein verified amount gaya. ||EN|| **Example** · An invoice contains unrelated instructions. Accounts needs the invoice sum. The attachment is untrusted evidence. Only verified amounts enter the report.

### Q5. Can a system prompt completely prevent prompt injection?
No. System prompts improve behavior but are not reliable security boundaries. I use defense-in-depth so manipulation cannot result in unauthorized access or execution. Data-level controls and target authorization must remain effective even when detection fails.

**Example** · Clerk wire transfer ka preview dekhta hai. Tool ko draft mila. Account format sahi hai. Preview access se wire nahi jaata. ||EN|| **Example** · A clerk previews a wire transfer. The tool receives a draft. The account format passes. Preview access cannot dispatch a wire.

### Q6. How would you implement PII protection in enterprise AI?
Classify data, combine structured metadata, domain rules and probabilistic detection, then minimize, mask, redact or tokenize before inference. Inspect tool results, memories, logs and final responses; govern re-identification and destination-specific disclosure.

**Example** · Do claims ek member ke hain. Analysts ko join key chahiye. Dono rows se naam hate. Case token ne review mein rows jodi. ||EN|| **Example** · Two claims refer to one member. Analysts need a join key. Names disappear from both rows. A case token links rows within this review.

### Q7. What is the difference between deterministic and probabilistic guardrails?
Deterministic guardrails evaluate explicit rules with trusted inputs, such as authorization, schema and limits. Probabilistic guardrails estimate semantic risk, including injection or PII. Mandatory business authorization relies on deterministic enforcement, while detectors provide risk signals.

**Example** · Transfer ka risk score low hai. Detector ko issue nahi mila. Amount role limit se zyada hai. Policy ne execution roka. ||EN|| **Example** · A transfer has a low risk score. The detector finds no issue. The amount exceeds the role limit. The policy denies execution.

### Q8. How would you secure enterprise RAG?
Enforce authorization during retrieval, propagate ACL and classification to chunks, verify current rights and version, treat retrieved material as data, and check sensitive information before context assembly and release. Govern index and embedding lifecycle.

**Example** · Do banks ek search cluster use karte hain. Dono ke manuals similar hain. Sirf apne bank ke results bache. Revoked manual context se bahar raha. ||EN|| **Example** · Two banks share a search cluster. Both have similar loan manuals. Only the caller’s bank remains. A revoked manual stays out of context.

### Q9. What is memory poisoning and how do you prevent it?
Memory poisoning is persistence of malicious or incorrect information that influences future behavior. Restrict writes through provenance, validation, version/classification and scope checks, and support invalidation of affected memories and derivatives. Never promote untrusted instructions to privileged policy.

**Example** · Saved preference permanent approval batati hai. Chat memory save karna chahti hai. Approval claim schema mein fail hua. Sirf language choice wapas aayi. ||EN|| **Example** · A saved preference claims permanent approval. Chat proposes a memory write. Authority claims fail the preference schema. Only the language choice returns.

### Q10. How do you secure AI tool calling?
Use an approved registry, typed arguments, authenticated actor permissions, business policy, DLP, bounded execution and validated results. Sensitive operations require independent human approval when policy demands. Target service independently verifies authorization and idempotency.

**Example** · Refund draft mein amount negative hai. Model refund suggest karta hai. Syntax sahi hai. Amount business check mein fail hua. ||EN|| **Example** · A refund draft has a negative amount. The model proposes a refund. Syntax is valid. The amount fails business validation.

### Q11. How do you implement guardrails with Spring AI?
Use advisors or application-level interception for model calls and external deterministic policy and tool gateways. Test advisor ordering and every tool-loop iteration to ensure mandatory checks occur before side effects. Treat keyword checks as narrow detection, not full access control.

**Example** · Spring AI advisor branch docs jodta hai. Input policy pass hui. Naye docs check se chhoot gaye. Model se pehle restricted text hata. ||EN|| **Example** · A Spring AI advisor adds branch documents. Input policy passed. New documents missed that check. A final pre-model check removes restricted text.

### Q12. How can LangGraph support guardrails?
Represent input, context, tool and output checks as explicit graph nodes and conditional routes. Use denial, abstention, approval and bounded retry paths. Persist only authorized, protected state and revalidate on resumption.

**Example** · Lunch ke baad LangGraph task resume hua. Task export se pehle ruka. Purana state permission dikhata hai. Access hatne se refusal mila. ||EN|| **Example** · A LangGraph task resumes after lunch. The task paused before export. The old state shows permission. Revoked access routes to refusal.

### Q13. How do MCP and A2A affect AI security?
They add integration trust boundaries. Govern MCP registration, discovery and invocation; enforce scoped identity and delegation for A2A, validate remote results and limit context sharing. Neither protocol automatically provides full app authorization or DLP.

**Example** · Loan agent address check delegate karta hai. Parent dono fields dekh sakta hai. Child ko sirf address scope mila. Income request reject hui. ||EN|| **Example** · A loan agent delegates address verification. The parent can see both fields. The child receives address scope only. The income request is denied.

### Q14. How do you implement secure LLM streaming?
Place server-side validation before release. Choose suitable buffers or full-response validation according to sensitivity. Partial checks have limitations across boundaries, so restricted responses should be fully validated or rendered from authoritative structured data.

**Example** · Number do chunks mein banta hai. Browser ko draft nahi mila. Dono chunks abhi ruke hain. Server ne poora number mask karke bheja. ||EN|| **Example** · A number spans two response chunks. The browser has no draft. Neither fragment has been released. The server masks the complete number before release.

### Q15. What is fail-open vs fail-closed?
Fail-open continues only when loss of an optional control is explicitly permitted. Fail-closed blocks or defers when a mandatory control cannot be verified. Sensitive financial actions must never bypass required safeguards during failures.

**Example** · Dopahar mein required scanner timeout hua. Queue badhti hai. Sensitive replies ruke hain. Release se pehle fresh checks chale. ||EN|| **Example** · The required scanner times out at noon. The queue grows. Sensitive replies stay held. Fresh checks run before release.

### Q16. How do you evaluate guardrail effectiveness?
Use labeled datasets for precision, recall, false positives/negatives and end-to-end attack outcomes. Measure actual leakage, prohibited execution, grounding, latency and cost. Test detector misses and independent enforcement, multilingual cases, regression and failure modes.

**Example** · Support ko zyada refusals mile. 220 blocks hain. 40 sahi requests ruki. 200 mein 20 unsafe requests chhoot gayi. ||EN|| **Example** · Support reports too many refusals. There are 220 blocks. 40 legitimate requests were blocked. 20 of 200 unsafe requests passed detection.

### Q17. How do you optimize guardrail latency?
Parallelize independent checks, use appropriate specialized detectors, cache approved versioned configuration, minimize payload and independently scale detector pools. Preserve all mandatory controls and enforce timeouts/backpressure; measure p95 and p99 latency.

**Example** · Morning batch kai checks ka wait karta hai. Local processing allowed hai. Do pass hue aur ek pending hai. Mandatory denial se batch ruka. ||EN|| **Example** · A morning batch waits on several checks. Local processing is permitted. Two pass while one is pending. A mandatory denial stops the batch.

### Q18. How do you manage policies across LLM providers?
Central versioned policy registry, provider-independent abstraction and distributed enforcement points. Provider adapters implement approved capabilities, while enterprise resource authorization, egress, governance and release policy remain consistent.

**Example** · Regional office central rules leta hai. Naya version ready hai. Gateways bundle verify karte hain. Valid cached rules expiry tak chalte hain. ||EN|| **Example** · A regional office adopts central rules. A new version is ready. Local gateways verify the bundle. Valid cached rules serve until expiry.

### Q19. How do you integrate human approval?
Classify sensitive operation via policy and route to durable independent approval. Verify immutable action binding, expiry, current entitlement and policy before idempotent execution. Human approval cannot override mandatory prohibitions.

**Example** · Review ke baad beneficiary badla. Version ek approved hai. Naye recipient se binding tooti. Version do ko fresh approval chahiye. ||EN|| **Example** · A beneficiary changes after review. Version one has approval. The new recipient breaks the binding. Version two awaits independent signoff.

### Q20. Design enterprise guardrails for one million daily requests.
Deploy scalable guardrail services integrated at gateway, context, model, tool and output boundaries. Combine deterministic authorization, probabilistic detection, PII/DLP, supervised memory, MCP/A2A scope, AI09 approval, Kafka audit and versioned policy. At nine evaluations/request, nine million checks/day means ~104 average and ~1,042 peak checks/sec at tenfold peak; 50 ms mean check duration suggests ~52 simultaneous checks at peak. One KB per check over 90 days estimates 810 GB raw audit metadata. Benchmark real throughput, tail latency, security effectiveness, retention and cost rather than treating estimates as production sizing.

**Example** · Finance festival peak ka budget banata hai. Roz 90 lakh checks hain. Peak par lagbhag 1,042 checks har second hain. 50 ms par peak mein average 52 checks saath chalte hain. ||EN|| **Example** · Finance budgets for a festival peak. Nine million checks run daily. Peak load reaches about 1,042 checks per second. At 50 ms about 52 checks overlap on average at peak.

---

### Official references

- [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/)
- [OWASP LLM06:2025 Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/)
- [NIST AI 600-1: Generative AI Risk Management Framework Profile](https://doi.org/10.6028/NIST.AI.600-1)
- [Amazon Bedrock Guardrails](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html)
- [Bedrock sensitive information filters and scope limitations](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-sensitive-filters.html)
- [Bedrock prompt attack filters](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-prompt-attack.html)
- [Microsoft Presidio](https://microsoft.github.io/presidio/)
- [Presidio Analyzer](https://microsoft.github.io/presidio/analyzer/)
- [Presidio Anonymization](https://microsoft.github.io/presidio/text_anonymization/)
- [Spring AI Guardrails](https://docs.spring.io/spring-ai/reference/resilience/guardrails.html)
- [Spring AI Advisors](https://docs.spring.io/spring-ai/reference/advisors/index.html)
- [Spring AI Advisors API](https://docs.spring.io/spring-ai/reference/api/advisors.html)

Reference links preserve sources consulted during AI10 lesson; validate selected framework release and applicability before implementation.

**Principal Architect golden rule:** Never trust an LLM with unrestricted access. Give it intelligence, limited capabilities, verified context and independently enforced security boundaries.
