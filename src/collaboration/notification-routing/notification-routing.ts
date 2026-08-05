import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  NotificationIntent,
  NotificationIntentLevel,
} from "../types.js";

export interface RouteNotificationInput {
  readonly id?: string;
  readonly title: string;
  readonly body?: string;
  readonly level?: NotificationIntentLevel;
  readonly source: string;
  readonly actorId?: string;
  readonly workspaceId?: string;
  readonly contextId?: string;
  readonly payload?: Readonly<Record<string, unknown>>;
}

export interface NotificationSink {
  notify(input: {
    title: string;
    body?: string;
    level?: NotificationIntentLevel;
    source?: string;
  }): { id: string };
}

export interface NotificationRouting {
  route(input: RouteNotificationInput): NotificationIntent;
  list(filter?: {
    workspaceId?: string;
    actorId?: string;
    source?: string;
  }): readonly NotificationIntent[];
  /** Subscribe Event Bus collaboration events → notification intents. */
  start(): void;
  stop(): void;
  size(): number;
  clear(): void;
}

export interface NotificationRoutingDeps {
  readonly events: EventBus;
  /** Optional Sprint 12 Notification Center sink (no second UI). */
  readonly sink?: NotificationSink;
}

let seq = 0;

/**
 * Notification Routing — map collaboration events to notification intents.
 * Optionally forwards to workspace Notification Center.
 */
export function createNotificationRouting(
  deps: NotificationRoutingDeps,
): NotificationRouting {
  const { events, sink } = deps;
  const intents: NotificationIntent[] = [];
  const unsubs: Array<() => void> = [];
  let started = false;

  function routeInternal(input: RouteNotificationInput): NotificationIntent {
    seq += 1;
    const id = input.id ?? `notif-intent-${seq}`;
    const intent: NotificationIntent = {
      id,
      title: input.title,
      level: input.level ?? "info",
      source: input.source,
      createdAt: new Date(),
      ...(input.body !== undefined ? { body: input.body } : {}),
      ...(input.actorId !== undefined ? { actorId: input.actorId } : {}),
      ...(input.workspaceId !== undefined
        ? { workspaceId: input.workspaceId }
        : {}),
      ...(input.contextId !== undefined
        ? { contextId: input.contextId }
        : {}),
      ...(input.payload !== undefined ? { payload: input.payload } : {}),
    };
    intents.push(Object.freeze(intent));
    events.publish("collaboration.notification.routed", {
      intentId: id,
      source: input.source,
      ...(input.workspaceId !== undefined
        ? { workspaceId: input.workspaceId }
        : {}),
    });
    if (sink) {
      sink.notify({
        title: intent.title,
        level: intent.level,
        source: `collaboration:${intent.source}`,
        ...(intent.body !== undefined ? { body: intent.body } : {}),
      });
    }
    return intent;
  }

  return {
    route(input) {
      return routeInternal(input);
    },

    list(filter) {
      let result = [...intents];
      if (filter?.workspaceId !== undefined) {
        result = result.filter((i) => i.workspaceId === filter.workspaceId);
      }
      if (filter?.actorId !== undefined) {
        result = result.filter((i) => i.actorId === filter.actorId);
      }
      if (filter?.source !== undefined) {
        result = result.filter((i) => i.source === filter.source);
      }
      return Object.freeze(result);
    },

    start() {
      if (started) return;
      started = true;

      unsubs.push(
        events.subscribe("collaboration.review-session.opened", (p) => {
          routeInternal({
            title: "Review session opened",
            body: `Session ${p.sessionId} opened`,
            level: "info",
            source: "review-session.opened",
            actorId: p.openedBy,
            workspaceId: p.workspaceId,
            payload: { sessionId: p.sessionId },
          });
        }),
      );
      unsubs.push(
        events.subscribe("collaboration.approval.transitioned", (p) => {
          const level: NotificationIntentLevel =
            p.to === "approved"
              ? "success"
              : p.to === "rejected"
                ? "error"
                : p.to === "changes_requested"
                  ? "warning"
                  : "info";
          routeInternal({
            title: `Approval ${p.to}`,
            body: `Approval ${p.approvalId} → ${p.to}`,
            level,
            source: "approval.transitioned",
            ...(p.actorId !== undefined ? { actorId: p.actorId } : {}),
            payload: {
              approvalId: p.approvalId,
              sessionId: p.sessionId,
              from: p.from,
              to: p.to,
            },
          });
        }),
      );
      unsubs.push(
        events.subscribe("collaboration.task.assigned", (p) => {
          routeInternal({
            title: "Task assigned",
            body: `Task ${p.taskId} assigned to ${p.assigneeId}`,
            level: "info",
            source: "task.assigned",
            actorId: p.assigneeId,
            payload: { taskId: p.taskId, assignedBy: p.assignedBy },
          });
        }),
      );
      unsubs.push(
        events.subscribe("collaboration.mention.created", (p) => {
          routeInternal({
            title: "You were mentioned",
            body: `Mentioned in ${p.sourceType} ${p.sourceId}`,
            level: "info",
            source: "mention.created",
            actorId: p.mentionedActorId,
            payload: {
              mentionId: p.mentionId,
              sourceType: p.sourceType,
              sourceId: p.sourceId,
            },
          });
        }),
      );
    },

    stop() {
      for (const u of unsubs) u();
      unsubs.length = 0;
      started = false;
    },

    size() {
      return intents.length;
    },

    clear() {
      intents.length = 0;
    },
  };
}
