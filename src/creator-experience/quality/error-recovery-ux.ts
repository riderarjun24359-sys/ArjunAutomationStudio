import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import {
  CEX_MODULE_IDS,
  type ErrorRecoverySpec,
  type ExperienceAction,
} from "../types.js";

export interface ErrorRecoveryUx {
  readonly moduleId: typeof CEX_MODULE_IDS.errorRecovery;
  catalog(): readonly ErrorRecoverySpec[];
  forCode(errorCode: string): ErrorRecoverySpec;
  recover(errorCode: string): ExperienceAction;
}

const SPECS: readonly ErrorRecoverySpec[] = Object.freeze([
  {
    id: "err-import",
    errorCode: "import_failed",
    userMessage: "Import did not finish. Your project is unchanged.",
    recoveryActions: ["Retry import", "Choose different files", "Open help"],
    recoverable: true,
  },
  {
    id: "err-export",
    errorCode: "export_failed",
    userMessage: "Export stopped early. You can retry without redoing setup.",
    recoveryActions: ["Retry export", "Open deliverable wizard", "Save project"],
    recoverable: true,
  },
  {
    id: "err-autosave",
    errorCode: "autosave_conflict",
    userMessage: "A newer session exists. Choose which version to keep.",
    recoveryActions: ["Keep current", "Restore previous", "Compare"],
    recoverable: true,
  },
  {
    id: "err-unknown",
    errorCode: "unknown",
    userMessage: "Something went wrong. You can continue working safely.",
    recoveryActions: ["Dismiss", "Report feedback", "Open help"],
    recoverable: true,
  },
]);

export function createErrorRecoveryUx(deps: {
  events: EventBus;
}): ErrorRecoveryUx {
  return {
    moduleId: CEX_MODULE_IDS.errorRecovery,
    catalog() {
      return SPECS;
    },
    forCode(errorCode) {
      return SPECS.find((s) => s.errorCode === errorCode) ?? SPECS[SPECS.length - 1]!;
    },
    recover(errorCode) {
      const spec = this.forCode(errorCode);
      deps.events.publish("creator-experience.error.recover", { errorCode });
      return {
        id: `recover-${errorCode}`,
        kind: "recover_error",
        label: spec.recoveryActions[0] ?? "Recover",
        domain: "quality",
        sourceModule: CEX_MODULE_IDS.errorRecovery,
        estimatedClicksSaved: 2,
        createdAt: new Date(),
        payload: { errorCode, recoverable: spec.recoverable },
      };
    },
  };
}
