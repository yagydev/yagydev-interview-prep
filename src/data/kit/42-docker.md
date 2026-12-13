---
title: Q&A: Docker
group: Core .NET, cloud and architecture (Q&A)
summary: About 70 questions with answers, kept in the order and wording of the original preparation notes.
---

New Version • Beginner → Advanced → Senior/Principal • Docker + .NET + Kubernetes + CI/CD **Interview strategy:**  For senior roles, explain not only Docker commands but also image design, security, networking, persistence, observability, CI/CD, Kubernetes, and production troubleshooting.

### Docker Fundamentals

**What is Docker?**

Docker is a platform for packaging applications and their dependencies into portable containers. Containers share the host OS kernel but isolate application processes, filesystem, networking, and resources.

**Why use Docker?**

Docker provides consistent environments across development, testing, and production; fast startup; portability; isolation; reproducible builds; and simpler deployment and scaling.

**What is a container?**

A container is an isolated runtime instance created from an image. It contains the application and required user-space dependencies while sharing the host kernel.

**What is a Docker image?**

An image is an immutable, layered package containing the filesystem and metadata needed to create containers.

**Image vs Container?**

An image is the packaged template; a container is a running or stopped instance created from that image.

**VM vs Container?**

A VM virtualizes hardware and normally includes a complete guest OS. Containers share the host kernel and isolate processes, so they are generally lighter and start faster.

**What is Docker Engine?**

Docker Engine is the core technology that builds and runs containers, manages images, networks, volumes, and related container lifecycle operations.

**What is Docker Hub?**

Docker Hub is a registry used to store and distribute container images. Organizations can also use private registries such as Azure Container Registry.

### Dockerfile — Frequently Asked

**What is a Dockerfile?**

A Dockerfile is a text file containing instructions used to build a Docker image.

**Explain common Dockerfile instructions.**

FROM selects a base image. WORKDIR sets the working directory. COPY copies files. RUN executes build-time commands. ENV defines environment variables. EXPOSE documents a container port. ENTRYPOINT defines the main executable. CMD supplies default arguments/command behavior.

**COPY vs ADD?**

COPY is straightforward and preferred for copying local files. ADD has additional behaviors such as archive extraction and URL handling. Prefer COPY unless ADD's extra behavior is specifically required.

**CMD vs ENTRYPOINT?**

ENTRYPOINT defines the main executable and is harder to replace. CMD provides default command or arguments. They can be combined so ENTRYPOINT defines the executable and CMD supplies defaults.

**What is a multi-stage build?**

A multi-stage Dockerfile uses separate build and runtime stages. Build tools and SDKs remain in the build stage, while the final image contains only the published application and runtime dependencies.

**Why use multi-stage builds for .NET?**

It keeps the final image smaller and reduces the attack surface by excluding the .NET SDK and build artifacts from the runtime image.

**What is .dockerignore?**

It excludes files and directories from the Docker build context, reducing build time, context size, and accidental inclusion of files such as secrets, bin, obj, and local tooling artifacts.

**How do you optimize a Dockerfile?**

Use small trusted base images, multi-stage builds, .dockerignore, efficient layer ordering, dependency caching, non-root execution, minimal packages, and pinned or controlled image versions.

### Docker Images & Layers

**What are Docker image layers?**

Docker images are composed of immutable filesystem layers. Each applicable Dockerfile instruction can create a layer, and unchanged layers can be reused from cache.

**What is Docker build cache?**

Docker can reuse previously built layers when the instruction and relevant inputs have not changed. Proper ordering can make builds much faster.

**How do you reduce image size?**

Use runtime-only images, multi-stage builds, minimal dependencies, .dockerignore, clean package caches where appropriate, and avoid copying unnecessary files.

**Why should images be immutable?**

Treating images as immutable artifacts improves reproducibility, deployment consistency, rollback, and supply-chain traceability.

**Why pin base images?**

Pinning to controlled versions or digests reduces unexpected changes between builds. Balance this with a process for regularly updating patched base images.

### Docker Networking

**How do containers communicate?**

Containers can communicate over Docker networks. Containers on the same user-defined network can typically reach one another using container/service names through built-in DNS.

**What is a Docker network?**

A Docker network provides connectivity and isolation between containers and, depending on the driver and configuration, between containers and external networks.

**What is port mapping?**

Port mapping publishes a container port on the host, for example mapping host port 8080 to container port 80. Containers do not need host port mappings to communicate with each other on the same Docker network.

**EXPOSE vs port publishing?**

EXPOSE documents the port an application listens on inside the image; it does not publish the port. Publishing with -p or equivalent maps a host port to the container port.

**How does DNS work between containers?**

On user-defined Docker networks, Docker provides service/container-name-based DNS so applications can connect using names instead of hard-coded IP addresses.

