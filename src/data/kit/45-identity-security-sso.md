---
title: Q&A: Identity, security and SSO (Azure AD B2C)
group: Core .NET, cloud and architecture (Q&A)
summary: About 114 questions with answers, kept in the order and wording of the original preparation notes.
---

.NET Core Security • Azure AD B2C / Microsoft Entra • OAuth 2.0 • OIDC • SSO • API & Cloud Security

### Senior / Principal Interview Preparation — 12+ Years

### Identity & Security Fundamentals

**Q. What is authentication vs authorization?**

Authentication answers “Who are you?”; authorization answers “What are you allowed to do?”. A secure system performs both, but they solve different problems.

**Q. What is IAM?**

Identity and Access Management covers identities, authentication, authorization, lifecycle management, roles, policies, access reviews and auditing.

**Q. What is the principle of least privilege?**

Give a user, service or workload only the permissions required for its current task, for the minimum necessary time.

**Q. What is Zero Trust?**

A security model based on never implicitly trusting a request. Continuously evaluate identity, device, network, workload, resource and context.

**Q. What is RBAC?**

Role-Based Access Control assigns permissions to roles and users/groups receive those roles. It simplifies authorization compared with managing individual permissions.

**Q. RBAC vs claims-based authorization?**

RBAC is role-centric. Claims-based authorization evaluates attributes/claims such as department, tenant, scope, age or assurance level. Claims policies are often more flexible for APIs.

**Q. What is ABAC?**

Attribute-Based Access Control makes authorization decisions from attributes of the subject, resource, action and environment.

**Q. What is MFA?**

Multi-Factor Authentication requires multiple independent factors, such as knowledge, possession or inherence. It significantly reduces risk from stolen passwords.

**Q. What is phishing-resistant authentication?**

Authentication designed to resist credential phishing, especially FIDO2/passkeys and hardware-backed authenticators, rather than relying only on OTP codes.

**Q. What is identity federation?**

Federation lets one identity provider authenticate users for another application/service using a trust relationship, commonly through SAML or OpenID Connect.

**Q. What is a service identity?**

A non-human identity used by an application, workload or service. It should use managed/workload identity where possible instead of embedded credentials.

**Q. What is privileged identity management?**

PIM limits standing administrative privileges by making elevated access controlled, time-bound, auditable and often approval-based.

### OAuth 2.0, OpenID Connect & Tokens

**Q. What is OAuth 2.0?**

OAuth 2.0 is an authorization framework for delegated access. It allows a client to obtain access tokens to call protected resources without receiving the user's password.

**Q. What is OpenID Connect?**

OIDC adds an authentication/identity layer on top of OAuth 2.0. It uses an ID token to communicate authentication information to the client.

**Q. Access token vs ID token?**

An access token is intended for a resource/API and contains authorization information such as scopes. An ID token is intended for the client and describes the authenticated user/session.

**Q. What is a refresh token?**

A credential used to obtain new access tokens without forcing the user to authenticate again. Its handling must be tightly controlled and protected.

**Q. Authorization Code + PKCE: why is it preferred?**

Authorization Code with PKCE protects public clients from authorization-code interception and is the recommended modern pattern for browser/mobile/native applications.

**Q. Client credentials flow: when do you use it?**

For machine-to-machine access where there is no end user. The workload authenticates as itself and receives an access token for an API.

**Q. What are scopes?**

Scopes represent delegated permissions requested by a client, such as orders.read or payments.write. The API validates that the token grants the required scope.

**Q. What are claims?**

Claims are statements about an identity or token context, such as subject, tenant, role, scope or issuer.

**Q. JWT: what should an API validate?**

At minimum validate signature, issuer, audience, expiration/not-before and relevant claims. Do not trust decoded JWT payloads without cryptographic validation.

**Q. Why should you not put sensitive data in a JWT?**

JWT payloads are normally encoded, not encrypted. Anyone holding the token may decode its claims, so secrets and sensitive data should not be placed there.

**Q. What is token audience?**

The audience identifies the intended resource/API. An API should reject tokens issued for another audience.

