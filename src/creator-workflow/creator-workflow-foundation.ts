import type { EventBus } from "../kernel/event-bus/event-bus.js";
import type { StudioKernel } from "../kernel/studio-kernel.js";
import { createStudioKernel } from "../kernel/studio-kernel.js";
import {
  createStepCatalog,
  type StepCatalog,
} from "./step-catalog/step-catalog.js";
import {
  CREATOR_WORKFLOW_SERVICE_IDS,
  CREATOR_WORKFLOW_VERSION,
  type CreatorWorkflowLifecycle,
} from "./types.js";

export interface CreatorWorkflowFoundationOptions {
  readonly kernel?: StudioKernel;
  readonly seedDefaults?: boolean;
}

export interface CreatorWorkflowFoundation {
  readonly version: string;
  readonly lifecycle: CreatorWorkflowLifecycle;
  readonly kernel: StudioKernel;
  readonly stepCatalog: StepCatalog;
  boot(): void;
  shutdown(reason?: string): void;
}

/**
 * Minimal Creator Workflow Foundation (Sprint 16 scaffolding).
 * Provides step catalog only — orchestration lives in Sprint 17 e2e package.
 */
export function createCreatorWorkflowFoundation(
  options: CreatorWorkflowFoundationOptions = {},
): CreatorWorkflowFoundation {
  const seedDefaults = options.seedDefaults !== false;
  const ownsKernel = options.kernel === undefined;
  const kernel = options.kernel ?? createStudioKernel();
  const events: EventBus = kernel.events;
  const stepCatalog = createStepCatalog();

  let lifecycle: CreatorWorkflowLifecycle = "created";

  const foundation: CreatorWorkflowFoundation = {
    version: CREATOR_WORKFLOW_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    stepCatalog,

    boot() {
      if (lifecycle === "booted") {
        throw new Error("Creator Workflow Foundation already booted");
      }
      if (lifecycle === "shutdown") {
        throw new Error(
          "Creator Workflow Foundation has been shut down; create a new instance",
        );
      }

      if (kernel.lifecycle === "created") {
        kernel.boot();
      } else if (kernel.lifecycle === "shutdown") {
        throw new Error(
          "Cannot boot creator workflow foundation against a shut-down kernel",
        );
      }

      if (!kernel.services.has(CREATOR_WORKFLOW_SERVICE_IDS.foundation)) {
        kernel.services.register({
          id: CREATOR_WORKFLOW_SERVICE_IDS.foundation,
          factory: () => foundation,
          singleton: true,
        });
        events.publish("service.registered", {
          serviceId: CREATOR_WORKFLOW_SERVICE_IDS.foundation,
        });
      }
      if (!kernel.services.has(CREATOR_WORKFLOW_SERVICE_IDS.stepCatalog)) {
        kernel.services.register({
          id: CREATOR_WORKFLOW_SERVICE_IDS.stepCatalog,
          factory: () => stepCatalog,
          singleton: true,
        });
        events.publish("service.registered", {
          serviceId: CREATOR_WORKFLOW_SERVICE_IDS.stepCatalog,
        });
      }

      if (seedDefaults) {
        if (!kernel.featureFlags.has("creator-workflow.foundation")) {
          kernel.featureFlags.define({
            key: "creator-workflow.foundation",
            description:
              "Minimal Creator Workflow Foundation (Sprint 16 scaffolding) enabled",
            defaultEnabled: true,
          });
        }
      }

      lifecycle = "booted";
      events.publish("creator-workflow.booted", {
        version: CREATOR_WORKFLOW_VERSION,
      });
    },

    shutdown(reason) {
      if (lifecycle !== "booted") {
        throw new Error("Creator Workflow Foundation is not booted");
      }
      events.publish(
        "creator-workflow.shutdown",
        reason ? { reason } : {},
      );
      lifecycle = "shutdown";
      if (ownsKernel && kernel.lifecycle === "booted") {
        kernel.shutdown(reason);
      }
    },
  };

  return foundation;
}