### Docker Storage & Volumes

**Why use Docker volumes?**

Volumes persist data outside a container's writable layer and can survive container replacement. They are commonly used for databases and other stateful data.

**Volume vs bind mount?**

A volume is managed by Docker and is generally preferred for persistent application data. A bind mount maps a host filesystem path and is useful for development or when the host path itself must be controlled.

**Why should databases not rely only on the container filesystem?**

Containers are disposable. Database data should live in persistent storage such as volumes or managed database services so recreating the container does not lose data.

### Docker Compose

**What is Docker Compose?**

Docker Compose defines and runs multi-container applications using a declarative YAML configuration.

**Why use Docker Compose?**

It simplifies local development and testing of applications containing multiple services such as API, database, Redis, and message broker.

**What is docker-compose.yml used for?**

It describes services, images/build contexts, ports, networks, volumes, environment variables, dependencies, health checks, and other runtime configuration.

**depends_on vs readiness?**

depends_on controls startup ordering behavior but does not by itself guarantee that a dependency is ready to serve requests. Health checks and application-level retry/readiness handling are needed for robust startup.

**How do services communicate in Compose?**

Services on the same Compose network can usually connect using the service name as the hostname, for example an API connecting to a database using the database service name.

### Docker Security

**How do you secure Docker containers?**

Use minimal trusted images, run as a non-root user, scan images, avoid secrets in images, use least-privilege capabilities, restrict networking, keep images patched, use read-only filesystems where practical, and apply resource limits.

**Why should containers not run as root?**

A process compromise with root privileges inside a container can increase the impact of vulnerabilities. A non-root user provides an important defense-in-depth boundary.

**How should secrets be handled?**

Do not hard-code secrets in Dockerfiles or source code. Use secret-management facilities such as cloud secret stores, orchestration secrets, or CI/CD secret mechanisms.

**What is image scanning?**

Image scanning checks packages and dependencies for known vulnerabilities and policy violations. Scanning should be part of CI/CD and images should be regularly rescanned.

**What is the Docker socket security risk?**

Giving an untrusted container access to the Docker daemon socket can effectively provide powerful control over the host's containers and resources. Treat Docker socket access as highly privileged.

### Docker + .NET / ASP.NET Core

**How do you containerize an ASP.NET Core application?**

Use an SDK image to restore/build/publish the application, then copy the published output into a smaller ASP.NET Core runtime image using a multi-stage Dockerfile. Configure the app through environment variables and expose the listening port.

**SDK image vs ASP.NET runtime image?**

The SDK image contains compilers and build tooling. The ASP.NET runtime image contains what is needed to run an ASP.NET Core application and is normally more appropriate for the final production stage.

**How should configuration work in a containerized .NET app?**

Keep configuration outside the image and supply it through environment variables, mounted configuration, or a managed configuration/secret service. This allows the same image to move across environments.

**How do you pass environment variables to ASP.NET Core?**

Set environment variables through Docker, Compose, Kubernetes, or the hosting platform. ASP.NET Core's configuration system reads environment variables as a standard configuration source.

**How do you expose an ASP.NET Core container?**

Configure ASP.NET Core/Kestrel to listen on the intended container port and publish/map that port at the host or orchestration layer as required.

**How do you implement health checks?**

Use ASP.NET Core health-check endpoints for liveness/readiness and configure the container/orchestrator to use them to determine whether the application should receive traffic or be restarted.

**How do you troubleshoot a containerized .NET API?**

Check container logs, health status, environment variables, port bindings, DNS/network connectivity, resource limits, startup failures, application telemetry, and dependency connectivity. Reproduce with the same image and configuration.

### Docker Commands — Must Know

**What commands should a Docker interview candidate know?**

docker build, docker run, docker ps, docker ps -a, docker stop, docker start, docker restart, docker rm, docker rmi, docker pull, docker push, docker logs, docker exec, docker inspect, docker images, docker network, docker volume, docker compose up, and docker compose down.

**How do you enter a running container?**

Use docker exec with an interactive shell, such as docker exec -it /bin/sh when that shell exists.

**How do you view logs?**

Use docker logs . In production, also integrate application logs with centralized logging/observability rather than relying only on local container logs.

**How do you inspect a container?**

docker inspect shows configuration and runtime metadata such as mounts, networks, environment, ports, and state.

**How do you clean unused Docker resources?**

Use targeted prune commands such as docker image/container/volume/network prune after understanding what will be removed. Avoid broad cleanup on hosts without checking impact.

### Docker & Kubernetes

**Docker vs Kubernetes?**

Docker is primarily a container build/runtime ecosystem. Kubernetes is a container orchestration platform that manages scheduling, scaling, service discovery, rollout, health, and recovery across a cluster.

**What is a Kubernetes Pod?**

