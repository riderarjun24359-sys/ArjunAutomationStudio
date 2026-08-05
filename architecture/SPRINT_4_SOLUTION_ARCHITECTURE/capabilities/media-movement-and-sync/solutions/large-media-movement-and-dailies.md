# Large Media Movement & Dailies Continuity

**Solution ID:** `SOL-MED-01`  
**Capability group:** [Media Movement & Sync](../../README.md)  
**Priority coverage:** P0  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 FM-P0-1/2; Brutalist multi-TB / Long Way Home bandwidth cases; Frame.io C2C category (Sprint 2)  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Moving large media across locations/time zones and getting dailies into editorial on time are filmmaker **P0**s. Animators face massive file/remote latency. Drive shipping still fails schedules.

**Mapped problem IDs:** FM-P0-1; FM-P0-2; AN-P0-3; VE-P1 waiting on media sync; FM frustrations drive shipping/bandwidth

## 2. Current industry workflow

Courier drives/LTO, ad-hoc cloud sync, Signiant-class acceleration in some shops, Camera to Cloud for select productions, overnight dailies expectations.

## 3. Why it is inefficient

Editorial idle while media in transit; bandwidth cliffs on remote shoots; proxy/master confusion; security risk of uncontrolled copies.

## 4. Ideal workflow

1) Ingest plan declares priority media (dailies first). 2) Proxies flow for review/edit while masters follow policy path. 3) Transfer jobs are owned, observable, and recoverable. 4) Editorial readiness is a state, not a hope. 5) Physical courier used only as explicit contingency with chain-of-custody.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

DIT/media managers own ingest; editors confirm readiness; producers watch transfer SLAs; security approves routes.

## 6. Background automation

Prioritized transfer queues; checksum verification; proxy generation; retry/failover; readiness notifications; quarantine corrupt media.

## 7. AI assistance (internal only)

Internal: predict transfer ETA from observed bandwidth; flag anomaly checksum patterns; prioritize shots tagged as picture-critical—human overrides allowed.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Split-geography units share readiness states; vendors receive only needed subsets (SOL-EXT-01).

## 9. Enterprise support

Studio security requirements on routes; chain-of-custody; multi-TB campaign capacity.

## 10. Security

Encrypted in transit/at rest; minimize uncontrolled copies; access logs for pre-release media.

## 11. Scalability

Multi-unit productions; concurrent shows; burst shoot days (e.g., high media/day cases).

## 12. Expected business impact

Protect schedule; reduce shipping cost/risk; enable remote post without chaos.

## 13. Expected user impact

Editorial starts sooner; media teams stop firefighting silent sync failures.

## 14. Success metrics

Dailies-to-editorial latency; transfer success rate; checksum failure rate; hours editorial blocked on media; courier contingency frequency.

## 15. Dependencies

SOL-VER-01; SOL-EXT-02; SOL-PERF-01.

---

### Professions primarily affected

Filmmakers, animators, video editors (remote media)

### Related solutions

SOL-MED-02, SOL-EXT-02, SOL-PERF-01
