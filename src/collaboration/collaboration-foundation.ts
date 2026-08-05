import type { EventBus } from "../kernel/event-bus/event-bus.js";
import type { StudioKernel } from "../kernel/studio-kernel.js";
import { createStudioKernel } from "../kernel/studio-kernel.js";
import type { StudioShell } from "../workspace/studio-shell.js";
import {
  createActivityTimeline,
  type ActivityTimeline,
} from "./activity-timeline/activity-timeline.js";
import {
  createAnnotationEngine,
  type AnnotationEngine,
} from "./annotation-engine/annotation-engine.js";
import {
  createApprovalWorkflow,
  type ApprovalWorkflow,
} from "./approval-workflow/approval-workflow.js";
import {
  createAuditTrail,
  type AuditTrail,
} from "./audit-trail/audit-trail.js";
import {
  createCollaborationHealthMonitor,
  type CollaborationHealthMonitor,
} from "./collaboration-health-monitor/collaboration-health-monitor.js";
import {
  createCollaborationRegistry,
  type CollaborationRegistry,
} from "./collaboration-registry/collaboration-registry.js";
import {
  createCommentSystem,
  type CommentSystem,
} from "./comment-system/comment-system.js";
import {
  createMentionSystem,
  type MentionSystem,
} from "./mention-system/mention-system.js";
import {
  createNotificationRouting,
  type NotificationRouting,
  type NotificationSink,
} from "./notification-routing/notification-routing.js";
import {
  createPresenceService,
  type PresenceService,
} from "./presence-service/presence-service.js";
import {
  createReviewHistory,
  type ReviewHistory,
} from "./review-history/review-history.js";
import {
  createReviewSessions,
  type ReviewSessions,
} from "./review-sessions/review-sessions.js";
import {
  createRolePermissionLayer,
  type RolePermissionLayer,
} from "./role-permission-layer/role-permission-layer.js";
import {
  createTaskAssignment,
  type TaskAssignment,
} from "./task-assignment/task-assignment.js";
import {
  createTeamWorkspaceManager,
  type TeamWorkspaceManager,
} from "./team-workspace-manager/team-workspace-manager.js";
import {
  COLLAB_SERVICE_IDS,
  COLLABORATION_VERSION,
  type CollaborationLifecycle,
} from "./types.js";

export interface CollaborationFoundationOptions {
  readonly kernel?: StudioKernel;
  /** When provided, team membership may validate workspace IDs via shell. */
  readonly shell?: StudioShell;
  /** Optional Notification Center sink (Sprint 12) — no second UI. */
  readonly notificationSink?: NotificationSink;
  readonly seedDefaults?: boolean;
}

export interface CollaborationFoundation {
  readonly version: string;
  readonly lifecycle: CollaborationLifecycle;
  readonly kernel: StudioKernel;
  readonly registry: CollaborationRegistry;
  readonly team: TeamWorkspaceManager;
  readonly permissions: RolePermissionLayer;
  readonly comments: CommentSystem;
  readonly annotations: AnnotationEngine;
  readonly reviewSessions: ReviewSessions;
  readonly approvals: ApprovalWorkflow;
  readonly tasks: TaskAssignment;
  readonly activity: ActivityTimeline;
  readonly presence: PresenceService;
  readonly notifications: NotificationRouting;
  readonly mentions: MentionSystem;
  readonly reviewHistory: ReviewHistory;
  readonly audit: AuditTrail;
  readonly healthMonitor: CollaborationHealthMonitor;
  boot(): void;
  shutdown(reason?: string): void;
}

/**
 * Collaboration & Review Foundation — composition root for Sprint 15 modules.
 */
