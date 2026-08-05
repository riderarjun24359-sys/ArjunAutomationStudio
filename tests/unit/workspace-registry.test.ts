import { describe, expect, it } from "vitest";
import { createWorkspaceRegistry } from "../../src/kernel/workspace-registry/workspace-registry.js";

describe("WorkspaceRegistry", () => {
  it("registers nested workspace definitions", () => {
    const registry = createWorkspaceRegistry();
    registry.register({
      id: "org-1",
      name: "Acme",
      kind: "organization",
      lifecycle: "active",
    });
    registry.register({
      id: "proj-1",
      name: "Campaign",
      kind: "project",
      parentId: "org-1",
      lifecycle: "active",
      ownerId: "user-1",
    });
    expect(registry.childrenOf("org-1")).toHaveLength(1);
    expect(registry.list({ kind: "project" })[0]?.id).toBe("proj-1");
  });

  it("rejects unknown parent", () => {
    const registry = createWorkspaceRegistry();
    expect(() =>
      registry.register({
        id: "child",
        name: "Child",
        kind: "project",
        parentId: "missing",
        lifecycle: "active",
      }),
    ).toThrow(/Parent workspace not found/);
  });
});
