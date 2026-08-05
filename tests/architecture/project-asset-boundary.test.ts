import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const FOUNDATION = join(SRC, "project-asset-foundation");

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
  "transcod",
  "ffmpeg",
  "ai/",
  "ai-editing",
  "rendering",
  "database",
  "ui-app",
  "frontend",
  "billing",
];

const FORBIDDEN_SOURCE_PATTERNS = [
  /from\s+["']express["']/i,
  /from\s+["']next["']/i,
  /from\s+["']react["']/i,
  /from\s+["']@prisma\//i,
  /from\s+["']mongoose["']/i,
  /from\s+["']passport["']/i,
  /from\s+["']axios["']/i,
  /from\s+["']fluent-ffmpeg["']/i,
  /\bjwt\.sign\b/i,
  /\bfetch\s*\(/,
  /\bffmpeg\b/i,
  /\btranscode\b/i,
];

const REQUIRED_MODULES = [
  "foundation.ts",
  "project-registry",
  "workspace-projects",
  "folder-manager",
  "asset-registry",
  "asset-metadata-engine",
  "asset-tagging",
  "asset-search-index",
  "version-history",
  "import-queue",
  "export-queue",
  "recent-files",
  "favorites",
  "collections",
  "archive-system",
  "asset-health-monitor",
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

describe("Architecture verification — project & asset foundation", () => {
  it("allows kernel + workspace + project-asset + media-engine under src/", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("project-asset-foundation");
  });

  it("exposes the fifteen required foundation modules", () => {
    for (const name of REQUIRED_MODULES) {
      const path = join(FOUNDATION, name);
      expect(
        () => statSync(path),
        `Missing foundation module: ${name}`,
      ).not.toThrow();
    }
  });

  it("keeps foundation source free of forbidden domains", () => {
    const files = walk(FOUNDATION).filter((f) => f.endsWith(".ts"));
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

  it("only allows foundation code to import kernel, workspace, or relative modules", () => {
    const files = walk(FOUNDATION).filter((f) => f.endsWith(".ts"));
    for (const file of files) {
      const rel = relative(ROOT, file).replace(/\\/g, "/");
      const content = readFileSync(file, "utf8");
      const importRe = /from\s+["']([^"']+)["']/g;
      let match: RegExpExecArray | null;
      while ((match = importRe.exec(content)) !== null) {
        const spec = match[1]!;
        expect(
          spec.startsWith("."),
          `${rel} has non-relative import: ${spec}`,
        ).toBe(true);

        const lowered = spec.toLowerCase();
        for (const fragment of FORBIDDEN_PATH_FRAGMENTS) {
          expect(
            lowered.includes(fragment),
            `${rel} imports forbidden fragment via ${spec}`,
          ).toBe(false);
        }
      }
    }
  });

  it("does not introduce editor/marketplace/media-processing/AI/rendering product domains under src/", () => {
    const files = walk(SRC).filter((f) => f.endsWith(".ts"));
    for (const file of files) {
      const rel = relative(ROOT, file).replace(/\\/g, "/").toLowerCase();
      // Release 0.5 Creator Economy marketplace foundation is an allowed domain
      if (rel.includes("/creator-economy/")) continue;
      for (const fragment of [
        "/editor/",
        "/marketplace/",
        "/media-processing/",
        "/rendering/",
        "/ai-editing/",
      ]) {
        expect(rel.includes(fragment), `Forbidden domain path: ${rel}`).toBe(
          false,
        );
      }
      // Timeline product editor is forbidden; timeline-data-model under media-engine is allowed
      if (rel.includes("/timeline/") && !rel.includes("/media-engine/")) {
        expect.fail(`Forbidden timeline product path: ${rel}`);
      }
    }
  });
});
