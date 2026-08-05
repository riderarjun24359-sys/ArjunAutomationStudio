# Sprint 17 — First End-to-End Creator Workflow

**Sprint:** 17  
**Date:** 2026-08-05  
**Type:** Implementation sprint (orchestrated creator delivery workflow)

## Objective

Implement the complete **creator delivery workflow** from media import to final delivery as an orchestrated end-to-end engine: create project → import → validate → organize → work queue → assign tasks → review readiness → generate deliverable package → export → archive.

## Sprint 16 note

**Sprint 16 (Creator Workflow Foundation) was not present** in this repository (`src/creator-workflow/` / `architecture/SPRINT_16_*` absent). Minimal scaffolding was added under [`src/creator-workflow/`](../../src/creator-workflow/) (step catalog + thin foundation composition root) solely to support Sprint 17 orchestration. A full parallel Creator Workflow product was **not** invented.

## Grounding

- Sprint 5: `CREATOR_WORKFLOW.md`, `DELIVERY_WORKFLOW.md`, `PROJECT_LIFECYCLE.md`, `ASSET_FLOW.md`, `PRIMARY_USER_JOURNEYS.md`
- Sprint 4: delivery handoff (`SOL-DEL-*`), review readiness concepts
- Sprint 10–15 foundations (kernel, workspace, project-asset, media-engine, collaboration)

## Reuse map (which foundation powers each step)

| # | Step | Powers the step |
|---|------|-----------------|
| 1 | Create Project | Project & Asset Foundation — Project Registry (+ Workspace Projects) |
| 2 | Import Media | Project & Asset — Import Queue + Asset Registry; Media Engine — Media Registry |
| 3 | Validate Media | Media Engine — Media Validation (+ format/codec catalogs) |
| 4 | Organize Assets | Project & Asset — Folder Manager, Asset Tagging, Version History |
| 5 | Create Work Queue | Sprint 17 Work Queue module (lightweight) + Collaboration Task Assignment adjacency |
| 6 | Assign Tasks | Collaboration — Task Assignment (+ Team Workspace Manager membership) |
| 7 | Review Readiness | Collaboration — Review Sessions + Approval Workflow; Media validation status |
| 8 | Generate Deliverable Package | Sprint 17 Deliverable Package store (logical manifest over assets/media/versions) |
| 9 | Export Package | Project & Asset — Export Queue (`targetRef: package:<id>`) |
| 10 | Archive Project | Project & Asset — Archive System |

## Modules

| Module | Path | Role |
|--------|------|------|
| Composition root | `src/creator-e2e-workflow/creator-e2e-workflow.ts` | Boots shell + foundations + runner |
| Workflow Definition | `workflow-definition/` | Ordered 10-step definition |
| Workflow State Machine | `workflow-state-machine/` | Run/step status + guards |
| Workflow Runner | `workflow-runner/` | Orchestrator driving handlers |
| Step Handlers | `step-handlers/` | Call into existing foundations |
| Work Queue | `work-queue/` | Lightweight project/run work queue |
| Review Readiness | `review-readiness/` | Gate on approval + validation |
| Deliverable Package | `deliverable-package/` | Logical package descriptor (no zip/render) |
| Health Monitor | `workflow-health-monitor/` | Kernel health probes |
| Minimal CW Foundation | `src/creator-workflow/` | Step catalog (Sprint 16 scaffolding) |

## Non-goals

No Timeline Editing, Video Effects, Rendering Engine, Marketplace, Publishing, or AI Editing.

## Verification

| Check | Command |
|-------|---------|
| TypeScript | `npm run typecheck` |
| Lint | `npm run lint` |
| Unit | `npm test` (includes `tests/unit/*workflow*`) |
| Integration | `npm run verify:integration` |
| Workflow | `npm run verify:workflow` |
| End-to-end | `npm run verify:e2e-workflow` |
| Architecture | `npm run verify:architecture` |
| Full | `npm run verify` |
