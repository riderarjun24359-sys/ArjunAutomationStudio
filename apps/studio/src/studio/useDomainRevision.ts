import { useCallback, useRef, useSyncExternalStore } from "react";
import type {
  EventBus,
  KernelEventType,
} from "@domain/kernel/event-bus/event-bus.js";

/**
 * Bridges the headless Event Bus into React without mirroring domain state.
 * Components read straight from the registries and use the returned revision
 * as a memo key, so there is exactly one source of truth.
 */
export function useDomainRevision(
  events: EventBus,
  types: readonly KernelEventType[],
): number {
  const key = types.join("|");
  const revision = useRef(0);

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const unsubscribes = key
        .split("|")
        .filter((type): type is KernelEventType => type.length > 0)
        .map((type) =>
          events.subscribe(type, () => {
            revision.current += 1;
            onStoreChange();
          }),
        );
      return () => {
        for (const unsubscribe of unsubscribes) {
          unsubscribe();
        }
      };
    },
    [events, key],
  );

  const getSnapshot = useCallback(() => revision.current, []);

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