A Pod is Kubernetes' smallest deployable unit and can contain one or more tightly coupled containers sharing networking and storage contexts.

**What is a Kubernetes Deployment?**

A Deployment manages a desired number of Pod replicas and supports rolling updates and rollbacks for stateless workloads.

**What is a Kubernetes Service?**

A Service provides a stable network endpoint and load-balancing mechanism for a set of Pods selected by labels.

**Docker Compose vs Kubernetes?**

Compose is excellent for local multi-container development and simpler environments. Kubernetes is designed for cluster orchestration, scaling, self-healing, rolling deployments, and production distributed workloads.

### Docker CI/CD & Production

**How should Docker fit into CI/CD?**

Build a versioned image, run unit/integration/security tests, scan the image, push it to a trusted registry, then deploy the immutable image through environments with controlled configuration and rollback.

**Why tag images with immutable versions?**

Versioned tags or digests allow a deployment to identify exactly which artifact is running and make rollback predictable. Avoid relying only on a mutable 'latest' tag.

**What is a container registry?**

A registry stores and distributes container images. Examples include Azure Container Registry, Amazon ECR, Google Artifact Registry, and private registries.

**How do you achieve zero/minimal downtime deployments?**

Use multiple replicas, health/readiness checks, rolling or blue-green/canary deployment strategies, connection draining where appropriate, backward-compatible schema changes, and automated rollback.

**How do you monitor containers?**

Monitor CPU, memory, restarts, filesystem usage, network, request latency, errors, application logs, dependency metrics, and health/readiness status. Use centralized telemetry and distributed tracing for service-to-service systems.

### Senior / Principal-Level Docker Scenarios

**A Docker image is 1.5 GB. How would you reduce it?**

Inspect image layers and dependencies, use a multi-stage build, switch to an appropriate minimal runtime image, exclude files with .dockerignore, remove build tools and unnecessary packages from the final stage, and verify the resulting image still has required runtime libraries.

**The container works locally but fails in production. How do you troubleshoot?**

Compare the exact image digest, environment variables, mounted files, network/DNS, CPU/memory limits, architecture, ports, permissions, secrets, dependency endpoints, and runtime configuration. Use logs, health checks, and telemetry rather than assuming the application code is the problem.

**Container starts and immediately exits. What do you check?**

Inspect docker logs and container state, verify ENTRYPOINT/CMD, application startup exceptions, missing configuration/secrets, file permissions, listening ports, and whether the main process is terminating normally.

**Application cannot connect to another container. What do you check?**

Verify both containers are on the same user-defined network, use the service/container DNS name rather than localhost, confirm the target service is listening on the container port, check firewall/network policy, and inspect logs and health status.

**How would you design Docker for a .NET Microservices platform?**

Build small immutable .NET runtime images using multi-stage builds, externalize configuration/secrets, run as non-root, expose health/readiness endpoints, scan images, push to a private registry, deploy through orchestration, and implement centralized logs, metrics, and distributed tracing.

**How do you handle a vulnerable base image in production?**

Identify affected images and severity, assess exploitability, rebuild against a patched trusted base image, run regression/security tests, deploy progressively, and track image provenance. Do not simply suppress the scanner finding without risk assessment.

**How would you make Docker builds faster?**

Optimize layer ordering so stable dependency steps are cached, use BuildKit/cache mounts where appropriate, keep the build context small, avoid unnecessary COPY operations, and use multi-stage builds.

**How do you handle secrets in Docker CI/CD?**

Store secrets in the CI/CD or cloud secret manager, inject them only where needed at runtime/build time, avoid committing them or baking them into image layers, rotate them, and audit access.

### Docker Interview Rapid Revision

**What are the 10 topics you must know?**

Docker architecture • Image vs container • Dockerfile • CMD vs ENTRYPOINT • COPY vs ADD • Multi-stage builds

- Layers/cache • Networking/ports • Volumes • Compose • Security • Docker + .NET • Kubernetes basics • CI/CD and production troubleshooting.

### Docker Quick Revision Checklist

**Core:**  Image • Container • Engine • Registry • VM vs Container **Dockerfile:**  FROM • RUN • COPY • WORKDIR • ENV • EXPOSE • CMD • ENTRYPOINT • Multi-stage • .dockerignore **Runtime:**  Ports • Networks • DNS • Volumes • Environment variables • Health checks **Security:**  Non-root • Minimal images • Secret management • Image scanning • Least privilege **.NET:**  SDK vs runtime image • ASP.NET Core configuration • Kestrel • Health checks • Container troubleshooting **Production:**  CI/CD • Immutable images • Registry • Rolling/blue-green/canary deployment • Monitoring **Kubernetes:**  Pod • Deployment • Service • Readiness/Liveness • Scaling
