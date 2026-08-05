# Quality Attributes

**Sprint:** 6  
**Date:** 2026-08-05

## Purpose

Cross-cutting summary of non-functional / quality attributes realized by the technical architectures. Detail lives in definitions 14–19 and Security/Performance docs.

## Attribute map

| Attribute | Architectural response | Primary docs |
|-----------|------------------------|--------------|
| **Integrity / work truth** | Single version/pin ownership; search non-SSOT | 01, 03, 07, 13 |
| **Tenancy isolation** | Nested workspaces; contamination deny | 04, 09, 16 |
| **Safe change** | Recoverable states; progressive delivery; audit | 01, 15, 16, 19 |
| **Least privilege** | Permissions dimensions; external TTL; plugin scopes | 09, 10, 16 |
| **Findability** | Governed search projections | 07, 06 |
| **Media throughput vs interactivity** | Pool isolation; proxies; priority queues | 05, 14, 17 |
| **Collaboration correctness** | Work-object binding; decision rights ≠ chat | 08, 03 |
| **Observability** | Golden signals; correlation; no theater | 18 |
| **Cost honesty** | Metering events attributable to spaces | 12, 13, M10 |
| **Human sustainability** | Wait/WIP signals distinct from system faults | 12, 17, 18, M9 |
| **Interoperability** | Bounded brokers; federation refs | 11, 10 |
| **Progressive complexity** | Capability facets; dormant enterprise planes | 02, 15, 20 |
| **Scalability** | Tenancy partition; engine scale-out; eventual projections | 14 |
| **Resilience** | Fail closed authz; peer isolation; idempotent consumers | 01, 12, 16 |
| **Testability** | Ports; invariant & permission matrices | 19 |
| **Inclusive quality** | A11y embedded in review/delivery paths; semantic clients | 02, 03, M12 |
| **Evolvability** | Facets/packs/peers—not product forks | 20 |

## Trade-offs (explicit)

| Trade-off | Choice leaning |
|-----------|----------------|
| Search freshness vs write latency | Async index; revalidate on open |
| Master fidelity vs safe review | Proxies for collaboration by default |
| Modularity vs ops simplicity | Logical modularity first; physical split open |
| Deep enterprise control vs creator speed | Progressive facets on one kernel |
| In-platform media vs federation | Federation allowed; orchestration in OS |

## Principle traceability

| Foundation | Quality emphasis |
|------------|------------------|
| P1 Clarity | Fail closed on ambiguous context; explicit states |
| P2 Ownership | Unowned automations rejected |
| P3 Safe change | Recoverability + controlled deploy |
| P4 Observability | Actionable golden signals |
| P5 Progressive complexity | Facets/shells |
| P6 Interoperability | Brokers with boundaries |
| E1–E6 | Foundations, contracts, security, testability, docs, no silent breaks |
