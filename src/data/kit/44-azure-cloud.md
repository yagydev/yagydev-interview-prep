---
title: Q&A: Azure cloud
group: Core .NET, cloud and architecture (Q&A)
summary: About 93 questions with answers, kept in the order and wording of the original preparation notes.
---

New Version • Beginner → Advanced → Senior/Principal • Azure + .NET + Microservices + Architecture **Interview strategy:**  For senior roles, answer Azure questions through architecture and trade-offs: security, reliability, scalability, cost, observability, and operational ownership.

### Azure Cloud Fundamentals

**What is Microsoft Azure?**

Azure is Microsoft's cloud platform providing compute, storage, networking, databases, identity, integration, analytics, AI, security, monitoring, and managed application services.

**What are the main cloud service models?**

IaaS provides virtualized infrastructure, PaaS provides managed application platforms, and SaaS provides complete applications. Azure offers services across all three models.

**What is the difference between Azure Region and Availability Zone?**

A Region is a geographic area containing Azure datacenters. Availability Zones are physically separate locations within supported regions, designed to provide resilience against datacenter-level failures.

**What is an Azure Resource?**

A resource is a manageable Azure entity such as an App Service, VM, Storage Account, SQL Database, Key Vault, or virtual network.

**What is a Resource Group?**

A Resource Group is a logical container for Azure resources that share a lifecycle, access policies, and management context. Deleting the resource group can delete its resources.

**What is an Azure Subscription?**

A subscription is a billing and management boundary containing resources and access controls. Organizations often use multiple subscriptions for environments, teams, business units, or isolation.

**What is Azure Resource Manager?**

Azure Resource Manager (ARM) is the management layer through which Azure resources are deployed, organized, secured, and managed. ARM templates and Bicep use declarative infrastructure definitions.

### Azure Compute

**Azure VM vs App Service?**

VM gives high infrastructure control but requires OS and platform management. App Service is a managed PaaS offering for web apps and APIs, reducing operational overhead.

**What is Azure App Service?**

App Service is a managed platform for hosting web applications, REST APIs, and backend applications with features such as deployment slots, scaling, TLS, diagnostics, and integration.

**What are App Service deployment slots?**

Slots provide separate instances such as staging and production. Code/configuration can be validated in staging and swapped into production, supporting safer deployments and rollback strategies.

**What is Azure Functions?**

Azure Functions is a serverless compute platform for event-driven workloads. Functions can be triggered by HTTP, timers, queues, Service Bus, Event Grid, and other events.

**App Service vs Azure Functions?**

App Service is suited to continuously hosted web applications/APIs. Functions are optimized for event-driven or serverless workloads and can scale based on triggers and plan configuration.

**What is Azure Container Apps?**

Azure Container Apps is a managed platform for containerized applications with features such as ingress, revisions, autoscaling, and integration with managed Azure services, without requiring direct Kubernetes cluster management.

**AKS vs Container Apps?**

AKS provides Kubernetes control and flexibility for complex container orchestration. Container Apps offers a more managed developer experience and lower operational burden for many container workloads.

### Azure Storage

**What is Azure Storage?**

Azure Storage is a set of durable cloud storage services including Blob Storage, Files, Queues, and Tables.

**What is Blob Storage?**

Blob Storage provides massively scalable object storage for files, documents, images, videos, backups, logs, and other unstructured data.

**Blob Storage tiers?**

Common access tiers include Hot, Cool, and Archive. They trade access cost against storage cost and retrieval characteristics.

**What is Azure Files?**

Azure Files provides managed SMB/NFS file shares that can be mounted by supported applications and infrastructure.

**Azure Queue Storage vs Service Bus?**

Queue Storage is a simpler storage-backed queue. Service Bus provides richer enterprise messaging capabilities such as topics/subscriptions, sessions, dead-lettering, transactions, and advanced delivery semantics.

**What is a Storage Account?**

A Storage Account provides a namespace and configuration boundary for Azure Storage services. It controls settings such as redundancy, security, networking, and access.

**What are Azure storage redundancy options?**

Options include locally redundant, zone-redundant, geo-redundant, and read-access geo-redundant configurations depending on the storage service and region.

### Azure Networking — Frequently Asked

**What is an Azure Virtual Network?**

A Virtual Network (VNet) provides private network isolation for Azure resources, including address spaces, subnets, routing, and integration with other networks.

**What is a subnet?**

A subnet divides a VNet address space into smaller network segments. Resources and network controls can be associated with subnets.

**What is NSG?**

A Network Security Group controls inbound and outbound network traffic using security rules based on factors such as source, destination, port, and protocol.

**NSG vs Azure Firewall?**

NSG provides distributed network access rules at subnet/NIC scope. Azure Firewall is a centralized managed network security service with broader traffic inspection and policy capabilities.

