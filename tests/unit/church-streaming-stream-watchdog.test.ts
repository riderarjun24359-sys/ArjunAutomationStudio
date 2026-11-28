import { describe, expect, it } from "vitest";
import { analyzeStreamWatchdog } from "../../apps/church-streaming/src/monitoring/stream-watchdog";

describe("OBS stream watchdog", () => {
  it("stays idle when no stream is active", () => {
    expect(analyzeStreamWatchdog({ outputActive: false }).level).toBe("idle");
  });

  it("reports a healthy stream without congestion or dropped frames", () => {
    const report = analyzeStreamWatchdog({ outputActive: true, outputCongestion: 0.1, outputSkippedFrames: 0, outputTotalFrames: 1000 });
    expect(report.level).toBe("healthy");
    expect(report.alerts).toEqual([]);
    expect(report.congestionPercent).toBe(10);
  });

  it("warns on elevated congestion and skipped output frames", () => {
    const report = analyzeStreamWatchdog({ outputActive: true, outputCongestion: 0.55, outputSkippedFrames: 20, outputTotalFrames: 1000 });
    expect(report.level).toBe("warning");
    expect(report.alerts).toHaveLength(2);
  });

  it("marks reconnecting and critical congestion as critical", () => {
    const report = analyzeStreamWatchdog({ outputActive: true, outputReconnecting: true, outputCongestion: 0.9, outputSkippedFrames: 80, outputTotalFrames: 1000 });
    expect(report.level).toBe("critical");
    expect(report.alerts.length).toBeGreaterThanOrEqual(2);
  });

  it("does not divide by zero or emit non-finite percentages", () => {
    const report = analyzeStreamWatchdog({ outputActive: true, outputCongestion: Number.NaN, outputSkippedFrames: 1, outputTotalFrames: 0 });
    expect(report.droppedPercent).toBeUndefined();
    expect(report.congestionPercent).toBeUndefined();
  });
});
