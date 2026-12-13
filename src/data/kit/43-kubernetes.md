---
title: Q&A: Kubernetes
group: Core .NET, cloud and architecture (Q&A)
summary: About 87 questions with answers, kept in the order and wording of the original preparation notes.
---

New Version • Beginner → Advanced → Senior/Principal • Kubernetes + Docker + .NET + Azure **Interview strategy:**  For senior roles, explain Kubernetes as a distributed systems platform: scheduling, networking, scaling, security, observability, resilience, and production troubleshooting—not just kubectl commands.

### Kubernetes Fundamentals

**What is Kubernetes?**

Kubernetes is an open-source container orchestration platform that automates deployment, scaling, networking, service discovery, health management, and rollout of containerized workloads.

**Why do we need Kubernetes?**

Kubernetes manages the operational complexity of running containers at scale. It provides scheduling, self-healing, rolling deployments, service discovery, autoscaling, configuration management, and declarative desired state.

**What is a Kubernetes cluster?**

A cluster consists of a control plane and worker nodes. The control plane manages desired state and orchestration; worker nodes run workloads.

**What is a Node?**

A node is a machine, physical or virtual, that runs Kubernetes workloads. It typically contains a container runtime, kubelet, and networking components.

**What is a Pod?**

A Pod is Kubernetes' smallest deployable unit. It contains one or more tightly coupled containers that share a network namespace and can share volumes.

**Why not deploy containers directly instead of Pods?**

Kubernetes uses Pods as the unit of scheduling and lifecycle management. A Pod provides shared networking, storage, and a common execution context for one or more containers.

**What is declarative configuration?**

Instead of issuing every operational step, you describe the desired state, such as replicas and image version, and Kubernetes controllers continuously work to make actual state match it.

### Kubernetes Architecture

**What are the main control-plane components?**

The API server exposes the Kubernetes API; etcd stores cluster state; the scheduler selects nodes for Pods; and controller managers run reconciliation loops. Cloud environments may provide additional managed control-plane components.

**What is kube-apiserver?**

The API server is the central entry point for Kubernetes API operations. kubectl and controllers communicate with the API server.

**What is etcd?**

etcd is a strongly consistent distributed key-value store used by Kubernetes to persist cluster state and configuration.

**What is kube-scheduler?**

The scheduler watches for unscheduled Pods and selects suitable nodes based on resource requirements, constraints, affinity, taints, topology, and other policies.

**What are Kubernetes controllers?**

Controllers are reconciliation loops that observe actual state and make changes until it matches desired state. Deployments, ReplicaSets, Jobs, and Nodes are examples of resources managed through controllers.

**What is kubelet?**

kubelet runs on worker nodes and ensures containers described by assigned Pods are running and healthy according to Pod specifications.

**What is a container runtime?**

The container runtime is responsible for running containers. Modern Kubernetes commonly uses containerd or another CRI-compatible runtime.

### Workloads: Deployment, ReplicaSet, StatefulSet & Jobs

**What is a Deployment?**

A Deployment manages stateless application Pods and supports declarative updates, replica management, rolling updates, and rollbacks.

**What is a ReplicaSet?**

A ReplicaSet maintains a specified number of matching Pods. Deployments normally manage ReplicaSets rather than requiring developers to manage them directly.

**Deployment vs StatefulSet?**

Deployments are generally for stateless workloads where Pods are interchangeable. StatefulSets are designed for stateful workloads requiring stable identities, ordered operations, and often stable persistent storage.

**What is a DaemonSet?**

A DaemonSet ensures a Pod runs on each eligible node, commonly for node-level agents such as logging, monitoring, or security collectors.

**What is a Job?**

A Job runs Pods until a finite task successfully completes.

**What is a CronJob?**

A CronJob creates Jobs on a schedule, useful for periodic batch tasks such as reports or cleanup.

**What is a ReplicaSet vs ReplicationController?**

ReplicaSet is the newer workload controller with richer selector capabilities. Deployments use ReplicaSets; ReplicationController is an older mechanism.

### Services & Networking — Very Frequently Asked

**What is a Kubernetes Service?**

A Service provides a stable virtual endpoint and load-balancing mechanism for a set of Pods selected by labels.

**Why do we need Services when Pods have IP addresses?**

Pod IPs are ephemeral and can change when Pods are recreated. A Service provides a stable endpoint while routing traffic to currently matching Pods.

**ClusterIP vs NodePort vs LoadBalancer?**

