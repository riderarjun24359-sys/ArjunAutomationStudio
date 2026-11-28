import { describe, expect, it } from "vitest";
import { analyzeObsStats, estimateAverageBitrateKbps } from "../../apps/church-streaming/src/monitoring/stream-health";

describe("OBS stream health analysis", () => {
  it("returns unknown until OBS statistics arrive", () => {
    expect(analyzeObsStats(null).level).toBe("unknown");
  });
  it("reports healthy statistics without threshold alerts", () => {
    const report = analyzeObsStats({ activeFps: 30, cpuUsage: 35, memoryUsage: 512, outputSkippedFrames: 0, outputTotalFrames: 1000, renderSkippedFrames: 0, renderTotalFrames: 1000, averageFrameRenderTime: 4 });
    expect(report.level).toBe("healthy");
    expect(report.score).toBe(100);
  });
  it("detects dropped frames, rendering skips and high CPU", () => {
    const report = analyzeObsStats({ activeFps: 15, cpuUsage: 96, outputSkippedFrames: 80, outputTotalFrames: 1000, renderSkippedFrames: 70, renderTotalFrames: 1000, averageFrameRenderTime: 35 });
    expect(report.level).toBe("critical");
    expect(report.issues.length).toBeGreaterThanOrEqual(4);
  });
  it("does not divide by zero when OBS has no output frames", () => {
    const report = analyzeObsStats({ outputSkippedFrames: 0, outputTotalFrames: 0 });
    expect(report.metrics.outputDroppedPercent).toBeUndefined();
  });
});

describe("OBS stream bitrate estimate", () => {
  it("calculates average output bitrate from bytes and elapsed stream time", () => {
    expect(estimateAverageBitrateKbps(1_000_000, 10)).toBe(800);
  });
  it("returns unavailable for invalid counters or zero duration", () => {
    expect(estimateAverageBitrateKbps(1000, 0)).toBeUndefined();
    expect(estimateAverageBitrateKbps(-1, 10)).toBeUndefined();
    expect(estimateAverageBitrateKbps(undefined, 10)).toBeUndefined();
  });
});
