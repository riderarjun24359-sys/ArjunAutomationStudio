import { describe, expect, it } from "vitest";
import { createProjectOlympus } from "../../src/olympus/index.js";

describe("Olympus performance budgets", () => {
  it("startup sample is recorded within budget", () => {
    const olympus = createProjectOlympus();
    olympus.boot();
    const samples = olympus.performance.lastSamples();
    const startup = samples.find((s) => s.budgetId === "startup");
    expect(startup).toBeDefined();
    expect(startup!.withinBudget).toBe(true);
  });

  it("workspace switch and large-project hooks stay in budget", () => {
    const olympus = createProjectOlympus();
    olympus.boot();

    const ws = olympus.shell.workspaces.create({
      id: "ws-oly-1",
      name: "Olympus WS",
      kind: "project",
    });
    olympus.projects.openWorkspace(ws.id);
    const switchSample = olympus.performance.measureWorkspaceSwitch(() => {
      olympus.projects.switchWorkspace(ws.id);
    });
    expect(switchSample.withinBudget).toBe(true);

    const large = olympus.performance.optimizeLargeProject(5000);
    expect(large.windowed).toBe(true);
    expect(large.recommendedBatch).toBeGreaterThan(0);
  });

  it("background tick advances jobs", () => {
    const olympus = createProjectOlympus();
    olympus.performance.enqueueBackground("index");
    const after = olympus.performance.tickBackground();
    expect(after.some((j) => j.status === "running" || j.status === "done")).toBe(
      true,
    );
  });
});
