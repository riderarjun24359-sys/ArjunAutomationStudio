/**
 * Unified Creative Project types (Release 0.4).
 * One project context hosting video, audio, and design workspaces.
 */

export type UnifiedProjectLifecycle = "created" | "booted" | "shutdown";

export const UNIFIED_CREATIVE_PROJECT_VERSION = "0.4.0";

export const UNIFIED_CREATIVE_PROJECT_RELEASE_FLAG =
  "unified-creative-project.release.0.4" as const;

export const UNIFIED_SERVICE_IDS = {
  project: "unified-creative-project.project",
  dashboard: "unified-creative-project.dashboard",
  overview: "unified-creative-project.overview",
  milestones: "unified-creative-project.milestones",
  deliverables: "unified-creative-project.deliverables",
  sharedTimeline: "unified-creative-project.shared-timeline",
  sharedCalendar: "unified-creative-project.shared-calendar",
  projectHealth: "unified-creative-project.project-health",
  globalAssets: "unified-creative-project.global-assets",
  sharedRefs: "unified-creative-project.shared-refs",
  crossLinks: "unified-creative-project.cross-links",
  dependencies: "unified-creative-project.dependencies",
  usageTracking: "unified-creative-project.usage-tracking",
  videoIntegration: "unified-creative-project.video-integration",
  audioIntegration: "unified-creative-project.audio-integration",
  designIntegration: "unified-creative-project.design-integration",
  navigation: "unified-creative-project.navigation",
  sharedContext: "unified-creative-project.shared-context",
  taskBoard: "unified-creative-project.task-board",
  reviewPipeline: "unified-creative-project.review-pipeline",
  approvalCenter: "unified-creative-project.approval-center",
  deliverableManager: "unified-creative-project.deliverable-manager",
  versionManager: "unified-creative-project.version-manager",
  archiveManager: "unified-creative-project.archive-manager",
  exportCenter: "unified-creative-project.export-center",
  multiExportQueue: "unified-creative-project.multi-export-queue",
  deliveryPackages: "unified-creative-project.delivery-packages",
  activityDashboard: "unified-creative-project.activity-dashboard",
  resourceUsage: "unified-creative-project.resource-usage",
  timelineProgress: "unified-creative-project.timeline-progress",
  completionAnalytics: "unified-creative-project.completion-analytics",
  a11y: "unified-creative-project.a11y",
  verification: "unified-creative-project.verification",
} as const;

/** Creative editing workspace kinds hosted by a Unified Creative Project */
export type CreativeWorkspaceKind = "video" | "audio" | "design";

export type MilestoneStatus = "planned" | "active" | "done" | "blocked";

export type DeliverableStatus =
  | "draft"
  | "in_progress"
  | "in_review"
  | "approved"
  | "delivered"
  | "archived";

export type HealthBand = "healthy" | "watch" | "at_risk" | "critical";

export interface ProjectHealthSnapshot {
  readonly projectId: string;
  readonly band: HealthBand;
  readonly score: number;
  readonly openMilestones: number;
  readonly blockedMilestones: number;
  readonly deliverablesInReview: number;
  readonly deliverablesApproved: number;
  readonly notes: readonly string[];
}

export interface ProjectMilestone {
  readonly id: string;
  readonly projectId: string;
  readonly title: string;
  readonly dueAt?: Date;
  readonly status: MilestoneStatus;
  readonly workspaceKinds: readonly CreativeWorkspaceKind[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ProjectDeliverable {
  readonly id: string;
  readonly projectId: string;
  readonly title: string;
  readonly status: DeliverableStatus;
  readonly workspaceKind?: CreativeWorkspaceKind;
  readonly assetIds: readonly string[];
  readonly dueAt?: Date;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface SharedTimelineEvent {
  readonly id: string;
  readonly projectId: string;
  readonly title: string;
  readonly startsAt: Date;
  readonly endsAt: Date;
  readonly workspaceKind?: CreativeWorkspaceKind;
  readonly milestoneId?: string;
}

export interface CalendarEvent {
  readonly id: string;
  readonly projectId: string;
  readonly title: string;
  readonly at: Date;
  readonly kind: "milestone" | "review" | "delivery" | "custom";
  readonly relatedId?: string;
}

export interface AssetLink {
  readonly id: string;
  readonly projectId: string;
  readonly assetId: string;
  readonly fromWorkspace: CreativeWorkspaceKind;
  readonly toWorkspace: CreativeWorkspaceKind;
  readonly role: string;
  readonly createdAt: Date;
}

export interface AssetDependency {
  readonly id: string;
  readonly projectId: string;
  readonly assetId: string;
  readonly dependsOnAssetId: string;
  readonly kind: "hard" | "soft";
}

export interface AssetUsageRecord {
  readonly assetId: string;
  readonly projectId: string;
  readonly workspaceKind: CreativeWorkspaceKind;
  readonly sessionId: string;
  readonly usedAt: Date;
  readonly context: string;
}

export interface UnifiedExportJob {
  readonly id: string;
  readonly projectId: string;
  readonly formats: readonly string[];
  readonly status: "queued" | "running" | "completed" | "failed";
  readonly packageId?: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly error?: string;
}

export interface DeliveryPackageRecord {
  readonly id: string;
  readonly projectId: string;
  readonly title: string;
  readonly assetIds: readonly string[];
  readonly formats: readonly string[];
  readonly createdAt: Date;
  readonly manifest: Readonly<Record<string, string>>;
}
