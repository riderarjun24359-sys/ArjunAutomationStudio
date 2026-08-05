import { describe, expect, it, vi } from "vitest";
import { createCollaborationFoundation } from "../../src/collaboration/collaboration-foundation.js";
import { createStudioShell } from "../../src/workspace/studio-shell.js";

describe("Collaboration & Review Foundation integration", () => {
  it("boots with services, feature flag, M3/M8 capabilities, and health probes", async () => {
    const collab = createCollaborationFoundation();
    const onBoot = vi.fn();
    collab.kernel.events.subscribe("collaboration.booted", onBoot);

    collab.boot();

    expect(collab.lifecycle).toBe("booted");
    expect(collab.kernel.lifecycle).toBe("booted");
    expect(onBoot).toHaveBeenCalledWith({ version: collab.version });
    expect(collab.kernel.services.has("collaboration.foundation")).toBe(true);
    expect(
      collab.kernel.featureFlags.isEnabled("collaboration.foundation"),
    ).toBe(true);
    expect(
      collab.kernel.modules
        .get("M0")
        ?.capabilities.some((c) => c.id === "collaboration-review-foundation"),
    ).toBe(true);
    expect(collab.kernel.modules.get("M3")?.status).toBe("kernel");
    expect(collab.kernel.modules.get("M8")?.status).toBe("kernel");
    expect(collab.permissions.listRoles().length).toBeGreaterThan(0);

    const health = await collab.kernel.checkHealth();
    expect(health.status).toBe("healthy");
    expect(
      health.components.some((c) => c.componentId === "collaboration"),
    ).toBe(true);
  });

  it("runs membership → permissions → review → comments/annotations/mentions → approval → tasks → presence → notifications → activity/history/audit", () => {
    const shell = createStudioShell();
    const collab = createCollaborationFoundation({ shell });
    collab.boot();

    shell.workspaces.create({
      id: "ws-1",
      name: "Studio A",
      kind: "project",
    });

    const ctx = collab.registry.register({
      id: "ctx-1",
      name: "Episode review",
      workspaceId: "ws-1",
      projectId: "p1",
    });

    collab.team.addMember({
      workspaceId: "ws-1",
      actorId: "alice",
      role: "builder",
    });
    collab.team.addMember({
      workspaceId: "ws-1",
      actorId: "bob",
      role: "reviewer",
    });
    collab.team.addMember({
      workspaceId: "ws-1",
      actorId: "carol",
      role: "operator",
    });

    expect(
      collab.permissions.check("ws-1", "alice", "review.open-session").allowed,
    ).toBe(true);
    collab.permissions.assert("ws-1", "bob", "review.approve");

    const target = { kind: "version" as const, id: "v1" };
    const session = collab.reviewSessions.open({
      title: "Picture lock review",
      workspaceId: "ws-1",
      openedBy: "alice",
      targets: [target],
      participants: ["bob"],
      contextId: ctx.id,
    });

    const comment = collab.comments.create({
      target,
      authorId: "bob",
      body: "Please check pacing @alice",
      workspaceId: "ws-1",
      contextId: ctx.id,
    });
    const mentionHits = collab.mentions.extractAndStore({
      text: comment.body,
      sourceType: "comment",
      sourceId: comment.id,
      mentionedBy: "bob",
      knownActors: ["alice", "bob"],
    });
    expect(mentionHits).toHaveLength(1);

    collab.annotations.create({
      target,
      authorId: "bob",
      body: "Cut on beat",
      timecodeMs: 4500,
      frame: 108,
      workspaceId: "ws-1",
      contextId: ctx.id,
    });

    const approval = collab.approvals.create({
      sessionId: session.id,
      target,
      createdBy: "alice",
    });
    collab.approvals.submit(approval.id, "alice");
    collab.approvals.approve(approval.id, "bob", "Approved for client");

    const task = collab.tasks.create({
      title: "Prep delivery package",
      workspaceId: "ws-1",
      createdBy: "carol",
      sessionId: session.id,
      target,
    });
    collab.tasks.assign(task.id, "alice", "carol");
    collab.tasks.complete(task.id, "alice");

    collab.presence.heartbeat(ctx.id, "alice", "online");
    collab.presence.heartbeat(ctx.id, "bob", "away");
    expect(collab.presence.list(ctx.id)).toHaveLength(2);

    expect(
      collab.notifications.list({ source: "review-session.opened" }).length,
    ).toBeGreaterThan(0);
    expect(
      collab.notifications.list({ source: "mention.created" }).length,
    ).toBeGreaterThan(0);
    expect(shell.notifications.list().length).toBeGreaterThan(0);

    expect(
      collab.activity.list({ workspaceId: "ws-1" }).length,
    ).toBeGreaterThan(0);
    expect(collab.reviewHistory.listForSession(session.id).length).toBeGreaterThan(
      0,
    );
    expect(
      collab.reviewHistory.list({ decision: "approved" }),
    ).toHaveLength(1);
    expect(
      collab.audit.list({ action: "review.approve" }).length,
    ).toBeGreaterThan(0);

    collab.reviewSessions.close(session.id, "alice");
    expect(collab.reviewSessions.get(session.id)?.status).toBe("closed");
  });
});