**Q. What is token issuer?**

The issuer identifies the trusted authority that issued the token. APIs should validate it against the expected identity provider.

**Q. What is token replay?**

An attacker reuses a valid stolen token. Short lifetimes, secure storage, sender-constrained tokens where supported, revocation strategies and TLS reduce the risk.

**Q. Opaque token vs JWT?**

An opaque token has no useful client-readable structure and is introspected by the authorization server/resource system. JWTs are self-contained and can often be validated locally.

### SSO & Federation

**Q. What is SSO?**

Single Sign-On lets a user authenticate once with a trusted identity provider and access multiple applications without independently signing into each one.

**Q. How does OIDC SSO work?**

The application redirects the browser to the identity provider. After authentication and consent, the provider returns an authorization response; the application exchanges the code for tokens and establishes its session.

**Q. SAML vs OIDC?**

SAML is XML-based and widely used for enterprise federation. OIDC is JSON/REST-based and built on OAuth 2.0, making it a strong fit for modern web/mobile/API ecosystems.

**Q. SSO vs federation?**

SSO is the user experience of using one authentication session across applications. Federation is the underlying trust relationship between identity domains/providers.

**Q. What is the role of the Identity Provider?**

The IdP authenticates the user and issues assertions/tokens that trusted applications or APIs can validate.

**Q. What is SP-initiated SSO?**

The service provider/application starts the flow by redirecting the user to the identity provider.

**Q. What is IdP-initiated SSO?**

The identity provider initiates access to a configured application, commonly from an application portal.

**Q. How do you troubleshoot an SSO failure?**

Check redirect URI/reply URL, client ID, issuer/authority, tenant/policy, certificate/signing keys, scopes, consent, clock skew, browser cookies, correlation IDs and token claims.

**Q. What is logout in SSO?**

Local logout ends the application's session. Federated logout attempts to coordinate sign-out with the identity provider and possibly other relying parties; behavior depends on the protocol and provider.

**Q. What is session fixation?**

An attacker causes a victim to use a session identifier known to the attacker. Rotate session identifiers after authentication and avoid accepting attacker-controlled session IDs.

### ASP.NET Core Security

**Q. How do you secure an ASP.NET Core Web API?**

Use HTTPS, strong authentication, policy-based authorization, input validation, secure headers, rate limiting, safe secrets management, structured logging, dependency updates, least privilege and secure error handling.

**Q. Authentication middleware vs authorization middleware?**

Authentication establishes the user principal from credentials/token. Authorization evaluates whether that principal is allowed to access the endpoint.

**Q. How does JWT bearer authentication work in ASP.NET Core?**

The middleware extracts the bearer token, validates its signature and claims against configured token validation parameters, and creates HttpContext.User.

**Q. Policy-based vs role-based authorization?**

Roles are coarse-grained. Policies can combine roles, claims and custom requirements and are preferable when authorization rules are business-specific.

**Q. What is an authorization requirement/handler?**

A requirement represents a rule; a handler evaluates the current user/resource/context and succeeds or fails the requirement.

**Q. How do you implement resource-based authorization?**

Load the target resource and call an authorization service with the user and resource so the policy can decide based on ownership, tenant or business state.

**Q. What is CORS?**

Cross-Origin Resource Sharing controls which browser origins can call a server-side resource. It is a browser security mechanism, not an API authentication mechanism.

**Q. Why is AllowAnyOrigin dangerous with credentials?**

Browsers do not permit wildcard origins with credentialed CORS, and broadly allowing origins/credentials can create cross-origin data exposure.

**Q. How do you protect against CSRF?**

For cookie-authenticated browser applications, use anti-forgery protections, SameSite cookies and origin checks as appropriate. Bearer tokens sent explicitly by clients have different CSRF characteristics.

**Q. How do you prevent SQL injection in .NET?**

Use parameterized queries/EF Core LINQ, avoid string concatenation for SQL, validate dynamic identifiers and apply least-privilege database accounts.

**Q. How do you prevent XSS?**

