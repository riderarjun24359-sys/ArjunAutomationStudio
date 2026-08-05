import { describe, expect, it } from "vitest";
import { createSharedServiceRegistry } from "../../src/kernel/shared-service-registry/shared-service-registry.js";

describe("SharedServiceRegistry", () => {
  it("resolves singleton services", () => {
    const registry = createSharedServiceRegistry();
    let calls = 0;
    registry.register({
      id: "clock",
      factory: () => {
        calls += 1;
        return { now: () => 42 };
      },
    });
    const a = registry.resolve<{ now: () => number }>("clock");
    const b = registry.resolve<{ now: () => number }>("clock");
    expect(a).toBe(b);
    expect(calls).toBe(1);
    expect(a.now()).toBe(42);
  });

  it("creates transient instances when singleton is false", () => {
    const registry = createSharedServiceRegistry();
    registry.register({
      id: "token",
      singleton: false,
      factory: () => ({ id: Math.random() }),
    });
    const a = registry.resolve<{ id: number }>("token");
    const b = registry.resolve<{ id: number }>("token");
    expect(a).not.toBe(b);
  });

  it("tryResolve returns undefined for missing services", () => {
    const registry = createSharedServiceRegistry();
    expect(registry.tryResolve("missing")).toBeUndefined();
  });
});
