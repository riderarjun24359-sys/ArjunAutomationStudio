# Owned Timestamped Review Cycle

**Solution ID:** `SOL-REV-01`  
**Capability group:** [Review & Approval Orchestration](../../README.md)  
**Priority coverage:** P0 (primary)  
**Observation / context date:** 2026-08-05  
**Evidence grounding:** Sprint 3 XP-01, VE-1/VE-3; Sprint 2 Frame.io / Dropbox Replay category; PlayPause/iconik ops themes (Reported)  
**Assumption labels:** Architectural hypotheses below are marked **(Assumption)** where Sprint 2/3 evidence is incomplete.

---

## 1. Problem

Creative work stalls because feedback is scattered (email/Slack/chat), not attached to a specific version or time/frame, and nobody owns the decision clock. Sprint 3 ranks review/approval latency as a cross-cutting **P0** (XP-01). Video editors report approval cycles longer than editing; agencies wait on orphaned client approvers; motion designers absorb uncontrolled revision rounds.

**Mapped problem IDs:** XP-01; VE-P0-1; VE-P0-3; CA-P0-2; MD-P0-2; FL-P0-3 (feedback latency facet)

## 2. Current industry workflow

Typical path: export/upload cut or stills → share a link or file → collect notes in email/Slack → editor interprets → new export → repeat. Industry tools (Sprint 2: Frame.io, Dropbox Replay) improve attachment of notes to media, but many teams still run parallel email threads and ambiguous “approved” status outside those tools.

## 3. Why it is inefficient

Decision latency exceeds craft time (PlayPause-style ops: projects die in approval gaps). Vague notes (“make it pop”) force rework. Non-attached comments create version ambiguity (XP-02 adjacency). Idle wait then rush damages quality and burnout (XP-04).

## 4. Ideal workflow

1) Author publishes a **reviewable work unit** with explicit version identity. 2) Named reviewers receive a single review surface bound to that unit. 3) Notes are required to be contextual (timecode/region/artifact). 4) Decision owner closes with Approve / Request changes / Escalate under a visible SLA. 5) Craft resumes only on closed decision packages. 6) Audit trail preserves who decided what, when.

> **(Assumption)** Ideal workflow describes target operating intent for an automation studio, not a committed product roadmap or shipped capability.

## 5. Human interaction

Creators publish for review; reviewers annotate; a **decision owner** (producer, CD, client lead) closes the round; operators escalate stalled reviews. Humans retain judgment on creative quality; the workflow enforces ownership and closure.

## 6. Background automation

Reminders on approaching SLA; package incomplete reviews; stack versions; notify craft owners when a round closes; archive superseded review threads; detect orphaned approvers (no activity).

## 7. AI assistance (internal only)

Internal: cluster duplicate notes; draft a structured change list from free-text comments; flag non-actionable vagueness for reviewer rewrite; suggest likely decision owner from RACI metadata. No autonomous approval of creative work.

> AI here is **internal assistance inside workflows** (summarization, routing hints, anomaly flags). This is not a public AI product surface or feature design.

## 8. Collaboration

Internal craft + external clients/vendors on the same review unit with role-appropriate visibility. Cross-timezone handoff preserves note context (filmmaker P0 notes theme).

## 9. Enterprise support

RACI templates, legal/brand review stages, SSO identity for approvers, retention of decision audit for regulated content programs.

## 10. Security

Least-privilege review links; expire shares; watermark/pre-release controls where needed (adjacency to FM-P1-4); prevent download of masters by view-only reviewers when policy requires.

## 11. Scalability

Thousands of concurrent review packages across clients/brands; SLA dashboards at portfolio level without forcing every solo creator through enterprise ceremony (progressive complexity).

## 12. Expected business impact

Fewer missed deadlines from approval stalls; lower non-billable wait; clearer client accountability; reduced rework cost.

## 13. Expected user impact

Editors/motion designers spend more time crafting than chasing notes; producers see blockers; clients get a single place to decide.

## 14. Success metrics

Median review-round cycle time; % rounds closed by named owner within SLA; % notes attached to version+context; rework rounds per deliverable; orphaned-approver rate.

## 15. Dependencies

SOL-VER-01 (version identity); SOL-EXT-01 (external access); identity/ownership model (foundation P2 Ownership).

---

### Professions primarily affected

Video editors, motion designers, creative agencies, freelancers, filmmakers (notes), marketing (shared)

### Related solutions

SOL-REV-02, SOL-VER-01, SOL-COM-01