Encode output, validate input where appropriate, avoid unsafe HTML injection, use framework protections and consider a strong Content Security Policy.

**Q. How do you handle secrets in ASP.NET Core?**

Do not hard-code them. Use environment/secret stores during development and managed secret services such as Azure Key Vault in production, with identity-based access.

**Q. What security headers are useful?**

Common controls include HSTS, Content-Security-Policy, X-Content-Type-Options, frame protections and carefully configured Referrer-Policy. Exact headers depend on the application.

**Q. How should errors be returned?**

Return consistent ProblemDetails-style responses without exposing stack traces, connection strings, tokens, internal exception details or sensitive identifiers.

**Q. How do you secure file uploads?**

Limit size/type, validate content rather than trusting extension/MIME, generate server-side names, store outside executable paths, scan where appropriate and enforce authorization.

**Q. How do you secure Swagger/OpenAPI in production?**

Do not expose sensitive API documentation publicly by default. Protect it with authentication/authorization or restrict it to trusted environments.

### Azure AD / Microsoft Entra ID & Azure AD B2C

**Q. What is Microsoft Entra ID?**

Microsoft Entra ID is Microsoft's cloud identity and access management platform for workforce and application identities, authentication, authorization and access policies.

**Q. What is Azure AD B2C?**

Azure AD B2C was Microsoft's customer identity and access management offering for consumer-facing applications, enabling sign-up/sign-in, social identities and custom identity journeys. Microsoft has since transitioned the customer identity portfolio toward Microsoft Entra External ID.

**Q. B2C vs Entra ID?**

Traditional Entra ID primarily serves workforce/organizational identities. B2C was designed for customer identities with consumer-facing sign-up/sign-in experiences and customizable journeys.

**Q. What is a B2C user flow?**

A predefined policy/journey that implements common experiences such as sign-up/sign-in, password reset or profile editing.

**Q. What are B2C custom policies?**

XML-based policy definitions that provide deeper control over identity journeys, claims transformations, technical profiles and external identity providers.

**Q. What is an identity provider in B2C?**

An external system that authenticates users, such as Microsoft, Google or another OIDC/SAML provider, depending on configuration.

**Q. What is a B2C tenant?**

A dedicated customer identity directory/tenant used to manage consumer accounts, policies, applications and identity integrations.

**Q. What is a B2C application registration?**

A registration defines an application's identity, redirect URIs, permissions, exposed APIs and authentication configuration.

**Q. What is the B2C authority?**

The authority identifies the B2C tenant and policy/user journey used for authentication. Applications use the correct policy-specific authority when required.

**Q. How do you integrate ASP.NET Core with B2C?**

Register the application, configure redirect URIs and authority/policy, add Microsoft authentication middleware, protect controllers/actions with authorization and validate tokens at the API boundary.

**Q. How do you support social login?**

Configure the external identity provider in the customer identity solution, map claims, and connect the provider to the appropriate sign-up/sign-in journey.

**Q. How do you customize B2C claims?**

Use user-flow configuration for supported options or custom policies/claims transformations for more advanced mapping and enrichment.

**Q. How do you secure B2C applications?**

Use secure redirect URIs, PKCE where applicable, MFA/conditional controls where supported, least-privilege API permissions, secure secrets/certificates, proper token validation and monitoring.

**Q. What should you check when B2C login suddenly fails?**

Check tenant/policy availability, application registration, redirect URI, client secret/certificate, issuer metadata, external IdP configuration, policy changes, token claims and service health.

### API Security & Web Threats

**Q. What is OWASP Top 10?**

A widely used awareness list of major web application security risks. Senior engineers should understand the risks and build preventive controls into design, coding and operations.

**Q. What is broken access control?**

The application authenticates the user but fails to enforce whether that user may access a particular resource/action. Object-level authorization is a common failure point.

**Q. What is IDOR/BOLA?**

Insecure Direct Object Reference/Broken Object Level Authorization occurs when changing an object identifier lets a user access another user's data. Always authorize access to the resource itself.

**Q. What is SSRF?**

