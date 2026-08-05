import type { NotificationRouting } from "../../collaboration/notification-routing/notification-routing.js";
import type { NotificationCenter } from "../../workspace/notification-center/notification-center.js";

/**
 * 4. Unified Notifications — shell NotificationCenter as canonical sink.
 * Optional collaboration routing must forward to the same center (no second UI).
 */
export interface UnifiedNotifications {
  readonly center: NotificationCenter;
  readonly routing?: NotificationRouting;
  notify: NotificationCenter["notify"];
  dismiss: NotificationCenter["dismiss"];
  markRead: NotificationCenter["markRead"];
  list: NotificationCenter["list"];
  unreadCount: NotificationCenter["unreadCount"];
  isCanonical(center: NotificationCenter): boolean;
  /** True when routing sink identity matches center (or routing absent) */
  routingUsesCanonicalSink(): boolean;
}

export function createUnifiedNotifications(deps: {
  center: NotificationCenter;
  routing?: NotificationRouting;
  /** When true, routing was constructed with center as sink */
  routingBoundToCenter?: boolean;
}): UnifiedNotifications {
  const { center, routing, routingBoundToCenter = !routing } = deps;

  return {
    center,
    ...(routing !== undefined ? { routing } : {}),
    notify: (input) => center.notify(input),
    dismiss: (id) => center.dismiss(id),
    markRead: (id) => center.markRead(id),
    list: (filter) => center.list(filter),
    unreadCount: () => center.unreadCount(),
    isCanonical: (c) => c === center,
    routingUsesCanonicalSink: () => routingBoundToCenter,
  };
}