export function createCollaborationFoundation(
  options: CollaborationFoundationOptions = {},
): CollaborationFoundation {
  const seedDefaults = options.seedDefaults !== false;
  const ownsKernel =
    options.kernel === undefined && options.shell === undefined;
  const kernel =
    options.shell?.kernel ?? options.kernel ?? createStudioKernel();
  const shell = options.shell;
  const events: EventBus = kernel.events;

  const registry = createCollaborationRegistry({ events });
  const team = createTeamWorkspaceManager({
    events,
    ...(shell !== undefined
      ? {
          workspaceExists: (workspaceId: string) =>
            shell.workspaces.get(workspaceId) !== undefined ||
            kernel.workspaces.has(workspaceId),
        }
      : {}),
  });
  const permissions = createRolePermissionLayer({ team });
  const comments = createCommentSystem({ events });
  const annotations = createAnnotationEngine({ events });
  const reviewSessions = createReviewSessions({ events });
  const approvals = createApprovalWorkflow({ events });
  const tasks = createTaskAssignment({ events });
  const activity = createActivityTimeline({ events });
  const presence = createPresenceService({ events });
  const notifications = createNotificationRouting({
    events,
    ...(options.notificationSink !== undefined
      ? { sink: options.notificationSink }
      : shell !== undefined
        ? { sink: shell.notifications }
        : {}),
  });
  const mentions = createMentionSystem({ events });
  const reviewHistory = createReviewHistory({ events });
  const audit = createAuditTrail({ events });

  let lifecycle: CollaborationLifecycle = "created";
  const unsubs: Array<() => void> = [];

  const healthMonitor = createCollaborationHealthMonitor({
    kernelHealth: kernel.health,
    lifecycle: () => lifecycle,
    registry,
    team,
    presence,
  });

  const foundation: CollaborationFoundation = {
    version: COLLABORATION_VERSION,
    get lifecycle() {
      return lifecycle;
    },
    kernel,
    registry,
    team,
    permissions,
    comments,
    annotations,
    reviewSessions,
    approvals,
    tasks,
    activity,
    presence,
    notifications,
    mentions,
    reviewHistory,
    audit,
    healthMonitor,

    boot() {
      if (lifecycle === "booted") {
        throw new Error("Collaboration Foundation already booted");
      }
      if (lifecycle === "shutdown") {
        throw new Error(
          "Collaboration Foundation has been shut down; create a new instance",
        );
      }

      if (kernel.lifecycle === "created") {
        kernel.boot();
      } else if (kernel.lifecycle === "shutdown") {
        throw new Error(
          "Cannot boot collaboration foundation against a shut-down kernel",
        );
      }

      if (shell && shell.lifecycle === "created") {
        shell.boot();
      }

      if (seedDefaults) {
        permissions.seedDefaults();
        seedCollaborationDefaults(kernel);
      }

      registerServices(kernel, foundation);
      healthMonitor.registerProbes();
      notifications.start();
      wireActivityAndHistory(foundation, unsubs);

      lifecycle = "booted";
      events.publish("collaboration.booted", {
        version: COLLABORATION_VERSION,
      });
    },

    shutdown(reason) {
      if (lifecycle !== "booted") {
        throw new Error("Collaboration Foundation is not booted");
      }
      events.publish(
        "collaboration.shutdown",
        reason ? { reason } : {},
      );
      for (const u of unsubs) u();
      unsubs.length = 0;
      notifications.stop();
      registry.clear();
      team.clear();
      permissions.clear();
      comments.clear();
      annotations.clear();
      reviewSessions.clear();
      approvals.clear();
      tasks.clear();
      activity.clear();
      presence.clear();
      notifications.clear();
      mentions.clear();
      reviewHistory.clear();
      audit.clear();
      lifecycle = "shutdown";
      if (ownsKernel && kernel.lifecycle === "booted") {
        kernel.shutdown(reason);
      }
    },
  };

  return foundation;
}

function registerServices(
  kernel: StudioKernel,
  foundation: CollaborationFoundation,
): void {
  const registrations: Array<[string, () => unknown]> = [
    [COLLAB_SERVICE_IDS.foundation, () => foundation],
    [COLLAB_SERVICE_IDS.registry, () => foundation.registry],
    [COLLAB_SERVICE_IDS.team, () => foundation.team],
    [COLLAB_SERVICE_IDS.permissions, () => foundation.permissions],
    [COLLAB_SERVICE_IDS.comments, () => foundation.comments],
    [COLLAB_SERVICE_IDS.annotations, () => foundation.annotations],
    [COLLAB_SERVICE_IDS.reviewSessions, () => foundation.reviewSessions],
    [COLLAB_SERVICE_IDS.approvals, () => foundation.approvals],
    [COLLAB_SERVICE_IDS.tasks, () => foundation.tasks],
    [COLLAB_SERVICE_IDS.activity, () => foundation.activity],
    [COLLAB_SERVICE_IDS.presence, () => foundation.presence],
    [COLLAB_SERVICE_IDS.notifications, () => foundation.notifications],
    [COLLAB_SERVICE_IDS.mentions, () => foundation.mentions],
    [COLLAB_SERVICE_IDS.reviewHistory, () => foundation.reviewHistory],
    [COLLAB_SERVICE_IDS.audit, () => foundation.audit],
    [COLLAB_SERVICE_IDS.health, () => foundation.healthMonitor],
  ];

  for (const [id, factory] of registrations) {
    if (!kernel.services.has(id)) {
      kernel.services.register({ id, factory, singleton: true });
      kernel.events.publish("service.registered", { serviceId: id });
    }
  }
}

