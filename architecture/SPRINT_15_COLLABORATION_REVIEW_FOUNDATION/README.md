# Sprint 15 — Collaboration & Review Foundation

**Sprint:** 15  
**Date:** 2026-08-05  
**Type:** Implementation sprint (collaboration & review foundation only)

## Objective

Land the **Collaboration & Review Foundation** as headless TypeScript services on top of the Sprint 10 Studio Kernel and Sprint 12 Workspace Framework: collaboration contexts, team membership, role/permission checks, threaded comments, structured annotations, review sessions, approval workflow, tasks, activity timeline, presence, notification routing, mentions, review history, audit trail, and health.

## Grounding

- Sprint 5: `COLLABORATION_MODEL.md`, `REVIEW_WORKFLOW.md`, `TEAM_WORKFLOW.md`; modules M3 Decision System, M8 Collaboration Boundary
- Sprint 4: SOL-REV-01, SOL-REV-02
- Sprint 6: `08_COLLABORATION_ARCHITECTURE.md`, `09_PERMISSIONS_ARCHITECTURE.md`
- Sprint 10: Studio Kernel — Event Bus, Module Registry, Config, Health, Shared Services, Feature Flags
- Sprint 12: Workspace Framework — Team Workspace Manager uses workspace IDs; Notification Routing can sink into Notification Center
- Sprint 13: Comments/reviews/annotations target work objects as string refs (project/asset/version)
- Sprint 14: Annotations may optionally carry timecode/frame as **data only** (no editor)

## Modules implemented

| # | Module | Path | Role |
|---|--------|------|------|
| 1 | Collaboration Registry | `src/collaboration/collaboration-registry/` | Register workspace/project-scoped collaboration contexts |
| 2 | Team Workspace Manager | `src/collaboration/team-workspace-manager/` | Membership lists (actorId + role) |
| 3 | Role & Permission Layer | `src/collaboration/role-permission-layer/` | Role definitions + permission checks |
| 4 | Comment System | `src/collaboration/comment-system/` | Threaded comments on target refs |
| 5 | Annotation Engine | `src/collaboration/annotation-engine/` | Structured annotations (range/point/timecode data) |
| 6 | Review Sessions | `src/collaboration/review-sessions/` | Open/close sessions linking targets + participants |
| 7 | Approval Workflow | `src/collaboration/approval-workflow/` | Submit/approve/reject/request-changes state machine |
| 8 | Task Assignment | `src/collaboration/task-assignment/` | Create/assign/complete tasks |
| 9 | Activity Timeline | `src/collaboration/activity-timeline/` | Append-only collaboration activity feed |
| 10 | Presence Service | `src/collaboration/presence-service/` | In-process presence map with heartbeats |
| 11 | Notification Routing | `src/collaboration/notification-routing/` | Event → notification intents (+ optional Notification Center sink) |
| 12 | Mention System | `src/collaboration/mention-system/` | Parse/store `@mentions` |
| 13 | Review History | `src/collaboration/review-history/` | Historical review session decisions |
| 14 | Audit Trail | `src/collaboration/audit-trail/` | Immutable-ish permission-sensitive audit log |
| 15 | Collaboration Health Monitor | `src/collaboration/collaboration-health-monitor/` | Probes registered with kernel Health |

Composition root: `src/collaboration/collaboration-foundation.ts` (`createCollaborationFoundation`).

## Kernel / workspace integration

- Reuses Event Bus, Module Registry, Shared Service Registry, Feature Flags, Health Monitor
- Registers services under `collaboration.*` ids
- Adds `collaboration-review-foundation` capability on M0; M3 Decision System and M8 Collaboration Boundary marked `kernel`
- Optional `shell` dependency validates workspace IDs and routes notification intents into Notification Center
- Actor IDs + roles only — **no login/OAuth/session auth product**

## Non-goals

No Video/Audio Editor, Rendering, Marketplace, Publishing, AI Editing, Media Effects, Authentication product, Billing/business modules, React/UI, or real websocket infrastructure.

## Verification

| Check | Command / location |
|-------|--------------------|
| TypeScript | `npm run typecheck` |
| Lint | `npm run lint` |
| Unit tests | `tests/unit/*collaboration*` / related |
| Integration | `tests/integration/collaboration-foundation.test.ts` |
| Architecture | `tests/architecture/collaboration-boundary.test.ts` (+ boundary allowlists) |

```bash
npm run verify
```
