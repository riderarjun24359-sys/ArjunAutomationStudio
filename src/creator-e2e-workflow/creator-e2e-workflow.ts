import type { CollaborationFoundation } from "../collaboration/collaboration-foundation.js";
import { createCollaborationFoundation } from "../collaboration/collaboration-foundation.js";
import type { CreatorWorkflowFoundation } from "../creator-workflow/creator-workflow-foundation.js";
import { createCreatorWorkflowFoundation } from "../creator-workflow/creator-workflow-foundation.js";
import type { EventBus } from "../kernel/event-bus/event-bus.js";
import type { StudioKernel } from "../kernel/studio-kernel.js";
import type { MediaEngine } from "../media-engine/media-engine.js";
import { createMediaEngine } from "../media-engine/media-engine.js";
import type { ProjectAssetFoundation } from "../project-asset-foundation/foundation.js";
import { createProjectAssetFoundation } from "../project-asset-foundation/foundation.js";
import type { StudioShell } from "../workspace/studio-shell.js";
import { createStudioShell } from "../workspace/studio-shell.js";
import {
  createDeliverablePackageStore,
  type DeliverablePackageStore,
} from "./deliverable-package/deliverable-package.js";
import {
  createReviewReadiness,
  type ReviewReadiness,
} from "./review-readiness/review-readiness.js";
import {
  CREATOR_E2E_SERVICE_IDS,
  CREATOR_E2E_VERSION,
  type CreatorE2ELifecycle,
} from "./types.js";
import {
  createWorkQueue,
  type WorkQueue,
} from "./work-queue/work-queue.js";
import {
  assertCanonicalStepOrder,
  createWorkflowDefinition,
  type WorkflowDefinition,
} from "./workflow-definition/workflow-definition.js";
import {
  createCreatorE2EHealthMonitor,
  type CreatorE2EHealthMonitor,
} from "./workflow-health-monitor/workflow-health-monitor.js";
import {
  createWorkflowRunner,
  type WorkflowRunner,
} from "./workflow-runner/workflow-runner.js";

export interface CreatorE2EWorkflowOptions {
  readonly kernel?: StudioKernel;
  readonly shell?: StudioShell;
  readonly foundation?: ProjectAssetFoundation;
  readonly mediaEngine?: MediaEngine;
  readonly collaboration?: CollaborationFoundation;
  readonly creatorWorkflow?: CreatorWorkflowFoundation;
  readonly seedDefaults?: boolean;
}

export interface CreatorE2EWorkflow {
  readonly version: string;
  readonly lifecycle: CreatorE2ELifecycle;
  readonly kernel: StudioKernel;
  readonly shell: StudioShell;
  readonly foundation: ProjectAssetFoundation;
  readonly mediaEngine: MediaEngine;
  readonly collaboration: CollaborationFoundation;
  readonly creatorWorkflow: CreatorWorkflowFoundation;
  readonly definition: WorkflowDefinition;
  readonly runner: WorkflowRunner;
  readonly workQueue: WorkQueue;
  readonly packages: DeliverablePackageStore;
  readonly reviewReadiness: ReviewReadiness;
  readonly healthMonitor: CreatorE2EHealthMonitor;
  boot(): void;
  shutdown(reason?: string): void;
}

/**
 * Creator E2E Workflow — composition root for Sprint 17 orchestration.
 * Boots kernel + workspace + project-asset + media-engine + collaboration
 * + minimal creator-workflow foundation, then wires the 10-step runner.
 */