Server-Side Request Forgery tricks a server into making requests to attacker-controlled or internal destinations. Restrict outbound access and validate/allow-list destinations.

**Q. What is security misconfiguration?**

Unsafe defaults, excessive permissions, exposed management endpoints, verbose errors or missing security headers are examples.

**Q. What is rate limiting?**

A control that limits request frequency per identity, IP, client, token or resource. It helps protect availability and reduce abuse.

**Q. WAF vs API gateway?**

A WAF focuses on detecting/blocking web attack patterns. An API gateway manages API traffic concerns such as routing, authentication integration, throttling and policies. They can complement each other.

**Q. How do you protect an API from brute force?**

Use MFA where applicable, rate limits, progressive controls, anomaly detection, strong credentials, lockout policies where appropriate and monitoring.

**Q. What is secrets rotation?**

Replacing credentials regularly or automatically and ensuring applications can consume new credentials without unsafe manual deployment.

**Q. Encryption at rest vs in transit?**

At rest protects stored data using encryption. In transit protects data moving between clients/services, typically with TLS.

### Azure Security Architecture

**Q. Managed Identity vs client secret?**

Managed Identity avoids storing long-lived credentials in application configuration. Azure manages the identity credential lifecycle and the workload receives tokens when authorized.

**Q. System-assigned vs user-assigned managed identity?**

System-assigned is tied to a resource lifecycle. User-assigned is a standalone identity that can be attached to multiple resources.

**Q. What is Azure Key Vault?**

A managed service for protecting and controlling access to secrets, keys and certificates.

**Q. How should an Azure workload access Key Vault?**

Prefer managed identity plus RBAC/access policies as appropriate, private networking where required, least privilege and auditing.

**Q. What is Conditional Access?**

Policy-based access control that can consider user, device, location, application, risk and authentication strength.

**Q. What is Microsoft Entra ID Protection?**

Capabilities for detecting identity-related risks such as compromised credentials and risky sign-ins and enabling risk-based controls.

**Q. What is Defender for Cloud?**

A cloud security posture management and workload protection platform that provides recommendations, security controls and threat protection across supported environments.

**Q. How do you secure an Azure API?**

Use Entra-based authentication, API authorization scopes/roles, APIM policies, TLS, private networking where needed, Key Vault/managed identity, rate limiting, WAF and centralized monitoring.

**Q. Private Endpoint vs service endpoint?**

A private endpoint gives a service a private IP in a VNet. A service endpoint extends VNet identity to supported Azure services while the service endpoint remains publicly addressed.

**Q. What is network segmentation?**

Separating workloads into controlled network boundaries and restricting traffic between them using NSGs, firewalls, private endpoints and routing controls.

### Senior/Principal Scenario Questions

**Q. Design SSO for 20 enterprise applications. What would you propose?**

Centralize authentication with a trusted IdP, prefer OIDC for modern applications and SAML where legacy enterprise integrations require it. Standardize claims, MFA, lifecycle, authorization policies, logout expectations, monitoring and application onboarding.

**Q. A JWT is valid but a user accesses another customer's order. What is wrong?**

Token validity only proves identity/token integrity. The API still needs object-level and tenant authorization before returning the order.

**Q. A developer stores an Entra client secret in appsettings.json. What do you do?**

Remove the secret from source/configuration, rotate/revoke it, move the workload to managed identity where possible, audit access and add secret scanning to CI/CD.

**Q. Your API accepts tokens issued by the right tenant but for a different API. Why is this dangerous?**

Issuer validation alone is insufficient. The API must validate audience and reject tokens not intended for that resource.

**Q. B2C authentication is slow only for some customers. How do you investigate?**

Measure each identity journey step, external IdP latency, policy execution, token acquisition, redirects and application processing. Use correlation IDs and distributed tracing rather than guessing.

**Q. A partner wants SSO using SAML while your APIs use OAuth/OIDC. Can both coexist?**

Yes. SAML can authenticate/federate the user at the application boundary while the application/API ecosystem uses OIDC/OAuth tokens internally. Keep protocol responsibilities clear.

**Q. How would you design multi-tenant authorization?**

