import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import { CEX_MODULE_IDS, type ExperienceAction } from "../types.js";

export type WizardStepId =
  | "format"
  | "quality"
  | "destination"
  | "review"
  | "export";

export interface DeliverableWizardState {
  readonly projectId: string;
  readonly stepIndex: number;
  readonly steps: readonly WizardStepId[];
  readonly selections: Readonly<Record<string, string>>;
  readonly complete: boolean;
}

export interface DeliverableWizard {
  readonly moduleId: typeof CEX_MODULE_IDS.deliverableWizard;
  start(projectId: string): ExperienceAction;
  select(key: string, value: string): ExperienceAction;
  next(): ExperienceAction | undefined;
  state(): DeliverableWizardState | undefined;
  finish(): ExperienceAction | undefined;
}

const STEPS: readonly WizardStepId[] = Object.freeze([
  "format",
  "quality",
  "destination",
  "review",
  "export",
]);

export function createDeliverableWizard(deps: {
  events: EventBus;
}): DeliverableWizard {
  let current: DeliverableWizardState | undefined;

  return {
    moduleId: CEX_MODULE_IDS.deliverableWizard,
    start(projectId) {
      current = {
        projectId,
        stepIndex: 0,
        steps: STEPS,
        selections: Object.freeze({}),
        complete: false,
      };
      deps.events.publish("creator-experience.wizard.started", { projectId });
      return {
        id: `wiz-start-${projectId}`,
        kind: "wizard_step",
        label: "Start deliverable wizard",
        domain: "workflow",
        sourceModule: CEX_MODULE_IDS.deliverableWizard,
        estimatedClicksSaved: 6,
        createdAt: new Date(),
      };
    },
    select(key, value) {
      if (!current) {
        return {
          id: "wiz-noop",
          kind: "wizard_step",
          label: "Wizard inactive",
          domain: "workflow",
          sourceModule: CEX_MODULE_IDS.deliverableWizard,
          estimatedClicksSaved: 0,
          createdAt: new Date(),
        };
      }
      current = {
        ...current,
        selections: Object.freeze({ ...current.selections, [key]: value }),
      };
      return {
        id: `wiz-sel-${key}`,
        kind: "wizard_step",
        label: `Select ${key}`,
        domain: "workflow",
        sourceModule: CEX_MODULE_IDS.deliverableWizard,
        estimatedClicksSaved: 1,
        createdAt: new Date(),
        payload: { key, value },
      };
    },
    next() {
      if (!current || current.complete) return undefined;
      if (current.stepIndex >= STEPS.length - 1) return this.finish();
      current = { ...current, stepIndex: current.stepIndex + 1 };
      const step = STEPS[current.stepIndex] ?? "export";
      deps.events.publish("creator-experience.wizard.step", {
        step,
      });
      return {
        id: `wiz-next-${current.stepIndex}`,
        kind: "wizard_step",
        label: "Next wizard step",
        domain: "workflow",
        sourceModule: CEX_MODULE_IDS.deliverableWizard,
        estimatedClicksSaved: 1,
        createdAt: new Date(),
      };
    },
    state() {
      return current;
    },
    finish() {
      if (!current) return undefined;
      current = { ...current, complete: true, stepIndex: STEPS.length - 1 };
      deps.events.publish("creator-experience.wizard.completed", {
        projectId: current.projectId,
      });
      return {
        id: `wiz-done-${current.projectId}`,
        kind: "acknowledge_success",
        label: "Deliverable ready",
        domain: "workflow",
        sourceModule: CEX_MODULE_IDS.deliverableWizard,
        estimatedClicksSaved: 4,
        createdAt: new Date(),
      };
    },
  };
}