export function createCreatorE2EWorkflow(
  options: CreatorE2EWorkflowOptions = {},
): CreatorE2EWorkflow {
  const seedDefaults = options.seedDefaults !== false;

  const shell =
    options.shell ??
    createStudioShell({
      ...(options.kernel !== undefined ? { kernel: options.kernel } : {}),
      seedDefaults,
    });
  const kernel = shell.kernel;

  const foundation =
    options.foundation ??
    createProjectAssetFoundation({ shell, seedDefaults });

  const mediaEngine =
    options.mediaEngine ??
    createMediaEngine({ kernel, foundation, seedDefaults });

  const collaboration =
    options.collaboration ??
    createCollaborationFoundation({ shell, seedDefaults });

  const creatorWorkflow =
    options.creatorWorkflow ??
    createCreatorWorkflowFoundation({ kernel, seedDefaults });

  const events: EventBus = kernel.events;
  const definition = createWorkflowDefinition(creatorWorkflow.stepCatalog);
  assertCanonicalStepOrder(definition.steps);

  const workQueue = createWorkQueue({ events });
  const reviewReadiness = createReviewReadiness({ collaboration });
  const packages = createDeliverablePackageStore({
    events,
    foundation,
    mediaEngine,
    collaboration,
  });

  const runner = createWorkflowRunner({
    events,
    definition,
    stepDeps: {
      foundation,
      mediaEngine,
      collaboration,
      workQueue,
      packages,
      reviewReadiness,
      shell,
    },
  });

  let lifecycle: CreatorE2ELifecycle = "created";

  const healthMonitor = createCreatorE2EHealthMonitor({
    kernelHealth: kernel.health,
    lifecycle: () => lifecycle,
    runner,
    workQueue,
  });

  const workflow: CreatorE2EWorkflow = {
    version: CREATOR_E2E_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    shell,
    foundation,
    mediaEngine,
    collaboration,
    creatorWorkflow,
    definition,
    runner,
    workQueue,
    packages,
    reviewReadiness,
    healthMonitor,

    boot() {
      if (lifecycle === "booted") {
        throw new Error("Creator E2E Workflow already booted");
      }
      if (lifecycle === "shutdown") {
        throw new Error(
          "Creator E2E Workflow has been shut down; create a new instance",
        );
      }

      if (shell.lifecycle === "created") {
        shell.boot();
      }
      if (foundation.lifecycle === "created") {
        foundation.boot();
      }
      if (mediaEngine.lifecycle === "created") {
        mediaEngine.boot();
      }
      if (collaboration.lifecycle === "created") {
        collaboration.boot();
      }
      if (creatorWorkflow.lifecycle === "created") {
        creatorWorkflow.boot();
      }

      registerServices(kernel, workflow);
      healthMonitor.registerProbes();

      if (seedDefaults) {
        seedE2EDefaults(kernel);
      }

      lifecycle = "booted";
      events.publish("creator-e2e.booted", {
        version: CREATOR_E2E_VERSION,
      });
    },

    shutdown(reason) {
      if (lifecycle !== "booted") {
        throw new Error("Creator E2E Workflow is not booted");
      }
      events.publish("creator-e2e.shutdown", reason ? { reason } : {});
      runner.clear();
      workQueue.clear();
      packages.clear();
      lifecycle = "shutdown";
      if (creatorWorkflow.lifecycle === "booted") {
        creatorWorkflow.shutdown(reason);
      }
      if (collaboration.lifecycle === "booted") {
        collaboration.shutdown(reason);
      }
      if (mediaEngine.lifecycle === "booted") {
        mediaEngine.shutdown(reason);
      }
      if (foundation.lifecycle === "booted") {
        foundation.shutdown(reason);
      }
      if (shell.lifecycle === "booted") {
        shell.shutdown(reason);
      }
    },
  };

  return workflow;
}

function registerServices(
  kernel: StudioKernel,
  workflow: CreatorE2EWorkflow,
): void {
  const registrations: Array<[string, () => unknown]> = [
    [CREATOR_E2E_SERVICE_IDS.workflow, () => workflow],
    [CREATOR_E2E_SERVICE_IDS.runner, () => workflow.runner],
    [CREATOR_E2E_SERVICE_IDS.workQueue, () => workflow.workQueue],
    [CREATOR_E2E_SERVICE_IDS.packages, () => workflow.packages],
    [CREATOR_E2E_SERVICE_IDS.reviewReadiness, () => workflow.reviewReadiness],
    [CREATOR_E2E_SERVICE_IDS.health, () => workflow.healthMonitor],
  ];

  for (const [id, factory] of registrations) {
    if (!kernel.services.has(id)) {
      kernel.services.register({ id, factory, singleton: true });
      kernel.events.publish("service.registered", { serviceId: id });
    }
  }
}

function seedE2EDefaults(kernel: StudioKernel): void {
  if (!kernel.featureFlags.has("creator-e2e.workflow")) {
    kernel.featureFlags.define({
      key: "creator-e2e.workflow",
      description:
        "End-to-end Creator Delivery Workflow orchestration (Sprint 17)",
      defaultEnabled: true,
    });
  }

  const m0 = kernel.modules.get("M0");
  if (
    m0 &&
    !m0.capabilities.some((c) => c.id === "e2e-creator-workflow")
  ) {
    // Module definitions are frozen at seed time; capability is documented via flag + services.
  }
}
