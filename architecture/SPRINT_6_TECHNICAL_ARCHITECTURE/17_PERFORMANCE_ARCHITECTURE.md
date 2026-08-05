# 17 — Performance Architecture

**Sprint:** 6 — Definition (17)  
**Date:** 2026-08-05

## Purpose

Define performance architecture for interactive creative ops and heavy media—aligned with Sprint 4 SOL-PERF-01 and Production Logistics—without prescribing vendors or micro-benchmarks as facts.

## Performance thesis

Performance is a **production workflow concern**, not only an infrastructure metric. The architecture separates **human-interactive latency** from **throughput-oriented media work**, and prefers governed proxies over thrashing masters (Sprint 4/5).

## Latency classes

| Class | User-perceived need | Architectural handling |
|-------|---------------------|------------------------|
| Authz / context resolve | Immediate | Cached Workspace Engine resolution |
| Decision / truth commands | Interactive | Small strong-consistency path |
| Search query | Interactive | Index plane; tolerate short lag |
| Proxy preview start | Near-interactive | Hot tier + interactive media pool |
| Variant explosion | Throughput | Batch pool; async events |
| Cross-site master move | Logistics | Prioritized queues; location-adjacent pools |
| Portfolio analytics | Soft real-time | Eventual projections |

## Budgets (directional, not SLOs-as-facts)

**(Assumption)** Exact numeric SLOs are deferred until measurement baselines exist. Architecture reserves the right to define classes above and enforce **admission control** when classes collide.

## Hot-path rules

1. Do not synchronously generate full-res derivatives on review open.  
2. Do not block publish on search reindex completion.  
3. Do not load enterprise portfolio facets on creator default paths.  
4. Prefer pin + proxy for vendor collaboration over whole-library sync.  
5. Revalidate search hits on open rather than over-fetching heavy metadata lists.

## Media performance discipline

- Technical metadata informs whether a path is interactive-safe.  
- Operators see queue depth and failed jobs (Observability).  
- Performance regressions in workers are soaked in staging with production-like media **(Assumption)**.  
- Cost/performance tradeoffs visible via M10 signals when compute spikes.

## Client performance (logical)

- Cache disposable projections; invalidate on context/policy change.  
- Avoid holding masters in browser/device memory when proxies suffice.  
- Degrade gracefully under network constraints (Frontend Architecture).

## Capacity coupling

M9 Human Sustainability Ops treats **wait time** as a first-class signal. Performance Architecture must emit distinguishable waits: human review wait vs system queue wait vs transfer wait—so operators do not “optimize” the wrong thing (P4).

## Module mapping

Primary: M6 (+ M5/M7). Supports M3 review experience, M8 protected proxies, M10 cost of performance, Observability.

## Open decisions

- Numeric latency/throughput SLOs per class.  
- CDN/edge cache technology.  
- Client-side media engine depth.

## Explicit exclusions

No codec presets as mandates, no APM vendor selection, no fake benchmark tables.
