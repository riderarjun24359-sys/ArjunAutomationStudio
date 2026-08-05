# 05 — Media Processing Architecture

**Sprint:** 6 — Definition (5)  
**Date:** 2026-08-05

## Purpose

Define how AAS handles **media transforms, proxies, movement orchestration, and QC facets** as a platform engine—without selecting codecs, vendors, or pipeline tools.

## Role

Media Processing is a **TL3 platform engine** primarily serving M5 Asset Continuum, M6 Production Logistics, M7 Ship System, and M12 Inclusive Quality. It does not replace craft NLEs/DCC tools (Sprint 5 boundaries).

## Problem grounding

Sprint 2/3/4 establish: large media movement, dailies, vendor sync, format explosion, performance-aware production, and proxy-based review are first-class creative-ops concerns—not bolt-ons.

## Responsibility split

| Concern | Owner |
|---------|-------|
| What to move/transform and why | Logistics / Asset / Ship domains |
| How jobs are planned, pooled, retried | Media Processing Engine |
| Where bytes live | Storage Architecture (object/media plane + federation) |
| Which version is consumable | Truth Service (pins) |
| Who may access proxies/masters | Permissions + Boundary + Security |
| Cost of compute/transfer | Cost Service via usage events |

## Job classes (conceptual)

| Job class | Examples of intent | Typical consumers |
|-----------|--------------------|-------------------|
| Ingest/register assist | Checksums, technical metadata extract | M5, M6 |
| Proxy / preview derive | Reviewable derivatives | M3, M8 |
| Movement / transfer | Prioritized dailies, location sync | M6 |
| Variant derive | Channel/device derivatives under lineage | M5, plugins |
| Delivery package compose | Spec-bound outputs | M7 |
| QC / validation facet | Format-spec, basic a11y media checks | M7, M12 |
| Protection transform | Watermark / limited proxy for pre-release | M8 |

## Pipeline pattern

```
Request (domain)
  → Policy & quota gate (kernel + cost/capacity hints)
  → Plan (graph of steps; priority class)
  → Schedule on compute pool (interactive vs batch vs location-adjacent)
  → Execute steps (idempotent step identity)
  → Persist outputs / refs (storage planes)
  → Emit completion/failure events
  → Domain updates lineage / delivery / review readiness
```

## Compute pool concepts (vendor-neutral)

| Pool | Purpose |
|------|---------|
| Interactive/low-latency | Proxies for review urgency |
| Batch/throughput | Variant explosions, overnight packages |
| Location-adjacent / edge | Film/TV logistics near storage fabrics **(Assumption)** |
| External farm peer | Federated render/transfer appliances via Integration Brokers |

Scheduling respects performance-aware production discipline (SOL-PERF-01): avoid thrashing masters; prefer governed proxies for collaboration.

## Media identity rules

1. Processing outputs are **new objects or variants** with lineage—not silent overwrites of masters.  
2. Publish pins decide consume eligibility; job success ≠ published.  
3. Federated bytes may remain in peer storage; engine stores **processing state + references**.  
4. Checksums/integrity evidence retained for handoff/catalog integrity (M2 adjacency).

## Priority & fairness

Logistics may mark classes (dailies vs archive migrate). Capacity Service can signal overload; engine exposes queue depth to Observability. **(Assumption)** Fairness policies are tenant-configurable.

## Failure & recovery

- Steps retry with backoff; poison jobs quarantine with operator visibility.  
- Partial graphs leave inspectable checkpoint state.  
- Cancel/compensate when grants expire mid-job for external content.  
- Never leave “successful” domain state if integrity evidence missing when required.

## Security overlays

- Pre-release materials prefer protected proxies.  
- Job workers assume least privilege to only needed object refs.  
- Cross-tenant job leakage is a critical defect class.

## Module mapping

| Module | Use of engine |
|--------|---------------|
| M5 | Variants, technical metadata, proxies |
| M6 | Movement, sync assists, perf discipline |
| M7 | Delivery package/QC facets |
| M8 | Protected previews |
| M12 | Media-related a11y checks where applicable |
| M10 | Compute/transfer metering events |
| M13 | Governed automation packs that invoke jobs |

## Open decisions

- Exact codec/proxy profiles (per-tenant policy later).  
- How much processing is in-platform vs delegated to peer farms.  
- GPU vs CPU pool topology.

## Explicit exclusions

No codec menus, vendor farm selection, or workflow UI.
