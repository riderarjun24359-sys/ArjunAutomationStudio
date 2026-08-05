# 14 — Scalability Architecture

**Sprint:** 6 — Definition (14)  
**Date:** 2026-08-05

## Purpose

Define how AAS scales for **interactive creative ops** and **heavy media logistics** while remaining one OS—without selecting infrastructure vendors.

## Scale dimensions

| Dimension | What grows | Primary pressure |
|-----------|------------|------------------|
| Tenants / nested spaces | Orgs, brands, projects | Metadata + authz |
| Concurrent collaborators | Reviewers, externals | Collaboration plane + permissions |
| Object cardinality | Assets, versions, variants | Metadata + search |
| Media volume / throughput | Bytes moved, proxies derived | Media pools + object plane |
| Automation invocations | Plugins, AI assists | Runtime + cost meters |
| Portfolio breadth | Enterprise control views | Control projections |
| Event rate | Facts + telemetry | Event backbone |

## Scaling strategies (pattern-level)

1. **Separate interactive path from heavy path** — review/decision latency must not wait behind archive migration.  
2. **Shard by tenancy** where needed — org/brand as natural partition key **(Assumption)**.  
3. **Scale engines independently** — Media, Search, Events can grow without cloning domain logic.  
4. **Eventual projections** for search, capacity, cost, portfolio—revalidate on drill-in.  
5. **Federation offload** — do not ingest all enterprise bytes into AAS to “scale.”  
6. **Progressive feature cost** — dormant enterprise facets impose near-zero load for creators.  
7. **Queue classes & priority** — dailies vs batch variants (M6).  
8. **Cache context resolution** with strict invalidation (Workspace Engine hot path).

## Elasticity model

| Plane | Elasticity |
|-------|------------|
| Presentation | Horizontally scalable stateless shells |
| Domain command path | Scale on CPU/request; keep strong consistency islands small |
| Media workers | Autoscale by queue depth / pool type |
| Search indexers | Scale consumers; rebuild capacity planned |
| Event consumers | Partitioned scale-out with idempotency |
| Metadata store | Vertical then partition—technology open |

## Multi-region considerations

**(Assumption)** Some enterprises require regional residency:

- Metadata affinity per tenant region.  
- Media may use location-adjacent pools.  
- Cross-region collaborate via pins/proxies, not chatty master sync by default.  
- Conflict rules declared when multi-active writes allowed (often avoided for truth).

## Backpressure

- Media and integration ingress apply admission control.  
- Capacity Service surfaces WIP overload to humans (M9)—technical backpressure + operational signal.  
- Cost envelopes may throttle AI/tool automation **(Assumption)**.

## Scalability anti-patterns

- One global lock for all publishes  
- Search as synchronous dependency on every mutation  
- Coupling review latency to full-res media transfer  
- Scaling by forking “creator cloud” vs “enterprise cloud” products  

## Module mapping

Heaviest scale: M5/M6/M7 media continuum; M3 collaboration spikes; M11 portfolio queries; Events/Search engines.

## Open decisions

- Soft multi-tenancy vs hard isolation tiers for enterprise SKUs (packaging later).  
- Active-active vs active-passive regional truth.  
- Numeric SLOs (left to Performance Architecture / future measurement).

## Explicit exclusions

No Kubernetes/cloud autoscaler product requirements, no capacity spreadsheet pretending to be evidence.
