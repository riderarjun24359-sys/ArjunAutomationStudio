import type { CollaborationFoundation } from "../../collaboration/collaboration-foundation.js";
import type { MediaEngine } from "../../media-engine/media-engine.js";
import type { ProjectAssetFoundation } from "../../project-asset-foundation/foundation.js";
import type { StudioShell } from "../../workspace/studio-shell.js";
import type { DeliverablePackageStore } from "../deliverable-package/deliverable-package.js";
import type { ReviewReadiness } from "../review-readiness/review-readiness.js";
import type { WorkQueue } from "../work-queue/work-queue.js";
import type { WorkflowRunContext } from "../types.js";

export interface StepHandlerDeps {
  readonly foundation: ProjectAssetFoundation;
  readonly mediaEngine: MediaEngine;
  readonly collaboration: CollaborationFoundation;
  readonly workQueue: WorkQueue;
  readonly packages: DeliverablePackageStore;
  readonly reviewReadiness: ReviewReadiness;
  readonly shell?: StudioShell;
}

export type StepOutcome =
  | { readonly kind: "ok"; readonly output?: Readonly<Record<string, unknown>> }
  | { readonly kind: "blocked"; readonly reason: string }
  | { readonly kind: "failed"; readonly error: string };

export type StepHandler = (
  ctx: WorkflowRunContext,
  deps: StepHandlerDeps,
) => StepOutcome;
