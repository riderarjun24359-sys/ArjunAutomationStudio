import { describe, expect, it, vi } from "vitest";
import { createStudioKernel } from "../../src/kernel/studio-kernel.js";

describe("StudioKernel integration", () => {
  it("boots registries and emits kernel.booted", () => {
    const kernel = createStudioKernel();
    const onBoot = vi.fn();
    kernel.events.subscribe("kernel.booted", onBoot);
    kernel.boot();

    expect(kernel.lifecycle).toBe("booted");
    expect(onBoot).toHaveBeenCalledWith({ version: kernel.version });
    expect(kernel.modules.has("M0")).toBe(true);
    expect(kernel.navigation.listRegions().length).toBe(9);
    expect(kernel.featureFlags.has("kernel.diagnostics")).toBe(true);
    expect(kernel.config.get<string>("kernel.name")).toContain("Kernel");
  });

  it("coordinates registries, events, plugins, and health", async () => {
    const kernel = createStudioKernel();
    kernel.boot();

    const lifecycleEvents: string[] = [];
    kernel.events.subscribe("plugin.lifecycle", (p) => {
      lifecycleEvents.push(`${p.from}->${p.to}`);
    });

    kernel.workspaces.register({
      id: "org",
      name: "Org",
      kind: "organization",
      lifecycle: "active",
    });
    kernel.navigation.registerNode({
      id: "home.root",
      regionId: "home-of-work",
      label: "Home",
    });
    kernel.services.register({
      id: "echo",
      factory: () => ({ echo: (s: string) => s }),
    });
    kernel.plugins.register({
      id: "test-double",
      name: "Test Double",
      ownerId: "tester",
      riskClass: "low",
      requiredScopes: ["kernel:read"],
    });
    kernel.plugins.transition("test-double", "enabled");
    kernel.featureFlags.override("kernel.diagnostics", true);
    kernel.config.override("kernel.environment", "test");

    expect(kernel.services.resolve<{ echo: (s: string) => string }>("echo").echo("ok")).toBe(
      "ok",
    );
    expect(lifecycleEvents).toContain("declared->enabled");
    expect(kernel.featureFlags.isEnabled("kernel.diagnostics")).toBe(true);
    expect(kernel.config.get<string>("kernel.environment")).toBe("test");

    const health = await kernel.checkHealth();
    expect(health.status).toBe("healthy");
    expect(health.components.length).toBeGreaterThanOrEqual(9);
  });

  it("shuts down cleanly", () => {
    const kernel = createStudioKernel();
    kernel.boot();
    const onShutdown = vi.fn();
    kernel.events.subscribe("kernel.shutdown", onShutdown);
    kernel.shutdown("test-complete");
    expect(onShutdown).toHaveBeenCalledWith({ reason: "test-complete" });
    expect(kernel.lifecycle).toBe("shutdown");
    expect(() => kernel.boot()).toThrow(/shut down/);
  });
});