ClusterIP is internal cluster access and the default. NodePort exposes a port on cluster nodes. LoadBalancer requests an external load-balancing integration from the environment.

**What is an Ingress?**

Ingress defines HTTP/HTTPS routing rules from outside the cluster to Services. An Ingress Controller implements those rules.

**Ingress vs API Gateway?**

Ingress primarily provides Kubernetes-aware HTTP routing into a cluster. An API Gateway can provide broader API management features such as authentication, quotas, transformations, developer portals, and policy management.

**How does service discovery work?**

Kubernetes provides DNS records for Services. Applications can typically connect using the Service DNS name instead of Pod IPs.

**What is kube-proxy?**

kube-proxy is a node-level component historically responsible for implementing Service networking rules. Modern Kubernetes networking can use different implementations and dataplanes, so the exact behavior depends on the cluster networking stack.

**What is a CNI?**

Container Network Interface is the standard mechanism used to configure networking for containers/Pods. Kubernetes clusters use a CNI plugin to provide Pod networking and often network policy.

### ConfigMap & Secrets

**What is a ConfigMap?**

A ConfigMap stores non-sensitive configuration separately from container images. Values can be exposed to Pods as environment variables, command arguments, or mounted files.

**What is a Secret?**

A Secret is intended for sensitive configuration such as credentials, tokens, and certificates. It improves handling compared with placing secrets directly in manifests, but access control and encryption-at-rest configuration still matter.

**ConfigMap vs Secret?**

ConfigMap is for non-sensitive configuration. Secret is intended for sensitive data and should be protected through RBAC, encryption at rest, and secure operational practices.

**Should secrets be committed to Git?**

No. Use a secret-management solution or encrypted secret workflow. Plaintext credentials in Git can leak through history, forks, logs, and CI systems.

**How do you manage secrets in Azure Kubernetes Service?**

Common approaches include Azure Key Vault integration, workload identity, Kubernetes Secrets with appropriate protection, and strict RBAC. Prefer cloud identity and managed secret retrieval where practical.

### Resource Management & Scaling

**What are CPU and memory requests?**

Requests specify resources a Pod needs for scheduling and are used by the scheduler when choosing a node.

**What are CPU and memory limits?**

Limits cap the resources a container can consume according to the runtime and Kubernetes behavior. Memory limit breaches can result in OOM termination; CPU limits can cause throttling.

**Requests vs limits?**

Requests influence scheduling and resource guarantees; limits define an upper bound. Setting realistic values is important for stable scheduling and performance.

**What is Horizontal Pod Autoscaler?**

HPA automatically adjusts the number of Pod replicas based on metrics such as CPU, memory, or custom/external metrics.

**What is Vertical Pod Autoscaler?**

VPA recommends or can adjust resource requests/limits based on observed usage, depending on configuration and workload compatibility.

**What is Cluster Autoscaler?**

Cluster Autoscaler adjusts the number of cluster nodes based on unschedulable Pods and underutilized nodes, subject to provider and configuration constraints.

**HPA vs Cluster Autoscaler?**

HPA changes application Pod replica count. Cluster Autoscaler changes the number of worker nodes. They are often used together.

### Probes & Self-Healing

**What is a liveness probe?**

A liveness probe determines whether a container should be considered unhealthy and potentially restarted.

**What is a readiness probe?**

A readiness probe determines whether a Pod should receive traffic. A Pod can be running but not ready to serve requests.

**What is a startup probe?**

A startup probe protects slow-starting applications by giving them time to initialize before liveness/readiness checks become active.

**Why are readiness probes important?**

They prevent traffic from reaching an application that has not completed initialization or temporarily cannot serve requests, reducing failed requests during startup and transitions.

**How does Kubernetes self-healing work?**

Controllers and kubelet continuously reconcile desired state and health. Failed containers can restart, failed Pods can be recreated, and controllers can restore the configured replica count.

### Rolling Updates & Deployment Strategies

**What is a rolling update?**

A rolling update gradually replaces old Pods with new ones while maintaining service availability according to configured availability and surge constraints.

**How do you roll back a deployment?**

Kubernetes Deployment history can be used to roll back to a previous revision, provided the required ReplicaSet/image and configuration remain available.

**What is blue-green deployment?**

Two environments are maintained: blue is current production and green is the new version. Traffic is switched after validation. It provides fast rollback but may require additional capacity.

**What is canary deployment?**

A small percentage of traffic or users are sent to a new version first. If metrics remain healthy, traffic is gradually increased.

**Rolling vs blue-green vs canary?**