**What is Azure Load Balancer?**

Azure Load Balancer provides Layer 4 load balancing for TCP/UDP traffic and can distribute traffic across healthy backend instances.

**What is Azure Application Gateway?**

Application Gateway is a Layer 7 web traffic load balancer that supports HTTP/HTTPS routing, TLS termination, and Web Application Firewall capabilities.

**Application Gateway vs Load Balancer?**

Load Balancer operates at Layer 4 for TCP/UDP. Application Gateway operates at Layer 7 and understands HTTP/HTTPS requests and routing.

**What is Azure Front Door?**

Azure Front Door is a global application delivery service providing HTTP/HTTPS routing, acceleration, health-based routing, caching capabilities, and edge security features.

**What is Private Endpoint?**

A Private Endpoint maps a supported Azure service to a private IP address in your VNet using Azure Private Link, reducing exposure to the public internet.

**Service Endpoint vs Private Endpoint?**

Service endpoints extend VNet identity to supported Azure services while the service can remain on a public endpoint. Private endpoints provide a private IP in the VNet and are generally stronger for private connectivity designs.

### Azure Identity & Security

**What is Microsoft Entra ID?**

Microsoft Entra ID is Microsoft's cloud identity and access management service. It provides authentication, application identities, conditional access, and authorization integrations.

**What is Managed Identity?**

Managed Identity provides an Azure resource with an identity that can authenticate to supported services without storing client secrets in application configuration.

**System-assigned vs user-assigned Managed Identity?**

A system-assigned identity is tied to the lifecycle of one Azure resource. A user-assigned identity is a separate reusable resource that can be assigned to multiple resources.

**What is Azure Key Vault?**

Key Vault securely stores secrets, keys, and certificates and integrates with identity-based access control and application services.

**Why use Managed Identity with Key Vault?**

It removes the need to store credentials for Key Vault access in application code or configuration and supports least-privilege identity-based access.

**What is RBAC?**

Azure Role-Based Access Control grants users, groups, service principals, and managed identities permissions at scopes such as management group, subscription, resource group, or resource.

**RBAC vs Key Vault access policies?**

Azure RBAC is the modern authorization model for many Azure resources, including Key Vault. Key Vault also has legacy access-policy functionality depending on configuration. Prefer a consistent least-privilege model supported by the service.

**What is Zero Trust?**

Zero Trust assumes no implicit trust based solely on network location. Verify identity and context, apply least privilege, segment access, and continuously monitor activity.

### Azure Databases

**Azure SQL Database vs SQL Managed Instance?**

Azure SQL Database is a fully managed database service with strong isolation and platform management. Managed Instance provides broader SQL Server compatibility and instance-level capabilities while remaining managed.

**Azure SQL vs SQL Server on Azure VM?**

Azure SQL provides more managed operations. SQL Server on VM offers greater OS and instance control but requires more administration.

**What is Azure Cosmos DB?**

Cosmos DB is a globally distributed NoSQL database service designed for low-latency access, horizontal scale, and multiple data models/APIs.

**When would you choose Cosmos DB?**

Use it for globally distributed, high-scale workloads where flexible schema and predictable low-latency access are important. It is not a universal replacement for relational databases.

**What is partitioning in Cosmos DB?**

Partitioning distributes data and workload across logical/physical partitions using a partition key. A good key distributes traffic and data evenly while supporting common access patterns.

**What is a read replica?**

A read replica is a replicated database copy used primarily for read workloads, helping scale read traffic and potentially improve geographic access depending on the service.

### Azure Messaging & Integration

**What is Azure Service Bus?**

Service Bus is a managed enterprise message broker supporting queues and publish-subscribe topics, with capabilities such as retries, dead-lettering, sessions, and duplicate detection.

**Queue vs Topic in Service Bus?**

A queue typically delivers a message to one competing consumer. A topic can distribute messages to multiple subscriptions, allowing independent consumers to receive the event.

**What is dead-lettering?**

Dead-lettering moves messages that cannot be processed successfully into a separate subqueue for investigation or controlled reprocessing.

**What is Azure Event Grid?**

Event Grid is an event routing service designed to distribute notifications about state changes and events from Azure services and applications.

**Service Bus vs Event Grid?**

Service Bus is a durable enterprise messaging broker for commands/workflows and reliable consumption. Event Grid is optimized for event notification and routing with push-based event delivery.

**What is Azure Event Hubs?**

Event Hubs is a high-throughput event ingestion service designed for telemetry, logs, streaming pipelines, and large-scale event streams.

**Event Hubs vs Service Bus?**

Event Hubs is optimized for high-throughput streaming/event ingestion. Service Bus is optimized for enterprise messaging and workflow semantics such as queues, topics, sessions, and dead-lettering.

