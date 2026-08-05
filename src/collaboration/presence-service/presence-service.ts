import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { PresenceStatus } from "../types.js";

export interface PresenceRecord {
  readonly actorId: string;
  readonly contextId: string;
  readonly status: PresenceStatus;
  readonly lastHeartbeatAt: Date;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface PresenceService {
  heartbeat(
    contextId: string,
    actorId: string,
    status?: Exclude<PresenceStatus, "offline">,
    metadata?: Readonly<Record<string, unknown>>,
  ): PresenceRecord;
  setStatus(
    contextId: string,
    actorId: string,
    status: PresenceStatus,
  ): PresenceRecord;
  get(contextId: string, actorId: string): PresenceRecord | undefined;
  list(contextId: string): readonly PresenceRecord[];
  /** Mark stale heartbeats offline (in-process TTL). */
  prune(now?: Date): number;
  size(): number;
  clear(): void;
}

export interface PresenceServiceDeps {
  readonly events: EventBus;
  /** Heartbeat TTL in ms before considered offline (default 30s). */
  readonly heartbeatTtlMs?: number;
}

function presenceKey(contextId: string, actorId: string): string {
  return `${contextId}::${actorId}`;
}

/**
 * Presence Service — in-process presence map with heartbeats (no websockets).
 */
export function createPresenceService(
  deps: PresenceServiceDeps,
): PresenceService {
  const { events } = deps;
  const ttlMs = deps.heartbeatTtlMs ?? 30_000;
  const map = new Map<string, PresenceRecord>();

  return {
    heartbeat(contextId, actorId, status = "online", metadata) {
      const key = presenceKey(contextId, actorId);
      const record: PresenceRecord = {
        actorId,
        contextId,
        status,
        lastHeartbeatAt: new Date(),
        ...(metadata !== undefined ? { metadata } : {}),
      };
      map.set(key, Object.freeze(record));
      events.publish("collaboration.presence.updated", {
        contextId,
        actorId,
        status,
      });
      return record;
    },

    setStatus(contextId, actorId, status) {
      const key = presenceKey(contextId, actorId);
      const existing = map.get(key);
      const record: PresenceRecord = {
        actorId,
        contextId,
        status,
        lastHeartbeatAt: existing?.lastHeartbeatAt ?? new Date(),
        ...(existing?.metadata !== undefined
          ? { metadata: existing.metadata }
          : {}),
      };
      map.set(key, Object.freeze(record));
      events.publish("collaboration.presence.updated", {
        contextId,
        actorId,
        status,
      });
      return record;
    },

    get(contextId, actorId) {
      return map.get(presenceKey(contextId, actorId));
    },

    list(contextId) {
      return Object.freeze(
        [...map.values()].filter((p) => p.contextId === contextId),
      );
    },

    prune(now = new Date()) {
      let pruned = 0;
      for (const [key, record] of map) {
        if (record.status === "offline") continue;
        const age = now.getTime() - record.lastHeartbeatAt.getTime();
        if (age > ttlMs) {
          map.set(
            key,
            Object.freeze({
              ...record,
              status: "offline" as const,
            }),
          );
          events.publish("collaboration.presence.updated", {
            contextId: record.contextId,
            actorId: record.actorId,
            status: "offline",
          });
          pruned += 1;
        }
      }
      return pruned;
    },

    size() {
      return map.size;
    },

    clear() {
      map.clear();
    },
  };
}