Represent tenant identity in a trusted claim/context, resolve the tenant server-side, enforce tenant isolation at every data-access boundary and combine tenant checks with resource-level authorization.

**Q. An employee leaves the company but still has access. What controls should prevent this?**

Federate workforce authentication to the enterprise IdP, integrate lifecycle provisioning/deprovisioning, avoid local credentials where possible, use short-lived tokens/sessions and regularly review application assignments.

**Q. How would you secure an internal microservice-to-microservice call?**

Use workload identity and short-lived tokens, validate issuer/audience/scopes at the receiving service, use TLS, least privilege, network restrictions and centralized audit/observability.

**Q. Security review finds admin APIs protected only by role=Admin. Is that enough?**

Usually not. Add stronger controls such as least privilege, resource authorization, MFA/conditional access for privileged operations, separation of duties and audit logging.

**Q. How do you design for token key rotation?**

Use the IdP's published metadata/JWKS, support key rollover by refreshing signing-key metadata appropriately, avoid hard-coded keys and ensure old/new keys can coexist during rotation.

**Q. How would you handle a compromised refresh token?**

Revoke/rotate the affected session/token family where supported, investigate scope and source, force reauthentication if necessary, invalidate sessions and monitor for reuse.

**Q. How do you prove security controls work in production?**

Combine automated tests, penetration testing, dependency/container scanning, policy checks, access reviews, centralized audit logs, alerting, incident exercises and measurable security SLIs.

**Q. What is your security-first API design checklist?**

Threat model first; HTTPS; strong authentication; least-privilege authorization; input validation; tenant/object checks; secure secrets; rate limiting; safe errors; logging/traceability; dependency scanning; secure deployment; and incident response.

### Practical Coding / Configuration Questions

**Q. How do you protect an ASP.NET Core endpoint with a policy?**

Define a named authorization policy with required claims/scopes/requirements, register it in authorization services, and apply [Authorize(Policy = "...")] to the endpoint.

**Q. How should an API validate a bearer token?**

Configure JWT bearer authentication with the trusted authority/metadata and expected audience, then let the framework perform signature and standard claim validation rather than manually decoding tokens.

**Q. How do you retrieve an Azure secret securely from code?**

Use the workload's managed identity to authenticate to Key Vault and grant only the required secret/key permissions. Avoid embedding credentials in source code.

**Q. How do you distinguish 401 and 403?**

401 means the caller is not successfully authenticated or lacks valid credentials. 403 means the caller is authenticated but not authorized for the requested operation.

**Q. What is a secure password-storage approach?**

Never store plaintext or reversible passwords. Use a well-established password hashing/KDF approach such as Argon2id, bcrypt or PBKDF2 with unique salts and appropriate work factors, preferably through a mature identity framework.

**Q. Should an API trust roles from the client?**

No. Authorization claims must originate from a trusted identity system and be cryptographically validated. Never accept a client-supplied role field as authority.

### Rapid Revision — Must Know

**Q. Explain the security chain in one sentence.**

Authenticate the caller, validate the token, establish trusted identity/claims, authorize the requested action/resource, protect data and continuously monitor the operation.

**Q. Most important OAuth/OIDC distinction?**

OAuth is primarily authorization; OIDC adds standardized authentication and identity claims.

**Q. Most common JWT mistake?**

Validating signature/issuer but forgetting audience, expiration or authorization requirements.

**Q. Most common API authorization mistake?**

Checking that a user is authenticated but not checking whether that user can access the specific resource.

**Q. Most important secret-management rule?**

Do not put credentials in source code or images; use managed identities and a secure secret store.

**Q. Most important SSO rule?**

Centralize authentication, but keep authorization decisions in the application/API according to business/resource context.

**Q. Most important B2C lesson?**

Treat the identity journey/policy, token claims, application registration, redirect URIs and external IdPs as one integrated security flow.

**Q. Principal-level answer pattern for security questions?**

State the threat, identify trust boundaries, define authentication and authorization, explain token/secret handling, discuss least privilege, failure modes, observability, operational controls and trade-offs.
