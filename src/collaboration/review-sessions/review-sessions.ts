import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ReviewSessionStatus, TargetRef } from "../types.js";

export interface ReviewSession {
  readonly id: string;
  readonly title: string;
  readonly contextId?: string;
  readonly workspaceId: string;
  readonly openedBy: string;
  readonly targets: readonly TargetRef[];
  readonly participants: readonly string[];
  readonly status: ReviewSessionStatus;
  readonly openedAt: Date;
  readonly closedAt?: Date;
}

export interface OpenReviewSessionInput {
  readonly id?: string;
  readonly title: string;
  readonly workspaceId: string;
  readonly openedBy: string;
  readonly targets: readonly TargetRef[];
  readonly participants?: readonly string[];
  readonly contextId?: string;
}

export interface ReviewSessions {
  open(input: OpenReviewSessionInput): ReviewSession;
  close(id: string, closedBy?: string): ReviewSession;
  addParticipant(sessionId: string, actorId: string): ReviewSession;
  get(id: string): ReviewSession | undefined;
  list(filter?: {
    workspaceId?: string;
    status?: ReviewSessionStatus;
    contextId?: string;
  }): readonly ReviewSession[];
  size(): number;
  clear(): void;
}

export interface ReviewSessionsDeps {
  readonly events: EventBus;
}

let seq = 0;

/**
 * Review Sessions — open/close sessions linking targets + participants.
 */
export function createReviewSessions(
  deps: ReviewSessionsDeps,
): ReviewSessions {
  const { events } = deps;
  const sessions = new Map<string, ReviewSession>();

  function require(id: string): ReviewSession {
    const s = sessions.get(id);
    if (!s) {
      throw new Error(`Unknown review session: ${id}`);
    }
    return s;
  }

  return {
    open(input) {
      if (input.targets.length === 0) {
        throw new Error("Review session requires at least one target");
      }
      seq += 1;
      const id = input.id ?? `review-session-${seq}`;
      if (sessions.has(id)) {
        throw new Error(`Review session already exists: ${id}`);
      }
      const participants = Object.freeze([
        ...new Set([input.openedBy, ...(input.participants ?? [])]),
      ]);
      const session: ReviewSession = {
        id,
        title: input.title,
        workspaceId: input.workspaceId,
        openedBy: input.openedBy,
        targets: Object.freeze(input.targets.map((t) => ({ ...t }))),
        participants,
        status: "open",
        openedAt: new Date(),
        ...(input.contextId !== undefined
          ? { contextId: input.contextId }
          : {}),
      };
      sessions.set(id, Object.freeze(session));
      events.publish("collaboration.review-session.opened", {
        sessionId: id,
        workspaceId: input.workspaceId,
        openedBy: input.openedBy,
        targetCount: input.targets.length,
      });
      return session;
    },

    close(id, closedBy) {
      const existing = require(id);
      if (existing.status === "closed") {
        throw new Error(`Review session already closed: ${id}`);
      }
      const next: ReviewSession = {
        ...existing,
        status: "closed",
        closedAt: new Date(),
      };
      sessions.set(id, Object.freeze(next));
      events.publish("collaboration.review-session.closed", {
        sessionId: id,
        ...(closedBy !== undefined ? { closedBy } : {}),
      });
      return next;
    },

    addParticipant(sessionId, actorId) {
      const existing = require(sessionId);
      if (existing.status !== "open") {
        throw new Error(`Cannot add participant to closed session: ${sessionId}`);
      }
      if (existing.participants.includes(actorId)) {
        return existing;
      }
      const next: ReviewSession = {
        ...existing,
        participants: Object.freeze([...existing.participants, actorId]),
      };
      sessions.set(sessionId, Object.freeze(next));
      return next;
    },

    get(id) {
      return sessions.get(id);
    },

    list(filter) {
      let result = [...sessions.values()];
      if (filter?.workspaceId !== undefined) {
        result = result.filter((s) => s.workspaceId === filter.workspaceId);
      }
      if (filter?.status !== undefined) {
        result = result.filter((s) => s.status === filter.status);
      }
      if (filter?.contextId !== undefined) {
        result = result.filter((s) => s.contextId === filter.contextId);
      }
      return Object.freeze(result);
    },

    size() {
      return sessions.size;
    },

    clear() {
      sessions.clear();
    },
  };
}
