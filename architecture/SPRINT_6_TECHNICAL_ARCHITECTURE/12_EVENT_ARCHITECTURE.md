# 12 — Event Architecture

**Sprint:** 6 — Definition (12)  
**Date:** 2026-08-05

## Purpose

Define the **event backbone** that couples domain services and platform engines asynchronously while preserving one OS—without specifying broker products or event payload schemas.

## Role

Events are the preferred mechanism for **cross-module signals**: publish fan-out, grant expiry, QC outcomes, capacity waits, cost meters, search reindex, notification intents, and integration ingress normalization.

## Event classes (conceptual)

| Class | Purpose | Example intents |
|-------|---------|-----------------|
| Domain fact | Something authoritative changed | Version published; delivery accepted; grant revoked |
| Process signal | Long-running step update | Media job progress; sync lag |
| Operational telemetry | Health/perf (feeds Observability) | Queue depth; error rate |
| Integration envelope | Normalized peer notice | External asset updated |
| Notification intent | Human attention request | Review requested |

Domain facts are stronger than telemetry; UIs and analytics must not treat telemetry as truth.

## Bus topology (pattern)

```
Producers (domains, engines, brokers)
        │
        ▼
  Event backbone (logical)
        │
        ├─→ Capacity Service
        ├─→ Cost Service
        ├─→ Search indexer
        ├─→ Notification intents
        ├─→ Plugin triggers
        ├─→ Audit projections (where applicable)
        └─→ Integration egress reactors
```

**(Assumption)** At least-once delivery with idempotent consumers is the default reliability posture; exactly-once is not assumed.

## Producer rules

1. Emit **after** successful commit of authoritative state (or in same transactional outbox pattern conceptually).  
2. Include tenancy keys, object identity, actor, timestamp, correlation id.  
3. Never emit speculative facts for uncommitted mutations.  
4. Sensitive pre-release events must respect audience restrictions for subscribers.

## Consumer rules

1. Idempotent handling keyed by event identity.  
2. Authz revalidation when consumer performs mutations.  
3. Poison messages quarantine with operator visibility.  
4. Consumers must not create competing SSOTs.

## Correlation & causality

- **Correlation ID** spans a user intent across services.  
- **Causation ID** links follow-on events.  
- Observability Architecture uses these for traces without requiring a vendor.

## Ordering

| Stream | Ordering expectation |
|--------|----------------------|
| Per work-object truth | Practical causal order for pin/decision |
| Cross-object portfolio | No global order assumed |
| Media job steps | Per-job order |
| Analytics rollups | Order-insensitive aggregation |

## Saga / process manager use

Long-running Logistics and Ship flows use process managers that **subscribe to facts** and issue commands, with compensating actions on failure—without prescribing a workflow product.

## Module mapping

Events connect nearly all modules; heaviest producers: M1, M3, M5, M6, M7, M8; heaviest consumers: M9, M10, Search, Notifications, M13 triggers, Audit.

## Open decisions

- Single bus vs partitioned domain channels.  
- Retention duration for replay.  
- Public vs private event exposure to plugins (default private).

## Explicit exclusions

No CloudEvents/JSON schema mandates, no Kafka/Rabbit/Pulsar selection, no topic naming standards as product requirements (those belong to future engineering standards).
