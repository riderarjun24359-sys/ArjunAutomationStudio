/**
 * Collaboration & Review Foundation public API (Sprint 15).
 */

export {
  createCollaborationFoundation,
  type CollaborationFoundation,
  type CollaborationFoundationOptions,
} from "./collaboration-foundation.js";

export {
  COLLABORATION_VERSION,
  COLLAB_SERVICE_IDS,
  targetKey,
  type ApprovalState,
  type CollaborationLifecycle,
  type CollaborationRole,
  type NotificationIntent,
  type NotificationIntentLevel,
  type Permission,
  type PresenceStatus,
  type ReviewSessionStatus,
  type TargetKind,
  type TargetRef,
  type TaskStatus,
} from "./types.js";

export {
  createCollaborationRegistry,
  type CollaborationContext,
  type CollaborationRegistry,
  type CollaborationRegistryDeps,
  type RegisterContextInput,
} from "./collaboration-registry/collaboration-registry.js";

export {
  createTeamWorkspaceManager,
  type AddMemberInput,
  type TeamMembership,
  type TeamWorkspaceManager,
  type TeamWorkspaceManagerDeps,
} from "./team-workspace-manager/team-workspace-manager.js";

export {
  createRolePermissionLayer,
  type PermissionCheckResult,
  type RoleDefinition,
  type RolePermissionLayer,
  type RolePermissionLayerDeps,
} from "./role-permission-layer/role-permission-layer.js";

export {
  createCommentSystem,
  type CommentRecord,
  type CommentSystem,
  type CommentSystemDeps,
  type CreateCommentInput,
} from "./comment-system/comment-system.js";

export {
  createAnnotationEngine,
  type AnnotationEngine,
  type AnnotationEngineDeps,
  type AnnotationKind,
  type AnnotationRecord,
  type CreateAnnotationInput,
} from "./annotation-engine/annotation-engine.js";

export {
  createReviewSessions,
  type OpenReviewSessionInput,
  type ReviewSession,
  type ReviewSessions,
  type ReviewSessionsDeps,
} from "./review-sessions/review-sessions.js";

export {
  createApprovalWorkflow,
  type ApprovalRecord,
  type ApprovalWorkflow,
  type ApprovalWorkflowDeps,
  type CreateApprovalInput,
} from "./approval-workflow/approval-workflow.js";

export {
  createTaskAssignment,
  type CreateTaskInput,
  type TaskAssignment,
  type TaskAssignmentDeps,
  type TaskRecord,
} from "./task-assignment/task-assignment.js";

export {
  createActivityTimeline,
  type ActivityTimeline,
  type ActivityTimelineDeps,
  type CollaborationActivityEntry,
  type RecordActivityInput,
} from "./activity-timeline/activity-timeline.js";

export {
  createPresenceService,
  type PresenceRecord,
  type PresenceService,
  type PresenceServiceDeps,
} from "./presence-service/presence-service.js";

export {
  createNotificationRouting,
  type NotificationRouting,
  type NotificationRoutingDeps,
  type NotificationSink,
  type RouteNotificationInput,
} from "./notification-routing/notification-routing.js";

export {
  createMentionSystem,
  type CreateMentionInput,
  type MentionRecord,
  type MentionSystem,
  type MentionSystemDeps,
} from "./mention-system/mention-system.js";

export {
  createReviewHistory,
  type RecordHistoryInput,
  type ReviewHistory,
  type ReviewHistoryDeps,
  type ReviewHistoryEntry,
} from "./review-history/review-history.js";

export {
  createAuditTrail,
  type AuditEntry,
  type AuditTrail,
  type AuditTrailDeps,
  type RecordAuditInput,
} from "./audit-trail/audit-trail.js";

export {
  createCollaborationHealthMonitor,
  type CollaborationHealthMonitor,
  type CollaborationHealthMonitorDeps,
} from "./collaboration-health-monitor/collaboration-health-monitor.js";

export {
  createOrganizationManagement,
  createAdvancedPermissions,
  type OrganizationManagement,
  type Organization,
  type Department,
  type AdvancedPermissions,
  type PermissionGrant,
} from "./enterprise/index.js";