Rolling is simple and resource-efficient. Blue-green provides a clean environment switch and fast rollback. Canary reduces release risk by limiting exposure but requires stronger traffic control and observability.

### Storage & Stateful Applications

**What is a PersistentVolume?**

A PersistentVolume (PV) represents storage available to the cluster, abstracted from a Pod's lifecycle.

**What is a PersistentVolumeClaim?**

A PVC is a request for storage by a workload. Kubernetes binds it to suitable storage according to available PVs and StorageClasses.

**What is a StorageClass?**

A StorageClass describes a class of dynamically provisioned storage, including the provisioner and storage parameters.

**Why shouldn't a database rely on container local storage?**

Container-local storage is tied to the Pod/container lifecycle and is not a reliable persistence mechanism. Stateful applications need durable storage or, often preferably, a managed database service.

**StatefulSet and persistent storage?**

StatefulSets can provide stable Pod identities and persistent volume claims, making them useful for stateful workloads that require stable identity and storage.

### Security & RBAC

**What is RBAC?**

Role-Based Access Control controls who can perform which Kubernetes API actions on which resources.

**Role vs ClusterRole?**

Role grants permissions within a namespace. ClusterRole can grant permissions across cluster-scoped resources or be bound within namespaces depending on the binding.

**RoleBinding vs ClusterRoleBinding?**

RoleBinding grants a Role or ClusterRole's permissions within a namespace. ClusterRoleBinding grants ClusterRole permissions cluster-wide.

**What is a ServiceAccount?**

A ServiceAccount provides an identity for workloads running in Pods so they can authenticate to the Kubernetes API or integrated systems.

**How do you secure a Kubernetes cluster?**

Use least-privilege RBAC, network policies, secure image supply chains, vulnerability scanning, non-root containers, Pod security controls, secret protection, encryption, audit logging, patching, and restricted administrative access.

**What is a NetworkPolicy?**

A NetworkPolicy controls allowed network traffic to/from selected Pods, subject to the capabilities of the cluster's CNI implementation.

### Kubernetes + Docker + .NET

**How does Kubernetes run a Dockerized .NET application?**

A .NET application is packaged as a container image and stored in a registry. Kubernetes pulls the image into a Pod managed by a Deployment or another workload controller, exposes it through a Service, and can scale it using HPA.

**What should a production .NET container include?**

Use a small runtime image, non-root execution where possible, externalized configuration, health endpoints, structured logging, graceful shutdown handling, and a predictable listening port.

**How do you configure ASP.NET Core in Kubernetes?**

Use environment variables, ConfigMaps, Secrets, mounted configuration, or external configuration/secret services. Keep environment-specific values outside the image.

**How do you gracefully shut down ASP.NET Core Pods?**

Handle SIGTERM/shutdown correctly, stop accepting new work, allow in-flight requests to finish within a termination grace period, and use readiness changes so traffic drains before termination.

**How do you troubleshoot a .NET Pod that is restarting?**

Check kubectl describe pod, container logs including previous logs, events, probe failures, exit codes, resource limits, environment/configuration, mounted secrets, and downstream dependency failures.

### Troubleshooting & kubectl

**What kubectl commands should you know?**

kubectl get, describe, logs, logs --previous, exec, apply, delete, rollout status, rollout history, rollout undo, scale, top, port-forward, get events, and explain are essential.

**How do you troubleshoot a Pending Pod?**

Use kubectl describe pod and inspect events. Common causes include insufficient CPU/memory, node selectors, affinity rules, taints/tolerations, unavailable PVCs, quotas, or scheduling constraints.

**How do you troubleshoot CrashLoopBackOff?**

Inspect current and previous container logs, describe the Pod, check exit codes and events, validate configuration/secrets, startup commands, permissions, probes, dependencies, and resource limits.

**How do you troubleshoot ImagePullBackOff?**

Check the image name/tag, registry access, imagePullSecrets, network connectivity, registry credentials, and whether the image exists for the node's architecture.

**How do you troubleshoot a Service that is not reachable?**

Verify Service selectors match Pod labels, confirm Endpoints/EndpointSlices exist, check Pod readiness, targetPort/containerPort, DNS, NetworkPolicies, and ingress/load-balancer configuration.

**What is kubectl describe useful for?**

It shows detailed resource configuration, status, conditions, and events, making it one of the first commands for troubleshooting.

### Production Architecture & Observability

**How do you monitor Kubernetes?**

