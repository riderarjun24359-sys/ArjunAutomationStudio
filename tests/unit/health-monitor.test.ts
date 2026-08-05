import { describe, expect, it } from "vitest";
import {
  createHealthMonitor,
  healthyProbe,
} from "../../src/kernel/health-monitor/health-monitor.js";

describe("HealthMonitor", () => {
  it("aggregates component health to worst status", async () => {
    const monitor = createHealthMonitor();
    monitor.register("a", healthyProbe("a"));
    monitor.register("b", () => ({
      componentId: "b",
      status: "degraded",
      message: "slow",
      checkedAt: new Date(),
    }));
    const aggregate = await monitor.checkAll();
    expect(aggregate.status).toBe("degraded");
    expect(aggregate.components).toHaveLength(2);
  });

  it("marks throwing probes unhealthy", async () => {
    const monitor = createHealthMonitor();
    monitor.register("bad", () => {
      throw new Error("boom");
    });
    const report = await monitor.checkAll();
    expect(report.status).toBe("unhealthy");
  });
});
