/**
 * Minimal Creator Workflow Foundation types (Sprint 16 scaffolding).
 * Sprint 16 was absent — this package provides only what Sprint 17 orchestration needs.
 */

export type CreatorWorkflowLifecycle = "created" | "booted" | "shutdown";

export const CREATOR_WORKFLOW_VERSION = "0.1.0";

export const CREATOR_WORKFLOW_SERVICE_IDS = {
  foundation: "creator-workflow.foundation",
  stepCatalog: "creator-workflow.step-catalog",
} as const;

/** Canonical ordered step ids for the creator delivery journey. */
export const CREATOR_WORKFLOW_STEP_IDS = [
  "create-project",
  "import-media",
  "validate-media",
  "organize-assets",
  "create-work-queue",
  "assign-tasks",
  "review-readiness",
  "generate-deliverable",
  "export-package",
  "archive-project",
] as const;

export type CreatorWorkflowStepId =
  (typeof CREATOR_WORKFLOW_STEP_IDS)[number];

export interface CreatorWorkflowStepDefinition {
  readonly id: CreatorWorkflowStepId;
  readonly index: number;
  readonly name: string;
  readonly description: string;
}
