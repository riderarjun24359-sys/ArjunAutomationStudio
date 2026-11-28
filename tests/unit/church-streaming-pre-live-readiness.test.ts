import { describe, expect, it } from "vitest";
import { evaluatePreLiveReadiness } from "../../apps/church-streaming/src/monitoring/pre-live-readiness";

describe("pre-live readiness", () => {
  it("blocks when OBS is disconnected and does not pretend scene checks passed", () => {
    const report = evaluatePreLiveReadiness({ obsConnected: false, sceneCount: 0, selectedScene: "", audioMeterCount: 0, streamReconnecting: false, openlpConnected: false, openlpServiceItemCount: 0, diskAvailable: false, diskFreeBytes: null });
    expect(report.level).toBe("blocked");
    expect(report.checks.find((check) => check.id === "obs")?.status).toBe("blocked");
    expect(report.checks.find((check) => check.id === "scenes")?.status).toBe("blocked");
  });

  it("requires operator attention when audio meters have not reported", () => {
    const report = evaluatePreLiveReadiness({ obsConnected: true, sceneCount: 3, selectedScene: "Main", audioMeterCount: 0, streamReconnecting: false, openlpConnected: true, openlpServiceItemCount: 4, diskAvailable: true, diskFreeBytes: 8 * 1024 * 1024 * 1024 });
    expect(report.level).toBe("attention");
    expect(report.checks.find((check) => check.id === "scenes")?.status).toBe("pass");
    expect(report.checks.find((check) => check.id === "audio-meters")?.status).toBe("warning");
  });

  it("blocks while OBS reports reconnecting output", () => {
    const report = evaluatePreLiveReadiness({ obsConnected: true, sceneCount: 2, selectedScene: "Worship", audioMeterCount: 2, streamReconnecting: true, openlpConnected: true, openlpServiceItemCount: 2, diskAvailable: true, diskFreeBytes: 8 * 1024 * 1024 * 1024 });
    expect(report.level).toBe("blocked");
    expect(report.checks.find((check) => check.id === "stream-output")?.status).toBe("blocked");
  });

  it("reports ready only when all observable checks pass", () => {
    const report = evaluatePreLiveReadiness({ obsConnected: true, sceneCount: 4, selectedScene: "Main", audioMeterCount: 3, streamReconnecting: false, openlpConnected: true, openlpServiceItemCount: 5, diskAvailable: true, diskFreeBytes: 12 * 1024 * 1024 * 1024 });
    expect(report.level).toBe("ready");
    expect(report.checks.every((check) => check.status === "pass")).toBe(true);
  });

  it("warns when OpenLP is offline and service items are absent", () => {
    const report = evaluatePreLiveReadiness({ obsConnected: true, sceneCount: 2, selectedScene: "Main", audioMeterCount: 2, streamReconnecting: false, openlpConnected: false, openlpServiceItemCount: 0, diskAvailable: true, diskFreeBytes: 8 * 1024 * 1024 * 1024 });
    expect(report.level).toBe("attention");
    expect(report.checks.find((check) => check.id === "openlp")?.status).toBe("warning");
    expect(report.checks.find((check) => check.id === "openlp-service")?.status).toBe("warning");
  });

  it("blocks critical low disk space and warns below 5 GiB", () => {
    const base = { obsConnected: true, sceneCount: 2, selectedScene: "Main", audioMeterCount: 2, streamReconnecting: false, openlpConnected: true, openlpServiceItemCount: 2, diskAvailable: true };
    const critical = evaluatePreLiveReadiness({ ...base, diskFreeBytes: 512 * 1024 * 1024 });
    expect(critical.checks.find((check) => check.id === "disk-space")?.status).toBe("blocked");
    const warning = evaluatePreLiveReadiness({ ...base, diskFreeBytes: 3 * 1024 * 1024 * 1024 });
    expect(warning.checks.find((check) => check.id === "disk-space")?.status).toBe("warning");
  });

  it("warns instead of guessing when disk capacity cannot be read", () => {
    const report = evaluatePreLiveReadiness({ obsConnected: true, sceneCount: 2, selectedScene: "Main", audioMeterCount: 2, streamReconnecting: false, openlpConnected: true, openlpServiceItemCount: 2, diskAvailable: false, diskFreeBytes: null });
    expect(report.checks.find((check) => check.id === "disk-space")?.status).toBe("warning");
  });

});