function seedCollaborationDefaults(kernel: StudioKernel): void {
  if (!kernel.featureFlags.has("collaboration.foundation")) {
    kernel.featureFlags.define({
      key: "collaboration.foundation",
      description: "Collaboration & Review Foundation (Sprint 15) enabled",
      defaultEnabled: true,
    });
  }
}

function wireActivityAndHistory(
  foundation: CollaborationFoundation,
  unsubs: Array<() => void>,
): void {
  const { events } = foundation.kernel;

  unsubs.push(
    events.subscribe("collaboration.review-session.opened", (p) => {
      foundation.activity.append({
        type: "review-session.opened",
        summary: `Review session ${p.sessionId} opened`,
        actorId: p.openedBy,
        workspaceId: p.workspaceId,
        data: { sessionId: p.sessionId },
      });
      foundation.reviewHistory.record({
        sessionId: p.sessionId,
        decision: "session_opened",
        actorId: p.openedBy,
      });
      foundation.audit.record({
        action: "review.open-session",
        actorId: p.openedBy,
        workspaceId: p.workspaceId,
        resourceType: "review-session",
        resourceId: p.sessionId,
        outcome: "recorded",
      });
    }),
  );

  unsubs.push(
    events.subscribe("collaboration.review-session.closed", (p) => {
      foundation.activity.append({
        type: "review-session.closed",
        summary: `Review session ${p.sessionId} closed`,
        ...(p.closedBy !== undefined ? { actorId: p.closedBy } : {}),
        data: { sessionId: p.sessionId },
      });
      foundation.reviewHistory.record({
        sessionId: p.sessionId,
        decision: "session_closed",
        ...(p.closedBy !== undefined ? { actorId: p.closedBy } : {}),
      });
    }),
  );

  unsubs.push(
    events.subscribe("collaboration.approval.transitioned", (p) => {
      foundation.activity.append({
        type: "approval.transitioned",
        summary: `Approval ${p.approvalId}: ${p.from} → ${p.to}`,
        ...(p.actorId !== undefined ? { actorId: p.actorId } : {}),
        data: {
          approvalId: p.approvalId,
          sessionId: p.sessionId,
          from: p.from,
          to: p.to,
        },
      });
      if (
        p.to === "approved" ||
        p.to === "rejected" ||
        p.to === "changes_requested"
      ) {
        foundation.reviewHistory.record({
          sessionId: p.sessionId,
          approvalId: p.approvalId,
          decision: p.to,
          ...(p.actorId !== undefined ? { actorId: p.actorId } : {}),
        });
        foundation.audit.record({
          action: `review.${p.to === "changes_requested" ? "request-changes" : p.to === "approved" ? "approve" : "reject"}`,
          actorId: p.actorId ?? "unknown",
          resourceType: "approval",
          resourceId: p.approvalId,
          outcome: "recorded",
          details: { from: p.from, to: p.to },
        });
      }
    }),
  );

  unsubs.push(
    events.subscribe("collaboration.comment.created", (p) => {
      foundation.activity.append({
        type: "comment.created",
        summary: `Comment ${p.commentId} on ${p.targetKind}:${p.targetId}`,
        actorId: p.authorId,
        data: {
          commentId: p.commentId,
          targetKind: p.targetKind,
          targetId: p.targetId,
        },
      });
    }),
  );

  unsubs.push(
    events.subscribe("collaboration.task.assigned", (p) => {
      foundation.activity.append({
        type: "task.assigned",
        summary: `Task ${p.taskId} assigned to ${p.assigneeId}`,
        actorId: p.assignedBy,
        data: { taskId: p.taskId, assigneeId: p.assigneeId },
      });
      foundation.audit.record({
        action: "task.assign",
        actorId: p.assignedBy,
        resourceType: "task",
        resourceId: p.taskId,
        outcome: "recorded",
        details: { assigneeId: p.assigneeId },
      });
    }),
  );

  unsubs.push(
    events.subscribe("collaboration.member.added", (p) => {
      foundation.activity.append({
        type: "member.added",
        summary: `Member ${p.actorId} joined as ${p.role}`,
        actorId: p.actorId,
        workspaceId: p.workspaceId,
        data: { role: p.role },
      });
      foundation.audit.record({
        action: "collab.manage-members",
        actorId: p.actorId,
        workspaceId: p.workspaceId,
        resourceType: "membership",
        resourceId: p.actorId,
        outcome: "recorded",
        details: { role: p.role },
      });
    }),
  );
}
