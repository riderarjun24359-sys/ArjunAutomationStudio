import { describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);
const { collectSystemDiagnostics } = require("../../apps/church-streaming/electron/system-diagnostics.cjs") as {
  collectSystemDiagnostics: (root: string, providers?: Record<string, unknown>) => {
    generatedAt: string;
    system: Record<string, unknown>;
    storage: { available: boolean; totalBytes: number | null; freeBytes: number | null };
    network: { detectedInterfaceCount: number; nonLoopbackInterfaceCount: number; internetConnectivityVerified: false };
    privacy: Record<string, boolean>;
  };
};

describe("privacy-safe system diagnostics", () => {
  it("reports system resource data without exposing private network or host identifiers", () => {
    const directory = mkdtempSync(path.join(tmpdir(), "church-diagnostics-"));
    try {
      const report = collectSystemDiagnostics(directory, {
        platform: "darwin", arch: "arm64", release: "test-release",
        totalMemory: 16_000, freeMemory: 8_000, cpus: [{}, {}, {}, {}], uptime: 120,
        networkInterfaces: () => ({
          en0: [{ address: "192.168.1.44", netmask: "255.255.255.0", family: "IPv4", mac: "aa:bb", internal: false }],
          lo0: [{ address: "127.0.0.1", family: "IPv4", mac: "00:00", internal: true }],
        }),
        statfs: () => ({ blocks: 100, bsize: 4096, bavail: 25 }),
      });
      expect(report.system).toMatchObject({ platform: "darwin", architecture: "arm64", cpuCoreCount: 4, totalMemoryBytes: 16_000, freeMemoryBytes: 8_000, uptimeSeconds: 120 });
      expect(report.storage).toEqual({ available: true, totalBytes: 409_600, freeBytes: 102_400 });
      expect(report.network).toMatchObject({ detectedInterfaceCount: 2, nonLoopbackInterfaceCount: 1, internetConnectivityVerified: false });
      expect(Object.values(report.privacy).every((value) => value === false)).toBe(true);
      expect(JSON.stringify(report)).not.toContain("192.168.1.44");
      expect(JSON.stringify(report)).not.toContain("aa:bb");
    } finally { rmSync(directory, { recursive: true, force: true }); }
  });

  it("reports unavailable disk data honestly instead of inventing capacity", () => {
    const directory = mkdtempSync(path.join(tmpdir(), "church-diagnostics-"));
    try {
      const report = collectSystemDiagnostics(directory, { statfs: () => { throw new Error("not available"); } });
      expect(report.storage).toEqual({ available: false, totalBytes: null, freeBytes: null });
    } finally { rmSync(directory, { recursive: true, force: true }); }
  });
});
