import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const CE = join(SRC, "creator-economy");

const ALLOWED_TOP_LEVEL = new Set([
  "README.md",
  "index.ts",
  "kernel",
  "workspace",
  "project-asset-foundation",
  "media-engine",
  "collaboration",
  "creator-workflow",
  "creator-e2e-workflow",
  "video-editing",
  "audio-editing",
  "design-editing",
  "unified-creative-project",
  "creator-economy",
  "studio-intelligence",
  "creator-experience",
  "olympus",
]);

const FORBIDDEN_PATH_FRAGMENTS = [
  "stripe",
  "paypal",
  "payment-gateway",
  "checkout",
  "oauth",
  "database",
  "ui-app",
  "frontend",
  "ffmpeg",
];

const FORBIDDEN_SOURCE_PATTERNS = [
  /from\s+["']express["']/i,
  /from\s+["']react["']/i,
  /from\s+["']stripe["']/i,
  /from\s+["']@paypal\//i,
  /\bstripe\b/i,
  /\bpaypal\b/i,
  /\bfetch\s*\(/,
];

const REQUIRED = [
  "creator-economy-foundation.ts",
  "types.ts",
  "identity",
  "marketplace",
  "trust",
  "business",
  "discovery",
  "governance",
  "accessibility",
  "verification",
];

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

describe("Architecture verification — Creator Economy Release 0.5", () => {
  it("allows creator-economy under src/", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("creator-economy");
  });

  it("exposes required module areas", () => {
    for (const name of REQUIRED) {
      expect(() => statSync(join(CE, name)), `Missing: ${name}`).not.toThrow();
    }
  });

  it("forbids payment gateways and UI stacks", () => {
    const files = walk(CE).filter((f) => f.endsWith(".ts"));
    for (const file of files) {
      const rel = relative(ROOT, file).replace(/\\/g, "/").toLowerCase();
      for (const fragment of FORBIDDEN_PATH_FRAGMENTS) {
        expect(rel.includes(fragment), `Forbidden path in ${rel}`).toBe(false);
      }
      const content = readFileSync(file, "utf8");
      for (const pattern of FORBIDDEN_SOURCE_PATTERNS) {
        expect(
          pattern.test(content),
          `Forbidden pattern ${pattern} in ${rel}`,
        ).toBe(false);
      }
    }
  });
});
