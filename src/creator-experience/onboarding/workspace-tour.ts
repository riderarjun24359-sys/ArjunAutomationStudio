import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import {
  CEX_MODULE_IDS,
  type ExperienceAction,
  type TourDefinition,
  type TourStep,
} from "../types.js";

export interface WorkspaceTour {
  readonly moduleId: typeof CEX_MODULE_IDS.workspaceTour;
  definition(): TourDefinition;
  currentStep(): TourStep | undefined;
  start(): ExperienceAction;
  next(): ExperienceAction | undefined;
  skip(): ExperienceAction;
  isActive(): boolean;
  isComplete(): boolean;
}

const STEPS: readonly TourStep[] = Object.freeze([
  {
    id: "tour-shell",
    title: "Studio shell",
    body: "Navigation, workspaces, and commands live here — find everything fast.",
    targetHint: "shell.nav",
    order: 0,
    optional: true,
    skipLabel: "Skip tour",
  },
  {
    id: "tour-workspaces",
    title: "Workspaces",
    body: "Switch Video, Audio, and Design without losing project context.",
    targetHint: "shell.workspaces",
    order: 1,
    optional: true,
    skipLabel: "Skip tour",
  },
  {
    id: "tour-commands",
    title: "Command search",
    body: "Press the command palette anywhere — one search, every action.",
    targetHint: "shell.commands",
    order: 2,
    optional: true,
    skipLabel: "Skip tour",
  },
]);

export function createWorkspaceTour(deps: {
  events: EventBus;
}): WorkspaceTour {
  let active = false;
  let complete = false;
  let index = 0;

  const act = (
    kind: ExperienceAction["kind"],
    label: string,
  ): ExperienceAction => ({
    id: `tour-${kind}-${Date.now().toString(36)}`,
    kind,
    label,
    domain: "onboarding",
    sourceModule: CEX_MODULE_IDS.workspaceTour,
    estimatedClicksSaved: 2,
    createdAt: new Date(),
  });

  return {
    moduleId: CEX_MODULE_IDS.workspaceTour,
    definition() {
      return {
        id: "cex-workspace-tour",
        title: "Workspace tour",
        steps: STEPS,
        dismissible: true,
      };
    },
    currentStep() {
      if (!active || complete) return undefined;
      return STEPS[index];
    },
    start() {
      active = true;
      complete = false;
      index = 0;
      deps.events.publish("creator-experience.tour.started", {
        tourId: "cex-workspace-tour",
      });
      return act("open_tour", "Start workspace tour");
    },
    next() {
      if (!active || complete) return undefined;
      if (index >= STEPS.length - 1) {
        active = false;
        complete = true;
        deps.events.publish("creator-experience.tour.completed", {});
        return act("acknowledge_success", "Finish tour");
      }
      index += 1;
      deps.events.publish("creator-experience.tour.step", { index });
      return act("navigate", "Next tour step");
    },
    skip() {
      active = false;
      complete = true;
      deps.events.publish("creator-experience.tour.skipped", {});
      return act("dismiss_tip", "Skip workspace tour");
    },
    isActive() {
      return active;
    },
    isComplete() {
      return complete;
    },
  };
}
