import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createNotificationCenter } from "../../src/workspace/notification-center/notification-center.js";

describe("NotificationCenter", () => {
  it("notifies, marks read, and dismisses", () => {
    const events = createEventBus();
    const added = vi.fn();
    events.subscribe("notification.added", added);
    const center = createNotificationCenter({ events });
    const n = center.notify({ title: "Hello", level: "warning" });
    expect(center.unreadCount()).toBe(1);
    center.markRead(n.id);
    expect(center.unreadCount()).toBe(0);
    center.dismiss(n.id);
    expect(center.list()).toHaveLength(0);
    expect(added).toHaveBeenCalled();
  });
});
