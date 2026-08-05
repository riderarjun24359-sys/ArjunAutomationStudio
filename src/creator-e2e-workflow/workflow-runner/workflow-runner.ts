import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { CreatorWorkflowStepId } from "../../creator-workflow/types.js";
import {
  STEP_HANDLERS,
  type StepHandlerDeps,
} from "../step-handlers/index.js";
import type {
  WorkflowRunContext,
  WorkflowStartInput,
} from "../types.js";
import type { WorkflowDefinition } from "../workflow-definition/workflow-definition.js";
import {
  createWorkflowStateMachine,
  type WorkflowStateMachine,
  type WorkflowStateSnapshot,
} from "../workflow-state-machine/workflow-state-machine.js";

export interface WorkflowRun {
  readonly runId: string;
  readonly input: WorkflowStartInput;
  readonly context: WorkflowRunContext;
  readonly machine: WorkflowStateMachine;
}

export interface WorkflowRunner {
  start(input: WorkflowStartInput): WorkflowRun;
  getRun(runId: string): WorkflowRun | undefined;
  advance(runId: string): WorkflowStateSnapshot;
  runToCompletion(runId: string): WorkflowStateSnapshot;
  runAll(input: WorkflowStartInput): {
    run: WorkflowRun;
    snapshot: WorkflowStateSnapshot;
  };
  snapshot(runId: string): WorkflowStateSnapshot | undefined;
  clear(): void;
}

let runSeq = 0;

/**
 * Workflow Runner — orchestrates ordered step handlers against foundations.
 */
export function createWorkflowRunner(deps: {
  events: EventBus;
  definition: WorkflowDefinition;
  stepDeps: StepHandlerDeps;
}): WorkflowRunner {
  const { events, definition, stepDeps } = deps;
  const runs = new Map<string, WorkflowRun>();

  function createContext(input: WorkflowStartInput, runId: string): WorkflowRunContext {
    return {
      runId,
      assetIds: [],
      mediaIds: [],
      importJobIds: [],
      taskIds: [],
      validationOk: false,
      validationResults: {},
      input,
    };
  }

  function executeCurrentStep(run: WorkflowRun): void {
    const snap = run.machine.snapshot();
    if (snap.status !== "running") {
      return;
    }

    const nextStep = definition.steps.find((id) => {
      const rec = run.machine.getStep(id);
      return rec?.status === "pending";
    });

    if (!nextStep) {
      run.machine.markCompleted();
      events.publish("creator-e2e.workflow.completed", {
        runId: run.runId,
        projectId: run.context.projectId ?? run.input.projectId,
      });
      return;
    }

    const gate = run.machine.canEnter(nextStep);
    if (!gate.ok) {
      run.machine.failStep(
        nextStep,
        gate.reason ?? `Cannot enter step ${nextStep}`,
      );
      events.publish("creator-e2e.workflow.failed", {
        runId: run.runId,
        stepId: nextStep,
        error: gate.reason ?? "guard failed",
      });
      return;
    }

    run.machine.beginStep(nextStep);
    events.publish("creator-e2e.workflow.step-started", {
      runId: run.runId,
      stepId: nextStep,
    });

    const handler = STEP_HANDLERS[nextStep];
    let outcome;
    try {
      outcome = handler(run.context, stepDeps);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      run.machine.failStep(nextStep, message);
      events.publish("creator-e2e.workflow.failed", {
        runId: run.runId,
        stepId: nextStep,
        error: message,
      });
      return;
    }

    if (outcome.kind === "ok") {
      run.machine.completeStep(nextStep, outcome.output);
      events.publish("creator-e2e.workflow.step-completed", {
        runId: run.runId,
        stepId: nextStep,
      });
      return;
    }

    if (outcome.kind === "blocked") {
      run.context.blockedReason = outcome.reason;
      run.machine.blockStep(nextStep, outcome.reason);
      events.publish("creator-e2e.workflow.blocked", {
        runId: run.runId,
        stepId: nextStep,
        reason: outcome.reason,
      });
      return;
    }

    run.machine.failStep(nextStep, outcome.error);
    events.publish("creator-e2e.workflow.failed", {
      runId: run.runId,
      stepId: nextStep,
      error: outcome.error,
    });
  }

  return {
    start(input) {
      const runId = input.runId ?? `run_${++runSeq}`;
      if (runs.has(runId)) {
        throw new Error(`Workflow run already exists: ${runId}`);
      }
      const machine = createWorkflowStateMachine({ runId, definition });
      const context = createContext(input, runId);
      const run: WorkflowRun = { runId, input, context, machine };
      runs.set(runId, run);
      machine.start();
      events.publish("creator-e2e.workflow.started", {
        runId,
        projectId: input.projectId,
      });
      return run;
    },

    getRun(runId) {
      return runs.get(runId);
    },

    advance(runId) {
      const run = runs.get(runId);
      if (!run) {
        throw new Error(`Unknown workflow run: ${runId}`);
      }
      executeCurrentStep(run);
      return run.machine.snapshot();
    },

    runToCompletion(runId) {
      const run = runs.get(runId);
      if (!run) {
        throw new Error(`Unknown workflow run: ${runId}`);
      }
      let guard = 0;
      while (run.machine.snapshot().status === "running" && guard < 32) {
        executeCurrentStep(run);
        guard += 1;
      }
      return run.machine.snapshot();
    },

    runAll(input) {
      const run = this.start(input);
      const snapshot = this.runToCompletion(run.runId);
      return { run, snapshot };
    },

    snapshot(runId) {
      return runs.get(runId)?.machine.snapshot();
    },

    clear() {
      runs.clear();
    },
  };
}

export function listCompletedStepIds(
  snapshot: WorkflowStateSnapshot,
): CreatorWorkflowStepId[] {
  return snapshot.steps
    .filter((s) => s.status === "completed")
    .map((s) => s.stepId);
}
