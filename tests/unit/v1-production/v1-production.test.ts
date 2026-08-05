import { describe, expect, it } from "vitest";
import {
  createStudioFacade,
  createV1ProductionGate,
  createVisionFlow,
  V1_PRODUCTION_VERSION,
  VISION_FLOW_STAGES,
} from "../../../src/v1-production/index.js";

describe("V1 Production Program", () => {
  it("wires full vision flow Learn→Grow", () => {
    const flow = createVisionFlow();
    expect(flow.isFullyWired()).toBe(true);
    expect(flow.stages()).toEqual([...VISION_FLOW_STAGES]);
    expect(flow.node("sell")?.route).toBe("/marketplace");
  });

  it("registers all Program A surfaces", () => {
    const facade = createStudioFacade();
    facade.boot();
    expect(facade.lifecycle()).toBe("booted");
    expect(facade.surfaces().length).toBeGreaterThanOrEqual(10);
    expect(facade.surface("timeline")?.path).toBe("/workspace/timeline");
    expect(facade.primaryNav().some((n) => n.id === "home")).toBe(true);
  });

  it("passes Programs A–E readiness gate", () => {
    const gate = createV1ProductionGate({
      phoenixPreserved: true,
      paymentsAbsent: true,
    });
    const report = gate.evaluate();
    expect(report.version).toBe(V1_PRODUCTION_VERSION);
    expect(report.ok).toBe(true);
    expect(report.phoenixPreserved).toBe(true);
    expect(report.programs).toHaveLength(5);
    expect(report.score.score).toBeGreaterThanOrEqual(90);
  });
});