### Azure Monitoring & Observability

**What is Azure Monitor?**

Azure Monitor collects and analyzes metrics, logs, activity information, and telemetry across Azure resources and applications.

**What is Application Insights?**

Application Insights provides application-level telemetry such as requests, dependencies, exceptions, traces, performance, and distributed tracing.

**What is Log Analytics?**

Log Analytics provides a workspace for collecting and querying logs using Kusto Query Language (KQL).

**What is KQL?**

Kusto Query Language is used to query and analyze telemetry and log data in services such as Azure Monitor Logs and Application Insights.

**How do you troubleshoot a slow Azure API?**

Check request latency, dependency durations, exceptions, CPU/memory, database performance, network behavior, scaling state, and recent deployments. Use Application Insights traces and dependency telemetry to identify the slowest component.

**What is distributed tracing?**

Distributed tracing follows a request across multiple services and dependencies using trace context, making it possible to identify cross-service latency and failures.

### Azure DevOps, CI/CD & Infrastructure as Code

**What is CI/CD?**

Continuous Integration automatically builds and tests changes. Continuous Delivery/Deployment automates release of validated artifacts into environments, with appropriate approvals and rollback controls.

**What is Infrastructure as Code?**

IaC defines infrastructure declaratively in version-controlled code. It makes deployments repeatable, reviewable, and less dependent on manual configuration.

**ARM templates vs Bicep?**

ARM templates are JSON-based Azure Resource Manager definitions. Bicep is a higher-level declarative language that compiles to ARM and is generally easier to read and maintain.

**How would you implement CI/CD for a .NET API on Azure?**

Restore/build/test, run security and quality checks, publish an immutable artifact/container, deploy through staged environments, use configuration and secrets externally, perform health validation, and use slots/canary/rolling strategies with rollback.

**What is blue-green deployment in Azure?**

Run two application environments or slots and switch traffic after validating the new version. The exact implementation depends on the hosting service.

**How do deployment slots help App Service?**

They allow staging versions separately from production and enable controlled swaps, reducing deployment risk and supporting fast rollback.

### High Availability, DR & Scalability

**What is High Availability?**

High availability aims to keep services operational despite component failures. Use redundant instances, zones, health checks, load balancing, resilient dependencies, and automated recovery.

**What is disaster recovery?**

Disaster recovery restores service after a major failure such as regional outage or data corruption. It requires backups/replication, recovery procedures, RPO/RTO targets, and regular testing.

**What are RPO and RTO?**

RPO (Recovery Point Objective) defines acceptable data loss measured in time. RTO (Recovery Time Objective) defines acceptable time to restore service.

**How do you scale an Azure application?**

Use horizontal scaling, autoscale, caching, efficient database access, asynchronous processing, load balancing, and service-specific scaling options. Scale the actual bottleneck rather than adding instances blindly.

**Vertical vs horizontal scaling?**

Vertical scaling increases resources of an instance. Horizontal scaling adds instances. Cloud-native stateless applications commonly favor horizontal scaling.

**How do you design for regional failure?**

Use multi-zone and, where required, multi-region architecture; replicate data appropriately; use global routing; automate deployment; define RPO/RTO; and test failover.

### Azure Architecture & Design Patterns

**What is the Well-Architected Framework?**

It provides guidance around pillars such as reliability, security, cost optimization, operational excellence, and performance efficiency.

**What is the principle of least privilege?**

Grant only the permissions required for a user, service, or workload and at the narrowest practical scope.

**What is a stateless application?**

A stateless application does not rely on local instance memory for durable user/session state, allowing requests to be served by any healthy instance.

**When should you use caching?**

Cache frequently read, relatively stable, or expensive-to-compute data when staleness is acceptable. Define expiration and invalidation strategies and avoid caching sensitive data incorrectly.

**What is a CDN?**

A Content Delivery Network caches and serves content from edge locations closer to users, reducing latency and origin load.

**What is rate limiting?**

Rate limiting controls how many requests a client can make in a period, protecting services from abuse, overload, and noisy neighbors.

### Azure + .NET / Microservices

**How would you deploy .NET Microservices on Azure?**

Depending on requirements, use AKS, Azure Container Apps, or App Service. Use API Management/Front Door where appropriate, managed identities, Key Vault, Service Bus, managed databases, autoscaling, health checks, centralized telemetry, and CI/CD.

**How should .NET services access Azure resources?**

Prefer Managed Identity and Azure SDK credential chains over hard-coded connection strings or client secrets whenever supported.

**How would you implement resilience for a .NET service calling Azure dependencies?**

Use explicit timeouts, bounded retries with exponential backoff/jitter for transient failures, circuit breakers where appropriate, cancellation, idempotency for retryable writes, and telemetry.

**How would you secure an ASP.NET Core API on Azure?**

