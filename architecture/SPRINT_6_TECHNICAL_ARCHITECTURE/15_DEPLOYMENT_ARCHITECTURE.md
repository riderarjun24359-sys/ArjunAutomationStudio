# 15 — Deployment Architecture

**Sprint:** 6 — Definition (15)  
**Date:** 2026-08-05

## Purpose

Define **logical environments and topology patterns** for running AAS. This is not a CI tool mandate and not cloud-vendor lock-in as a requirement.

## Thesis

Deployment architecture must support **progressive complexity tenants** (creator to enterprise), **media-heavy adjacency**, and **safe change** (P3)—while allowing open decisions on cloud/on-prem/hybrid.

## Logical environments

| Environment | Purpose |
|-------------|---------|
| Development | Engineer iteration; synthetic data |
| Test / integration | Automated verification; contract tests conceptual |
| Staging / pre-production | Production-like policy & media soak |
| Production | Tenant workloads |
| Disaster recovery / failover | Continuity target (pattern) |
| Isolated sandbox (optional) | High-risk plugin/integration experiments |

Promotion between environments is intentional; no silent prod mutation from dev.

## Topology patterns (choose later)

| Pattern | When it fits |
|---------|--------------|
| Centralized SaaS topology | Default creator/team tenants |
| Regionalized SaaS | Residency / latency |
| Customer-VPC / private link style | Enterprise network constraints **(Assumption)** |
| Hybrid edge for media | Location-adjacent transfer/proxy nodes for film/TV |
| Air-gapped / private instance | Rare regulated cases—still one OS architecture |

These are **patterns**, not commitments.

## Logical deployable groups

Grouping is modular, not SKU-based:

1. **Edge / access tier** — session termination, abuse controls  
2. **Kernel + domain group** — M0–M12 logical services  
3. **Collaboration realtime group** — presence/subscriptions  
4. **Media worker pools** — by class (interactive/batch/edge)  
5. **Search group** — index + query  
6. **Event backbone group**  
7. **Integration broker group**  
8. **Observability collectors**  
9. **Optional edge agents** — local assist for proxies/transfers  

Physical merge/split remains an open decision (modular monolith continuum).

## Tenant placement

| Concern | Approach |
|---------|----------|
| Data residency | Tenant pinned to region/topology cell |
| Noisy neighbor (media) | Separate pools / quotas |
| External pockets | Same cell as parent project; stricter controls |
| Federated bytes | May remain outside AAS cell |

## Configuration & policy delivery

- Environment config separated from tenant policy.  
- Feature facets (progressive complexity) controlled by policy, not separate codebases.  
- Secrets via vault pattern—not baked into images/artifacts conceptually.

## Safe change deployment

Aligned with E6 / P3:

- Prefer progressive delivery patterns (canary/ring) for kernel/authz changes.  
- Media worker changes soak in non-critical queues first.  
- Integration broker changes gated by declared risk class.  
- Rollback preserves truth integrity over feature availability.

## Module mapping

All modules deploy within shared topology; M6/M13 most likely to use edge/hybrid extensions; M11 cares about audit continuity across failover.

## Open decisions

- Cloud provider(s), orchestrator, and packing format.  
- Whether edge agents are first-class installables.  
- Multi-instance enterprise private packaging.

## Explicit exclusions

No Dockerfile/K8s manifests, no CI vendor selection, no IaC tool mandate, no region price shopping.
