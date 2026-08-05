import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createCollaborationRegistry } from "../../src/collaboration/collaboration-registry/collaboration-registry.js";
import { createTeamWorkspaceManager } from "../../src/collaboration/team-workspace-manager/team-workspace-manager.js";
import { createRolePermissionLayer } from "../../src/collaboration/role-permission-layer/role-permission-layer.js";

describe("Collaboration registry, team, permissions", () => {
  it("registers workspace/project scoped collaboration contexts", () => {
    const events = createEventBus();
    const registered = vi.fn();
    events.subscribe("collaboration.context.registered", registered);
    const registry = createCollaborationRegistry({ events });

    const ctx = registry.register({
      id: "ctx-1",
      name: "Campaign review",
      workspaceId: "ws-1",
      projectId: "p1",
    });

    expect(ctx.workspaceId).toBe("ws-1");
    expect(registry.list({ workspaceId: "ws-1" })).toHaveLength(1);
    expect(registered).toHaveBeenCalledWith({
      contextId: "ctx-1",
      workspaceId: "ws-1",
      projectId: "p1",
    });
  });

  it("rejects contexts without workspace or project scope", () => {
    const registry = createCollaborationRegistry({ events: createEventBus() });
    expect(() =>
      registry.register({ id: "x", name: "orphan" }),
    ).toThrow(/workspaceId and\/or projectId/);
  });

  it("manages team membership and role-based permissions", () => {
    const events = createEventBus();
    const team = createTeamWorkspaceManager({ events });
    const permissions = createRolePermissionLayer({ team });
    permissions.seedDefaults();

    team.addMember({
      workspaceId: "ws-1",
      actorId: "alice",
      role: "reviewer",
    });
    team.addMember({
      workspaceId: "ws-1",
      actorId: "bob",
      role: "builder",
    });

    expect(permissions.check("ws-1", "alice", "review.approve").allowed).toBe(
      true,
    );
    expect(permissions.check("ws-1", "bob", "review.approve").allowed).toBe(
      false,
    );
    expect(permissions.check("ws-1", "carol", "review.comment").allowed).toBe(
      false,
    );
    expect(() =>
      permissions.assert("ws-1", "bob", "review.approve"),
    ).toThrow(/lacks permission/);
  });

  it("validates workspace existence when callback provided", () => {
    const team = createTeamWorkspaceManager({
      events: createEventBus(),
      workspaceExists: (id) => id === "ws-ok",
    });
    expect(() =>
      team.addMember({
        workspaceId: "missing",
        actorId: "a1",
        role: "owner",
      }),
    ).toThrow(/Workspace not found/);
    expect(
      team.addMember({
        workspaceId: "ws-ok",
        actorId: "a1",
        role: "owner",
      }).role,
    ).toBe("owner");
  });
});
