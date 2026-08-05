import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createStudioKernel } from "../../src/kernel/studio-kernel.js";
import { createPresenceService } from "../../src/collaboration/presence-service/presence-service.js";
import { createNotificationRouting } from "../../src/collaboration/notification-routing/notification-routing.js";
import { createActivityTimeline } from "../../src/collaboration/activity-timeline/activity-timeline.js";
import { createAuditTrail } from "../../src/collaboration/audit-trail/audit-trail.js";
import { createCollaborationRegistry } from "../../src/collaboration/collaboration-registry/collaboration-registry.js";
import { createTeamWorkspaceManager } from "../../src/collaboration/team-workspace-manager/team-workspace-manager.js";
import { createCollaborationHealthMonitor } from "../../src/collaboration/collaboration-health-monitor/collaboration-health-monitor.js";

describe("Presence, notifications, activity, audit, health", () => {
  it("tracks presence heartbeats and prunes stale actors", () => {
    const presence = createPresenceService({
      events: createEventBus(),
      heartbeatTtlMs: 1000,
    });
    presence.heartbeat("ctx-1", "alice", "online");
    expect(presence.get("ctx-1", "alice")?.status).toBe("online");
    presence.setStatus("ctx-1", "alice", "away");
    expect(presence.get("ctx-1", "alice")?.status).toBe("away");

    const stale = createPresenceService({
      events: createEventBus(),
      heartbeatTtlMs: 1,
    });
    stale.heartbeat("ctx-1", "bob");
    const pruned = stale.prune(new Date(Date.now() + 50));
    expect(pruned).toBe(1);
    expect(stale.get("ctx-1", "bob")?.status).toBe("offline");
  });

  it("routes collaboration events to notification intents and optional sink", () => {
    const events = createEventBus();
    const sinkNotify = vi.fn(() => ({ id: "n1" }));
    const routing = createNotificationRouting({
      events,
      sink: { notify: sinkNotify },
    });
    routing.start();

    events.publish("collaboration.task.assigned", {
      taskId: "t1",
      assigneeId: "bob",
      assignedBy: "alice",
    });

    expect(routing.list({ source: "task.assigned" })).toHaveLength(1);
    expect(sinkNotify).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Task assigned",
        source: "collaboration:task.assigned",
      }),
    );
    routing.stop();
  });

  it("appends activity and immutable-ish audit entries", () => {
    const events = createEventBus();
    const activity = createActivityTimeline({ events });
    const audit = createAuditTrail({ events });

    activity.append({
      type: "custom",
      summary: "Did a thing",
      actorId: "alice",
      workspaceId: "ws-1",
    });
    audit.record({
      action: "review.approve",
      actorId: "bob",
      workspaceId: "ws-1",
      outcome: "allowed",
    });

    expect(activity.list({ workspaceId: "ws-1" })).toHaveLength(1);
    expect(audit.list({ action: "review.approve" })[0]?.outcome).toBe(
      "allowed",
    );
  });

  it("registers collaboration health probes with the kernel", async () => {
    const kernel = createStudioKernel();
    kernel.boot();
    const events = kernel.events;
    const monitor = createCollaborationHealthMonitor({
      kernelHealth: kernel.health,
      lifecycle: () => "booted",
      registry: createCollaborationRegistry({ events }),
      team: createTeamWorkspaceManager({ events }),
      presence: createPresenceService({ events }),
    });
    monitor.registerProbes();
    const health = await monitor.check();
    expect(health.status).toBe("healthy");
    expect(
      health.components.some((c) => c.componentId === "collaboration"),
    ).toBe(true);
    expect(monitor.probeLocal().length).toBeGreaterThan(0);
  });
});
