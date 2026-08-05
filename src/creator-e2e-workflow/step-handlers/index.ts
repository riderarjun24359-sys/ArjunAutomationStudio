import type { CreatorWorkflowStepId } from "../../creator-workflow/types.js";
import { handleArchiveProject } from "./archive-project.js";
import { handleAssignTasks } from "./assign-tasks.js";
import { handleCreateProject } from "./create-project.js";
import { handleCreateWorkQueue } from "./create-work-queue.js";
import { handleExportPackage } from "./export-package.js";
import { handleGenerateDeliverable } from "./generate-deliverable.js";
import { handleImportMedia } from "./import-media.js";
import { handleOrganizeAssets } from "./organize-assets.js";
import { handleReviewReadiness } from "./review-readiness-step.js";
import type { StepHandler } from "./step-context.js";
import { handleValidateMedia } from "./validate-media.js";

export type { StepHandler, StepHandlerDeps, StepOutcome } from "./step-context.js";

export const STEP_HANDLERS: Record<CreatorWorkflowStepId, StepHandler> = {
  "create-project": handleCreateProject,
  "import-media": handleImportMedia,
  "validate-media": handleValidateMedia,
  "organize-assets": handleOrganizeAssets,
  "create-work-queue": handleCreateWorkQueue,
  "assign-tasks": handleAssignTasks,
  "review-readiness": handleReviewReadiness,
  "generate-deliverable": handleGenerateDeliverable,
  "export-package": handleExportPackage,
  "archive-project": handleArchiveProject,
};
