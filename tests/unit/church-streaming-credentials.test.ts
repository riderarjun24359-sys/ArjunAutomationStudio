import { afterEach, describe, expect, it, vi } from "vitest";
import { createRequire } from "node:module";
import { mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);
const { CredentialVault } = require("../../apps/church-streaming/electron/credential-vault.cjs") as {
  CredentialVault: new (filePath: string, safeStorage: Record<string, unknown>, platform?: string) => {
    saveSecret: (key: string, value: string) => { saved: boolean };
    getSecret: (key: string) => string | null;
    deleteSecret: (key: string) => boolean;
  };
};
const directories: string[] = [];
function makeVault(options: { available?: boolean; platform?: string; backend?: string } = {}) {
  const directory = mkdtempSync(path.join(tmpdir(), "church-credential-vault-"));
  directories.push(directory);
  const safeStorage = {
    isEncryptionAvailable: vi.fn(() => options.available !== false),
    getSelectedStorageBackend: vi.fn(() => options.backend ?? "dpapi"),
    encryptString: (value: string) => Buffer.from("os-encrypted:" + value, "utf8"),
    decryptString: (value: Buffer) => {
      const text = value.toString("utf8");
      if (!text.startsWith("os-encrypted:")) throw new Error("invalid cipher");
      return text.slice("os-encrypted:".length);
    },
  };
  return {
    vault: new CredentialVault(path.join(directory, "credentials.enc"), safeStorage, options.platform ?? "win32"),
    filePath: path.join(directory, "credentials.enc"),
  };
}
afterEach(() => {
  for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

describe("OS-backed credential vault", () => {
  it("stores only encrypted values and retrieves them through the OS storage adapter", () => {
    const { vault, filePath } = makeVault();
    expect(vault.saveSecret("obs.password", "church-obs-secret")).toEqual({ saved: true });
    const persisted = readFileSync(filePath, "utf8");
    expect(persisted).not.toContain("church-obs-secret");
    expect(vault.getSecret("obs.password")).toBe("church-obs-secret");
    if (process.platform !== "win32") expect(statSync(filePath).mode & 0o777).toBe(0o600);
  });

  it("keeps independent secrets and deletes only the requested key", () => {
    const { vault, filePath } = makeVault();
    vault.saveSecret("obs.password", "obs-secret");
    vault.saveSecret("openlp.password", "openlp-secret");
    expect(vault.deleteSecret("obs.password")).toBe(true);
    expect(vault.getSecret("obs.password")).toBeNull();
    expect(vault.getSecret("openlp.password")).toBe("openlp-secret");
    expect(vault.deleteSecret("openlp.password")).toBe(true);
    expect(() => readFileSync(filePath)).toThrow();
  });

  it("rejects unsupported keys and invalid values", () => {
    const { vault } = makeVault();
    expect(() => vault.saveSecret("custom.path", "secret")).toThrow(/unsupported/i);
    expect(() => vault.saveSecret("obs.password", "")).toThrow(/1 to 8192/i);
    expect(() => vault.saveSecret("obs.password", "x".repeat(8193))).toThrow(/1 to 8192/i);
  });

  it("refuses to store secrets when OS encryption is unavailable", () => {
    const { vault } = makeVault({ available: false });
    expect(() => vault.saveSecret("obs.password", "secret")).toThrow(/OS credential encryption is unavailable/i);
  });

  it("refuses insecure Linux fallback storage", () => {
    const { vault } = makeVault({ platform: "linux", backend: "basic_text" });
    expect(() => vault.saveSecret("obs.password", "secret")).toThrow(/secure Linux/i);
  });

  it("detects corrupted vault data without overwriting it", () => {
    const { vault, filePath } = makeVault();
    const fs = require("node:fs") as typeof import("node:fs");
    fs.writeFileSync(filePath, "{not-json");
    expect(() => vault.saveSecret("obs.password", "secret")).toThrow(/unreadable/i);
    expect(readFileSync(filePath, "utf8")).toBe("{not-json");
  });
});
