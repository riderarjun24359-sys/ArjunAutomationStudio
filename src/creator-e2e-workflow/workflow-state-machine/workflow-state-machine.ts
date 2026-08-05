import type { CreatorWorkflowStepId } from "../../creator-workflow/types.js";
import type { WorkflowDefinition } from "../workflow-definition/workflow-definition.js";
import type {
  StepRunRecord,
  StepRunStatus,
  WorkflowRunStatus,
} from "../types.js";

export interface WorkflowStateSnapshot {
  readonly runId: string;
  readonly status: WorkflowRunStatus;
  readonly currentStepId?: CreatorWorkflowStepId;
  readonly steps: readonly StepRunRecord[];
  readonly blockedReason?: string;
  readonly error?: string;
}

export interface WorkflowStateMachine {
  readonly runId: string;
  snapshot(): WorkflowStateSnapshot;
  start(): void;
  beginStep(stepId: CreatorWorkflowStepId): void;
  completeStep(
    stepId: CreatorWorkflowStepId,
    output?: Readonly<Record<string, unknown>>,
  ): void;
  failStep(stepId: CreatorWorkflowStepId, error: string): void;
  blockStep(stepId: CreatorWorkflowStepId, reason: string): void;
  markCompleted(): void;
  canEnter(stepId: CreatorWorkflowStepId): { ok: boolean; reason?: string };
  getStep(stepId: CreatorWorkflowStepId): StepRunRecord | undefined;
}

/**
 * Workflow State Machine — run + per-step status with ordered guards.
 */
export function createWorkflowStateMachine(deps: {
  runId: string;
  definition: WorkflowDefinition;
}): WorkflowStateMachine {
  const { runId, definition } = deps;

  let status: WorkflowRunStatus = "idle";
  let currentStepId: CreatorWorkflowStepId | undefined;
  let blockedReason: string | undefined;
  let error: string | undefined;

  const steps = new Map<CreatorWorkflowStepId, StepRunRecord>();
  for (const id of definition.steps) {
    steps.set(id, Object.freeze({ stepId: id, status: "pending" as const }));
  }

  function setStep(
    stepId: CreatorWorkflowStepId,
    patch: Partial<Omit<StepRunRecord, "stepId">>,
  ): StepRunRecord {
    const existing = steps.get(stepId);
    if (!existing) {
      throw new Error(`Unknown workflow step: ${stepId}`);
    }
    const next: StepRunRecord = Object.freeze({
      stepId,
      status: (patch.status ?? existing.status) as StepRunStatus,
      ...(patch.startedAt !== undefined
        ? { startedAt: patch.startedAt }
        : existing.startedAt !== undefined
          ? { startedAt: existing.startedAt }
          : {}),
      ...(patch.completedAt !== undefined
        ? { completedAt: patch.completedAt }
        : existing.completedAt !== undefined
          ? { completedAt: existing.completedAt }
          : {}),
      ...(patch.error !== undefined
        ? { error: patch.error }
        : existing.error !== undefined
          ? { error: existing.error }
          : {}),
      ...(patch.blockedReason !== undefined
        ? { blockedReason: patch.blockedReason }
        : existing.blockedReason !== undefined
          ? { blockedReason: existing.blockedReason }
          : {}),
      ...(patch.output !== undefined
        ? { output: patch.output }
        : existing.output !== undefined
          ? { output: existing.output }
          : {}),
    });
    steps.set(stepId, next);
    return next;
  }

  return {
    runId,

    snapshot() {
      return Object.freeze({
        runId,
        status,
        ...(currentStepId !== undefined ? { currentStepId } : {}),
        steps: Object.freeze(
          definition.steps.map((id) => steps.get(id)!),
        ),
        ...(blockedReason !== undefined ? { blockedReason } : {}),
        ...(error !== undefined ? { error } : {}),
      });
    },

    start() {
      if (status !== "idle") {
        throw new Error(`Cannot start workflow from status: ${status}`);
      }
      status = "running";
    },

    beginStep(stepId) {
      const gate = this.canEnter(stepId);
      if (!gate.ok) {
        throw new Error(gate.reason ?? `Cannot enter step ${stepId}`);
      }
      if (status !== "running") {
        throw new Error(`Workflow is not running (status=${status})`);
      }
      currentStepId = stepId;
      setStep(stepId, { status: "running", startedAt: new Date() });
    },

    completeStep(stepId, output) {
      const step = steps.get(stepId);
      if (!step || step.status !== "running") {
        throw new Error(`Step ${stepId} is not running`);
      }
      setStep(stepId, {
        status: "completed",
        completedAt: new Date(),
        ...(output !== undefined ? { output } : {}),
      });
    },

    failStep(stepId, err) {
      setStep(stepId, {
        status: "failed",
        completedAt: new Date(),
        error: err,
      });
      status = "failed";
      error = err;
    },

    blockStep(stepId, reason) {
      setStep(stepId, {
        status: "blocked",
        completedAt: new Date(),
        blockedReason: reason,
      });
      status = "blocked";
      blockedReason = reason;
    },

    markCompleted() {
      if (status !== "running") {
        throw new Error(`Cannot complete workflow from status: ${status}`);
      }
      for (const id of definition.steps) {
        if (steps.get(id)?.status !== "completed") {
          throw new Error(`Step not completed: ${id}`);
        }
      }
      status = "completed";
      currentStepId = undefined;
    },

    canEnter(stepId) {
      if (!definition.steps.includes(stepId)) {
        return { ok: false, reason: `Unknown step: ${stepId}` };
      }
      if (status === "failed" || status === "blocked" || status === "completed") {
        return {
          ok: false,
          reason: `Workflow is ${status}`,
        };
      }
      if (status === "idle") {
        return { ok: false, reason: "Workflow has not been started" };
      }
      const current = steps.get(stepId);
      if (current && current.status !== "pending") {
        return {
          ok: false,
          reason: `Step ${stepId} already ${current.status}`,
        };
      }
      for (const req of definition.requires(stepId)) {
        const rec = steps.get(req);
        if (!rec || rec.status !== "completed") {
          return {
            ok: false,
            reason: `Prerequisite step not completed: ${req}`,
          };
        }
      }
      return { ok: true };
    },

    getStep(stepId) {
      return steps.get(stepId);
    },
  };
}
