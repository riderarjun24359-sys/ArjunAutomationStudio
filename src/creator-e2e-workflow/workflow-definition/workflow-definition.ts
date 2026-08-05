import {
  CREATOR_WORKFLOW_STEP_IDS,
  type CreatorWorkflowStepId,
  type StepCatalog,
} from "../../creator-workflow/index.js";

export interface WorkflowDefinition {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly steps: readonly CreatorWorkflowStepId[];
  next(current: CreatorWorkflowStepId): CreatorWorkflowStepId | undefined;
  previous(current: CreatorWorkflowStepId): CreatorWorkflowStepId | undefined;
  isFirst(step: CreatorWorkflowStepId): boolean;
  isLast(step: CreatorWorkflowStepId): boolean;
  requires(step: CreatorWorkflowStepId): readonly CreatorWorkflowStepId[];
}

/**
 * Workflow Definition — ordered creator delivery steps (Sprint 17).
 */
export function createWorkflowDefinition(
  stepCatalog: StepCatalog,
): WorkflowDefinition {
  const steps = stepCatalog.orderedIds();

  return {
    id: "creator-delivery-e2e",
    name: "Creator Delivery End-to-End",
    version: "1.0.0",
    steps,

    next(current) {
      const i = steps.indexOf(current);
      if (i < 0 || i >= steps.length - 1) return undefined;
      return steps[i + 1];
    },

    previous(current) {
      const i = steps.indexOf(current);
      if (i <= 0) return undefined;
      return steps[i - 1];
    },

    isFirst(step) {
      return steps[0] === step;
    },

    isLast(step) {
      return steps[steps.length - 1] === step;
    },

    requires(step) {
      const i = steps.indexOf(step);
      if (i <= 0) return Object.freeze([]);
      return Object.freeze(steps.slice(0, i));
    },
  };
}

export function assertCanonicalStepOrder(
  steps: readonly CreatorWorkflowStepId[],
): void {
  if (steps.length !== CREATOR_WORKFLOW_STEP_IDS.length) {
    throw new Error("Workflow step count mismatch");
  }
  for (let i = 0; i < steps.length; i++) {
    if (steps[i] !== CREATOR_WORKFLOW_STEP_IDS[i]) {
      throw new Error(
        `Workflow step order mismatch at ${i}: expected ${CREATOR_WORKFLOW_STEP_IDS[i]}, got ${steps[i]}`,
      );
    }
  }
}