Monitor cluster and workload metrics such as CPU, memory, restarts, scheduling failures, API latency, Pod readiness, node health, network, storage, and application-level metrics.

**What logs should you collect?**

Collect application stdout/stderr, Kubernetes events, ingress/gateway logs, node/container runtime logs as needed, and structured application telemetry into centralized storage.

**How does distributed tracing help?**

It follows requests across gateways, microservices, databases, and external dependencies, allowing teams to locate latency and failures across distributed call chains.

**How do you handle high availability?**

Run multiple replicas across failure domains, use appropriate Pod topology constraints/anti-affinity, reliable storage, load balancing, readiness checks, autoscaling, backups, and resilient dependencies.

**What is PodDisruptionBudget?**

A PodDisruptionBudget limits the amount of voluntary disruption allowed for a workload, helping preserve availability during operations such as node maintenance.

### Senior / Principal-Level Kubernetes Scenarios

**Design a highly available .NET Microservices platform on Kubernetes.**

Use separate Deployments for stateless services, Services for stable discovery, Ingress/API Gateway for controlled external access, HPA for workload scaling, Cluster Autoscaler for node scaling, managed databases where possible, external secret management, PodDisruptionBudgets, topology-aware placement, health probes, centralized logs/metrics/traces, and automated CI/CD.

**A production deployment causes 100% errors. What do you do?**

Stop or pause the rollout, inspect deployment status and application telemetry, compare the new revision with the previous one, roll back quickly if impact is confirmed, then investigate logs, probes, configuration, dependencies, and resource changes before redeploying.

**Pods are healthy but users see intermittent 503 errors. What do you investigate?**

Check readiness status, Service endpoints, ingress/load-balancer configuration, connection limits, traffic distribution, autoscaling transitions, NetworkPolicies, downstream failures, and whether Pods are being terminated before traffic drains.

**A Pod keeps getting OOMKilled. How do you fix it?**

Inspect memory usage and limits, determine whether the application has a leak or legitimate workload growth, check heap/GC behavior for .NET, review request/limit sizing, reduce excessive buffering/caching, and scale horizontally if appropriate. Do not simply raise the limit without finding the cause.

**A deployment works in staging but fails in production. How do you troubleshoot?**

Compare image digest, configuration, Secrets/ConfigMaps, service endpoints, resource limits, node architecture, identity/RBAC, network policies, external dependencies, and admission/security policies. Use declarative configuration and environment parity to reduce drift.

**How would you perform zero-downtime database and application deployment?**

Use backward-compatible schema changes first, deploy application code that works with both schemas, backfill safely, switch behavior, validate, and remove old schema elements later. Coordinate readiness, rolling deployment, connection draining, and rollback strategy.

**How do you secure a multi-tenant Kubernetes environment?**

Use namespace isolation, least-privilege RBAC, NetworkPolicies, resource quotas/limits, Pod security controls, separate identities, secret isolation, admission policies, image controls, audit logs, and stronger isolation mechanisms when tenant trust boundaries require them.

**When would you choose Kubernetes vs Azure App Service/Container Apps?**

Choose based on operational needs. Kubernetes is appropriate when you need sophisticated orchestration, workload control, networking, portability, or a platform team capable of operating it. Managed application/container platforms can be preferable when simplicity and reduced operational overhead matter more.

**How would you migrate a monolith to Kubernetes?**

Containerize first, externalize configuration and state, add health checks and observability, deploy the monolith to Kubernetes, then incrementally extract bounded capabilities into services if there is a business/technical reason. Kubernetes alone does not require a microservices architecture.

### Kubernetes Rapid Revision Checklist

**Architecture:**  Cluster • Control Plane • API Server • etcd • Scheduler • Controllers • kubelet • Container Runtime **Workloads:**  Pod • Deployment • ReplicaSet • StatefulSet • DaemonSet • Job • CronJob **Networking:**  Service • ClusterIP • NodePort • LoadBalancer • Ingress • DNS • CNI • NetworkPolicy **Configuration:**  ConfigMap • Secret • ServiceAccount **Scaling:**  Requests/limits • HPA • VPA • Cluster Autoscaler **Availability:**  Liveness • Readiness • Startup probes • PDB • topology/anti-affinity • rolling deployments **Security:**  RBAC • Roles • Bindings • least privilege • image security • secrets • Pod security **Production:**  Logs • Metrics • Traces • Events • Troubleshooting • Rollback • CI/CD **.NET:**  ASP.NET Core containers • graceful shutdown • health endpoints • configuration • resource tuning
