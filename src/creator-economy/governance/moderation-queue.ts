import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ModerationItem, ModerationStatus } from "../types.js";

export interface ModerationQueue {
  enqueue(input: {
    id?: string;
    targetKind: ModerationItem["targetKind"];
    targetId: string;
    reason: string;
    reporterActorId?: string;
  }): ModerationItem;
  startReview(id: string): ModerationItem;
  approve(id: string, note?: string): ModerationItem;
  reject(id: string, note?: string): ModerationItem;
  escalate(id: string, note?: string): ModerationItem;
  list(status?: ModerationStatus): readonly ModerationItem[];
  clear(): void;
}

let seq = 0;

export function createModerationQueue(deps: {
  events: EventBus;
}): ModerationQueue {
  const items = new Map<string, ModerationItem>();

  function require(id: string): ModerationItem {
    const item = items.get(id);
    if (!item) throw new Error(`Unknown moderation item: ${id}`);
    return item;
  }

  function setStatus(
    id: string,
    status: ModerationStatus,
    note?: string,
  ): ModerationItem {
    const existing = require(id);
    const next: ModerationItem = Object.freeze({
      ...existing,
      status,
      updatedAt: new Date(),
      ...(note !== undefined ? { decisionNote: note } : {}),
    });
    items.set(id, next);
    deps.events.publish("creator-economy.moderation.status", {
      moderationId: id,
      status,
    });
    return next;
  }

  return {
    enqueue(input) {
      seq += 1;
      const id = input.id ?? `mod-${seq}`;
      const now = new Date();
      const record: ModerationItem = {
        id,
        targetKind: input.targetKind,
        targetId: input.targetId,
        reason: input.reason.trim(),
        status: "queued",
        createdAt: now,
        updatedAt: now,
        ...(input.reporterActorId !== undefined
          ? { reporterActorId: input.reporterActorId }
          : {}),
      };
      items.set(id, Object.freeze(record));
      deps.events.publish("creator-economy.moderation.queued", {
        moderationId: id,
        targetKind: input.targetKind,
        targetId: input.targetId,
      });
      return record;
    },

    startReview(id) {
      return setStatus(id, "in_review");
    },

    approve(id, note) {
      return setStatus(id, "approved", note);
    },

    reject(id, note) {
      return setStatus(id, "rejected", note);
    },

    escalate(id, note) {
      return setStatus(id, "escalated", note);
    },

    list(status) {
      let result = [...items.values()];
      if (status) result = result.filter((i) => i.status === status);
      return Object.freeze(result);
    },

    clear() {
      items.clear();
    },
  };
}
