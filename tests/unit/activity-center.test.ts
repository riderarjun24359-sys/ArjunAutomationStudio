import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createActivityCenter } from "../../src/workspace/activity-center/activity-center.js";

describe("ActivityCenter", () => {
  it("records and filters activity", () => {
    const events = createEventBus();
    const recorded = vi.fn();
    events.subscribe("activity.recorded", recorded);
    const activity = createActivityCenter({ events });
    activity.record({
      kind: "workspace",
      summary: "Opened",
      workspaceId: "w1",
    });
    activity.record({ kind: "command", summary: "Ran" });
    expect(activity.list({ kind: "workspace" })).toHaveLength(1);
    expect(recorded).toHaveBeenCalledTimes(2);
  });
});