Use Entra ID/JWT or an appropriate identity provider, policy-based authorization, HTTPS, Managed Identity, Key Vault, private networking where required, input validation, rate controls, logging, and least-privilege access.

**How would you process an order asynchronously?**

Persist the order transaction locally, publish a reliable event using an Outbox pattern, process downstream operations through Service Bus, make consumers idempotent, and track workflow state and failures.

### Cost Optimization

**How do you reduce Azure cost?**

Right-size compute, use autoscaling, select appropriate service tiers, shut down non-production resources when possible, optimize storage tiers and retention, reduce unnecessary data transfer, use reservations/savings plans where suitable, and continuously monitor cost.

**How do you identify expensive resources?**

Use Cost Management, resource-level tags, budgets, usage metrics, and service-specific cost analysis. Correlate cost with business usage and architecture.

**Why is autoscaling important for cost?**

It can reduce capacity during low demand while adding resources during peaks, provided the application supports scaling and the scaling rules are tuned.

### Senior / Principal Azure Scenarios

**Design a highly available .NET application on Azure.**

A typical design could use Front Door for global entry, Application Gateway/WAF where needed, multiple App Service/Container Apps/AKS instances across zones, managed identity, Key Vault, Azure SQL with appropriate HA/DR, Redis for suitable caching, Service Bus for asynchronous workflows, Application Insights/Azure Monitor, and IaC-driven CI/CD.

**An Azure API is slow in production. How do you troubleshoot it?**

Start with Application Insights request/dependency telemetry and Azure Monitor metrics. Determine whether latency comes from application CPU/memory, database, downstream service, networking, cold starts, throttling, or insufficient scale. Compare with a healthy baseline and recent changes.

**An Azure service is unavailable. How would you design resilience?**

Identify whether the dependency supports zones/regions and redundancy, use timeouts/circuit breakers/retries for transient errors, queue work where possible, implement fallback/degraded modes, and define RPO/RTO and failover procedures.

**Your application needs secrets across Dev/Test/Prod. What is your design?**

Keep secrets out of source control and container images. Use Key Vault per environment or appropriate isolation, Managed Identity for access, RBAC/least privilege, externalized configuration, and secret rotation.

**How would you migrate an on-prem .NET application to Azure?**

Assess dependencies and constraints first. Choose rehost, replatform, refactor, or replace per workload. Establish landing-zone networking/identity/security, migrate data safely, containerize or move to App Service where appropriate, implement CI/CD/observability, and perform staged cutover.

**How would you design an Azure e-commerce platform?**

Separate business capabilities into services where justified; use Front Door/API Management, scalable compute, Azure SQL/Cosmos based on data needs, Redis for suitable cache, Service Bus for asynchronous workflows, Key Vault/Managed Identity, observability, autoscaling, and a tested DR strategy.

**How would you secure a production Azure environment?**

Use management-group/subscription boundaries, RBAC and least privilege, Entra ID, Managed Identity, Key Vault, private networking, NSGs/firewalls, Defender/security tooling as appropriate, logging/auditing, policy enforcement, vulnerability management, and regular access reviews.

**How would you achieve zero-downtime deployment?**

Use immutable artifacts, health checks, backward-compatible database changes, deployment slots/rolling/canary/blue-green strategies, telemetry-based validation, and automated rollback.

### Azure Interview Rapid Revision

**What are the most important Azure topics to know?**

Identity: Entra ID, RBAC, Managed Identity, Key Vault. Compute: App Service, Functions, Containers, AKS. Storage: Blob, Files, Storage Accounts. Networking: VNet, Subnets, NSG, Private Endpoint, Load Balancer, Application Gateway, Front Door. Data: Azure SQL, Cosmos DB. Messaging: Service Bus, Event Grid, Event Hubs. Operations: Monitor, Application Insights, Log Analytics/KQL. Delivery: CI/CD, ARM/Bicep, deployment slots. Architecture: HA, DR, RPO/RTO, scaling, security, cost.

### Azure Rapid Revision Checklist

**Identity & Security:**  Entra ID • RBAC • Managed Identity • Key Vault • Zero Trust **Compute:**  VM • App Service • Functions • Container Apps • AKS **Networking:**  VNet • Subnet • NSG • Private Endpoint • Load Balancer • Application Gateway • Front Door **Data:**  Azure SQL • Managed Instance • Cosmos DB • Storage • Redis **Messaging:**  Service Bus • Event Grid • Event Hubs **Observability:**  Azure Monitor • Application Insights • Log Analytics • KQL • Distributed Tracing **Delivery:**  CI/CD • ARM • Bicep • Deployment Slots • Blue-Green/Canary **Architecture:**  HA • DR • RPO/RTO • Autoscaling • Caching • Rate Limiting • Cost Optimization
