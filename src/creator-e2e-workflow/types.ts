import type { CreatorWorkflowStepId } from "../creator-workflow/types.js";

export type CreatorE2ELifecycle = "created" | "booted" | "shutdown";

export const CREATOR_E2E_VERSION = "0.1.0";

export const CREATOR_E2E_SERVICE_IDS = {
  workflow: "creator-e2e.workflow",
  runner: "creator-e2e.runner",
  workQueue: "creator-e2e.work-queue",
  packages: "creator-e2e.packages",
  reviewReadiness: "creator-e2e.review-readiness",
  health: "creator-e2e.health",
} as const;

export type WorkflowRunStatus =
  | "idle"
  | "running"
  | "completed"
  | "failed"
  | "blocked";

export type StepRunStatus =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "blocked"
  | "skipped";

export interface StepRunRecord {
  readonly stepId: CreatorWorkflowStepId;
  readonly status: StepRunStatus;
  readonly startedAt?: Date;
  readonly completedAt?: Date;
  readonly error?: string;
  readonly blockedReason?: string;
  readonly output?: Readonly<Record<string, unknown>>;
}

export interface MediaImportSpec {
  readonly assetId: string;
  readonly mediaId: string;
  readonly name: string;
  readonly kind?: "video" | "audio" | "image" | "generic";
  readonly formatId?: string;
  readonly codecId?: string;
  readonly uri: string;
  readonly width?: number;
  readonly height?: number;
  readonly sourceRef?: string;
}

export interface TaskAssignSpec {
  readonly title: string;
  readonly assigneeId: string;
  readonly createdBy: string;
  readonly description?: string;
}

export interface WorkflowStartInput {
  readonly runId?: string;
  readonly projectId: string;
  readonly projectName: string;
  readonly ownerId?: string;
  readonly workspaceId?: string;
  readonly media: readonly MediaImportSpec[];
  readonly organizeFolderName?: string;
  readonly tags?: readonly string[];
  readonly tasks?: readonly TaskAssignSpec[];
  readonly review?: {
    readonly openedBy: string;
    readonly reviewerId: string;
    readonly autoApprove?: boolean;
  };
  readonly archiveBy?: string;
  /** When true, validation failure blocks the run instead of failing hard. */
  readonly blockOnValidationFailure?: boolean;
  /** Skip auto-approval so review-readiness can block (test / control). */
  readonly requireApproval?: boolean;
}

export interface WorkflowRunContext {
  readonly runId: string;
  projectId?: string;
  workspaceId?: string;
  assetIds: string[];
  mediaIds: string[];
  folderId?: string;
  importJobIds: string[];
  workQueueId?: string;
  taskIds: string[];
  reviewSessionId?: string;
  approvalId?: string;
  validationOk: boolean;
  validationResults: Record<string, { ok: boolean; issues: readonly string[] }>;
  packageId?: string;
  exportJobId?: string;
  archiveRecordId?: string;
  blockedReason?: string;
  readonly input: WorkflowStartInput;
}

export interface DeliverablePackageDescriptor {
  readonly id: string;
  readonly projectId: string;
  readonly runId: string;
  readonly createdAt: Date;
  readonly assets: readonly {
    readonly assetId: string;
    readonly name: string;
    readonly kind: string;
    readonly versionId?: string;
    readonly revision?: number;
  }[];
  readonly media: readonly {
    readonly mediaId: string;
    readonly assetId: string;
    readonly formatId?: string;
    readonly codecId?: string;
    readonly validationOk: boolean;
  }[];
  readonly review: {
    readonly sessionId?: string;
    readonly approvalId?: string;
    readonly approvalState?: string;
    readonly ready: boolean;
  };
  readonly manifestVersion: string;
}

export interface WorkQueueItem {
  readonly id: string;
  readonly queueId: string;
  readonly taskId: string;
  readonly title: string;
  readonly assigneeId?: string;
  readonly status: "queued" | "assigned" | "done";
  readonly createdAt: Date;
}

export interface WorkQueueRecord {
  readonly id: string;
  readonly projectId: string;
  readonly runId: string;
  readonly createdAt: Date;
  readonly itemIds: readonly string[];
}

export interface ReviewReadinessResult {
  readonly ready: boolean;
  readonly reasons: readonly string[];
  readonly validationOk: boolean;
  readonly approvalState?: string;
  readonly sessionId?: string;
  readonly approvalId?: string;
}
