import { describe, expect, it, vi } from "vitest";
import { createPluginRegistry } from "../../src/kernel/plugin-registry/plugin-registry.js";

describe("PluginRegistry", () => {
  it("registers plugins in declared state", () => {
    const registry = createPluginRegistry();
    const plugin = registry.register({
      id: "qc-pack",
      name: "QC Pack",
      ownerId: "owner-1",
      riskClass: "low",
      requiredScopes: ["read:metadata"],
    });
    expect(plugin.state).toBe("declared");
  });

  it("enforces lifecycle transitions and hooks", () => {
    const registry = createPluginRegistry();
    const hook = vi.fn();
    registry.onLifecycle(hook);
    registry.register({
      id: "p1",
      name: "P1",
      ownerId: "o",
      riskClass: "medium",
      requiredScopes: [],
    });
    registry.transition("p1", "enabled");
    expect(registry.get("p1")?.state).toBe("enabled");
    expect(() => registry.transition("p1", "retired")).not.toThrow();
    expect(() => registry.transition("p1", "enabled")).toThrow(
      /Invalid plugin lifecycle/,
    );
    expect(hook).toHaveBeenCalled();
  });
});
