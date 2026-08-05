import { describe, expect, it } from "vitest";
import {
  createModuleRegistry,
  seedCoreModulePlaceholders,
} from "../../src/kernel/module-registry/module-registry.js";

describe("ModuleRegistry", () => {
  it("registers and retrieves module metadata", () => {
    const registry = createModuleRegistry();
    registry.register({
      id: "M0",
      name: "Studio Kernel",
      role: "substrate",
      status: "kernel",
      capabilities: [{ id: "events", description: "bus" }],
    });
    expect(registry.has("M0")).toBe(true);
    expect(registry.get("M0")?.name).toBe("Studio Kernel");
    expect(registry.size()).toBe(1);
  });

  it("rejects duplicate registration", () => {
    const registry = createModuleRegistry();
    seedCoreModulePlaceholders(registry);
    expect(() =>
      registry.register({
        id: "M0",
        name: "dup",
        role: "x",
        status: "placeholder",
        capabilities: [],
      }),
    ).toThrow(/already registered/);
  });

  it("seeds core placeholders", () => {
    const registry = createModuleRegistry();
    seedCoreModulePlaceholders(registry);
    expect(registry.list().some((m) => m.id === "M0")).toBe(true);
    expect(registry.get("M0")?.status).toBe("kernel");
  });
});
