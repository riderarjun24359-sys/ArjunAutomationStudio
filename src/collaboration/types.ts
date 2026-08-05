/**
 * Shared Collaboration & Review Foundation types (Sprint 15).
 * Headless / in-memory only — actor IDs + roles; no login product.
 */

export type CollaborationLifecycle = "created" | "booted" | "shutdown";

export const COLLABORATION_VERSION = "0.1.0";

export const COLLAB_SERVICE_IDS = {
  foundation: "collaboration.foundation",
  registry: "collaboration.registry",
  team: "collaboration.team",
  permissions: "collaboration.permissions",
  comments: "collaboration.comments",
  annotations: "collaboration.annotations",
  reviewSessions: "collaboration.review-sessions",
  approvals: "collaboration.approvals",
  tasks: "collaboration.tasks",
  activity: "collaboration.activity",
  presence: "collaboration.presence",
  notifications: "collaboration.notification-routing",
  mentions: "collaboration.mentions",
  reviewHistory: "collaboration.review-history",
  audit: "collaboration.audit",
  health: "collaboration.health",
} as const;

/** Work-object target refs (project/asset/version/media/custom string IDs). */
export type TargetKind =
  | "project"
  | "asset"
  | "version"
  | "media"
  | "custom";

export interface TargetRef {
  readonly kind: TargetKind;
  readonly id: string;
}

export type CollaborationRole =
  | "owner"
  | "builder"
  | "operator"
  | "reviewer"
  | "external"
  | "governor";

export type Permission =
  | "review.comment"
  | "review.annotate"
  | "review.open-session"
  | "review.close-session"
  | "review.approve"
  | "review.reject"
  | "review.request-changes"
  | "review.submit"
  | "task.assign"
  | "task.complete"
  | "task.create"
  | "collab.mention"
  | "collab.manage-members"
  | "audit.read";

export type PresenceStatus = "online" | "away" | "offline";

export type ReviewSessionStatus = "open" | "closed";

export type ApprovalState =
  | "draft"
  | "submitted"
  | "in_review"
  | "changes_requested"
  | "approved"
  | "rejected";

export type TaskStatus = "open" | "assigned" | "completed" | "cancelled";

export type NotificationIntentLevel = "info" | "warning" | "error" | "success";

export interface NotificationIntent {
  readonly id: string;
  readonly title: string;
  readonly body?: string;
  readonly level: NotificationIntentLevel;
  readonly source: string;
  readonly actorId?: string;
  readonly workspaceId?: string;
  readonly contextId?: string;
  readonly createdAt: Date;
  readonly payload?: Readonly<Record<string, unknown>>;
}

export function targetKey(ref: TargetRef): string {
  return `${ref.kind}:${ref.id}`;
}
