# Mapping one design across AWS, Azure and Google Cloud

Interviewers often ask for the same design on a different cloud. Clients often have a cloud already. The skill is to design in terms of capabilities first, then map each capability to a provider's service. Service names change often, so treat the table below as a starting point and check current documentation before you commit.

## The decision

Design with **capability names** (model access, retrieval, orchestration, guardrails, identity, observability), pick services second. This keeps the design portable and shows that you understand the function, not only the brand.

## A capability map

| Capability | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| Hosted foundation models | Amazon Bedrock | Azure OpenAI and Azure AI Foundry model catalogue | Vertex AI model garden |
| Custom and open-weight model hosting | SageMaker endpoints, Bedrock custom models | Azure Machine Learning endpoints | Vertex AI endpoints |
| Vector and hybrid search | OpenSearch, Aurora with pgvector, Bedrock knowledge bases | Azure AI Search, Cosmos DB, PostgreSQL with pgvector | Vertex AI Vector Search, AlloyDB with pgvector |
| Document extraction | Textract | Azure AI Document Intelligence | Document AI |
| Agent runtime and tools | Bedrock Agents, Lambda, Step Functions | Azure AI Foundry agents, Functions, Logic Apps | Vertex AI Agent Builder, Cloud Functions, Workflows |
| Guardrails and content safety | Bedrock Guardrails | Azure AI Content Safety | Vertex AI safety settings and filters |
| Identity and access | IAM, Cognito | Microsoft Entra ID, managed identities | Cloud IAM, Workload Identity |
| Secrets and keys | Secrets Manager, KMS | Key Vault | Secret Manager, Cloud KMS |
| API gateway and ingress | API Gateway, ALB | API Management, Front Door | API Gateway, Apigee |
| Messaging and events | SQS, SNS, EventBridge, MSK | Service Bus, Event Grid, Event Hubs | Pub/Sub |
| Containers | EKS, ECS, Fargate | AKS, Container Apps | GKE, Cloud Run |
| Observability | CloudWatch, X-Ray | Azure Monitor, Application Insights | Cloud Monitoring, Cloud Trace |
| Private connectivity | PrivateLink, VPC endpoints | Private Link | Private Service Connect |

Check which models and features are available in your required region, because availability varies by provider and region.

## Questions that differ by provider

- **Data handling:** does the service retain prompts, train on them, or store logs? Which regions? Is customer-managed encryption available?
- **Quotas:** tokens per minute and requests per minute differ, often by model and region. Plan for quota increases and for a second region or provider.
- **Network model:** can the model endpoint be reached privately, without crossing the public internet?
- **Identity:** can workloads authenticate with managed identities, with no keys in code?
- **Cost model:** on-demand tokens, provisioned throughput, committed use. Provisioned capacity helps steady loads and hurts spiky ones.
- **Feature gaps:** guardrails, evaluation tooling and agent frameworks differ in maturity. Be ready to bring your own.

## A portable design

Keep these layers independent of the cloud:

1. **Gateway** with routing, budgets and logging, so models can come from any provider. See the [gateway lab](/lab/gateway).
2. **Retrieval service** behind an interface, with the vector store replaceable.
3. **Orchestration** in code or a framework you control, with tools described by open protocols.
4. **Evaluation harness** and golden set in your repository.
5. **Infrastructure as code** with modules per capability, not per vendor product.

Then mapping to a cloud is configuration and a few adapters, not a redesign.

## Worked example: the same assistant on two clouds

A hypothetical claims assistant: ingestion from a document store, hybrid retrieval, a model call with a guardrail check, human approval, audit log.

- **AWS:** documents in S3, extraction with Textract, embeddings and search in OpenSearch, model via Bedrock with Guardrails, approval via Step Functions, logs in CloudWatch and an immutable store.
- **Azure:** documents in Blob Storage, extraction with Document Intelligence, search in Azure AI Search, model via Azure OpenAI with Content Safety, approval via Logic Apps or Durable Functions, logs in Azure Monitor.

The orchestration code, prompts, evaluation set and gateway rules are the same. Only adapters and infrastructure modules differ, which is the point of designing by capability.

## Common mistakes

- Designing around a vendor feature that cannot move.
- Assuming the same model exists in every region.
- Forgetting quotas until load testing.
- Key-based access when managed identity is available.
- Using the cloud's native tool for evaluation and having no portable test set.

## Interview questions

**Design this on Azure instead of AWS. What changes?** Services and network and identity details; capabilities, evaluation and gateway stay. Then name two provider-specific checks: region availability and data retention.

**How do you avoid cloud lock-in without paying for portability everywhere?** Isolate the layers that are cheap to isolate (gateway, retrieval interface, evaluation, IaC modules), accept native services for commodity pieces such as queues and identity.

**What would you ask a cloud provider about their model service?** Retention, training use, regions, private access, quotas, provisioned throughput, service levels, incident history.

## Related in this app

- [Amazon Bedrock masterclass lab](/lab/bedrock) and [AWS services for GenAI (book chapter)](/book/23-aws-services-for-genai)
- [Build, buy or borrow](/problem/guides/build-vs-buy)
- [Prompt injection, data exfiltration and red teaming](/problem/guides/prompt-injection-and-red-teaming)
- [Q&A: senior and principal .NET and Azure](/kit/48-senior-dotnet-azure)
