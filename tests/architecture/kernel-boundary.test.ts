import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");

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
  "timeline",
  "marketplace",
  "asset-library",
  "asset_library",
  "authentication",
  "auth/",
  "media-processing",
  "ai/",
  "database",
  "ui-app",
  "frontend",
];

const FORBIDDEN_SOURCE_PATTERNS = [
  /from\s+["']express["']/i,
  /from\s+["']next["']/i,
  /from\s+["']react["']/i,
  /from\s+["']@prisma\//i,
  /from\s+["']mongoose["']/i,
  /from\s+["']passport["']/i,
  /from\s+["']axios["']/i,
  /\bjwt\.sign\b/i,
  /\bfetch\s*\(/,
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

describe("Architecture verification — kernel substrate", () => {
  it("allows kernel, workspace, project-asset, media-engine, collaboration, creator-workflow, and creator-e2e-workflow under src/", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("kernel");
  });

  it("does not introduce forbidden domain folders or deps in kernel source", () => {
    const files = walk(join(SRC, "kernel")).filter((f) => f.endsWith(".ts"));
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

  it("exposes the ten required kernel components", () => {
    const kernelDir = join(SRC, "kernel");
    const required = [
      "studio-kernel.ts",
      "module-registry",
      "workspace-registry",
      "navigation-registry",
      "event-bus",
      "shared-service-registry",
      "plugin-registry",
      "feature-flags",
      "configuration-registry",
      "health-monitor",
    ];
    for (const name of required) {
      const path = join(kernelDir, name);
      expect(
        () => statSync(path),
        `Missing kernel component: ${name}`,
      ).not.toThrow();
    }
  });

  it("keeps kernel free of workspace framework imports (one-way dependency)", () => {
    const files = walk(join(SRC, "kernel")).filter((f) => f.endsWith(".ts"));
    for (const file of files) {
      const rel = relative(ROOT, file).replace(/\\/g, "/");
      const content = readFileSync(file, "utf8");
      expect(
        content.includes("/workspace/"),
        `Kernel must not import workspace framework: ${rel}`,
      ).toBe(false);
      expect(content.includes("../workspace")).toBe(false);
    }
  });
});
