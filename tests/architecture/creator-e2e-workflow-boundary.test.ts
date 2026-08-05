import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const E2E = join(SRC, "creator-e2e-workflow");
const CW = join(SRC, "creator-workflow");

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
  "editor",
  "marketplace",
  "publishing",
  "authentication",
  "auth/",
  "ai-editing",
  "ai/",
  "effects",
  "transitions",
  "rendering",
  "billing",
  "oauth",
  "database",
  "ui-app",
  "frontend",
  "ffmpeg",
];

const FORBIDDEN_SOURCE_PATTERNS = [
  /from\s+["']express["']/i,
  /from\s+["']next["']/i,
  /from\s+["']react["']/i,
  /from\s+["']@prisma\//i,
  /from\s+["']mongoose["']/i,
  /from\s+["']passport["']/i,
  /from\s+["']axios["']/i,
  /from\s+["']ws["']/i,
  /from\s+["']socket\.io["']/i,
  /\bjwt\.sign\b/i,
  /\bfetch\s*\(/,
  /\boauth\b/i,
];

const FORBIDDEN_PRODUCT_DOMAINS = [
  "/editor/",
  "/marketplace/",
  "/publishing/",
  "/ai-editing/",
  "/effects/",
  "/transitions/",
  "/rendering/",
  "/billing/",
  "/authentication/",
];

const REQUIRED_E2E_MODULES = [
  "creator-e2e-workflow.ts",
  "workflow-definition",
  "workflow-state-machine",
  "workflow-runner",
  "work-queue",
  "deliverable-package",
  "review-readiness",
  "step-handlers",
  "workflow-health-monitor",
];

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...walk(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

describe("Architecture verification — creator e2e workflow", () => {
  it("allows creator-workflow and creator-e2e-workflow under src/", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("creator-workflow");
    expect(top).toContain("creator-e2e-workflow");
  });

  it("exposes required e2e workflow modules", () => {
    for (const name of REQUIRED_E2E_MODULES) {
      const path = join(E2E, name);
      expect(
        () => statSync(path),
        `Missing e2e workflow module: ${name}`,
      ).not.toThrow();
    }
    expect(() => statSync(join(CW, "creator-workflow-foundation.ts"))).not.toThrow();
    expect(() => statSync(join(CW, "step-catalog"))).not.toThrow();
  });

  it("keeps workflow packages free of forbidden product domains and UI deps", () => {
    const files = [...walk(E2E), ...walk(CW)].filter((f) => f.endsWith(".ts"));
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const rel = relative(ROOT, file).replace(/\\/g, "/").toLowerCase();
      for (const fragment of FORBIDDEN_PATH_FRAGMENTS) {
        expect(rel.includes(fragment), `Forbidden path fragment in ${rel}`).toBe(
          false,
        );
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

  it("does not introduce forbidden product domains under src/", () => {
    const files = walk(SRC).filter((f) => f.endsWith(".ts"));
    for (const file of files) {
      const rel = relative(ROOT, file).replace(/\\/g, "/").toLowerCase();
      if (rel.includes("/creator-economy/")) continue;
      for (const fragment of FORBIDDEN_PRODUCT_DOMAINS) {
        expect(rel.includes(fragment), `Forbidden domain path: ${rel}`).toBe(
          false,
        );
      }
    }
  });

  it("documents deliverable package as logical (not zip/render)", () => {
    const path = join(E2E, "deliverable-package", "deliverable-package.ts");
    const content = readFileSync(path, "utf8");
    expect(content).toMatch(/no zip/i);
  });
});
