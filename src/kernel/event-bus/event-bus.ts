import type { Unsubscribe } from "../types.js";

/**
 * In-process typed pub/sub event bus (architecture-level; no external broker).
 * Aligns with Sprint 6 Event Architecture patterns without payload schemas.
 */

export type KernelEventMap = {
  "kernel.booted": { version: string };
  "kernel.shutdown": { reason?: string };
  "module.registered": { moduleId: string };
  "workspace.registered": { workspaceId: string };
  "navigation.registered": { nodeId: string };
  "plugin.lifecycle": {
    pluginId: string;
    from: string;
    to: string;
  };
  "feature-flag.changed": { key: string; enabled: boolean };
  "config.changed": { key: string };
  "health.updated": { componentId: string; status: string };
  "service.registered": { serviceId: string };
};

export type KernelEventType = keyof KernelEventMap;

export type EventHandler<T extends KernelEventType> = (
  payload: KernelEventMap[T],
) => void;

export interface EventEnvelope<T extends KernelEventType = KernelEventType> {
  readonly type: T;
  readonly payload: KernelEventMap[T];
  readonly emittedAt: Date;
  readonly correlationId?: string;
}

export interface EventBus {
  publish<T extends KernelEventType>(
    type: T,
    payload: KernelEventMap[T],
    options?: { correlationId?: string },
  ): void;
  subscribe<T extends KernelEventType>(
    type: T,
    handler: EventHandler<T>,
  ): Unsubscribe;
  subscribeAll(handler: (envelope: EventEnvelope) => void): Unsubscribe;
  clear(): void;
  listenerCount(type?: KernelEventType): number;
}

export function createEventBus(): EventBus {
  const typed = new Map<KernelEventType, Set<EventHandler<KernelEventType>>>();
  const wildcards = new Set<(envelope: EventEnvelope) => void>();

  return {
    publish(type, payload, options) {
      const envelope: EventEnvelope = {
        type,
        payload,
        emittedAt: new Date(),
        ...(options?.correlationId !== undefined
          ? { correlationId: options.correlationId }
          : {}),
      };

      const handlers = typed.get(type);
      if (handlers) {
        for (const handler of [...handlers]) {
          handler(payload);
        }
      }
      for (const handler of [...wildcards]) {
        handler(envelope);
      }
    },

    subscribe(type, handler) {
      let set = typed.get(type);
      if (!set) {
        set = new Set();
        typed.set(type, set);
      }
      set.add(handler as EventHandler<KernelEventType>);
      return () => {
        set?.delete(handler as EventHandler<KernelEventType>);
      };
    },

    subscribeAll(handler) {
      wildcards.add(handler);
      return () => {
        wildcards.delete(handler);
      };
    },

    clear() {
      typed.clear();
      wildcards.clear();
    },

    listenerCount(type) {
      if (type) {
        return typed.get(type)?.size ?? 0;
      }
      let total = wildcards.size;
      for (const set of typed.values()) {
        total += set.size;
      }
      return total;
    },
  };
}
