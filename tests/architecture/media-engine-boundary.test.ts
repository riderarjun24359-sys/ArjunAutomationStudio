import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const MEDIA = join(SRC, "media-engine");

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
  "rendering-ui",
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
  /from\s+["']fluent-ffmpeg["']/i,
  /\bjwt\.sign\b/i,
  /\bfetch\s*\(/,
  /\bffmpeg\b/i,
];

const REQUIRED_MODULES = [
  "media-engine.ts",
  "media-registry",
  "media-pipeline-manager",
  "media-metadata-extraction",
  "thumbnail-generator",
  "preview-generator",
  "media-validation",
  "media-health-monitor",
  "format-registry",
  "codec-registry",
  "resolution-manager",
  "timeline-data-model",
  "proxy-media-manager",
  "background-processing-queue",
  "processing-status-monitor",
  "media-diagnostics",
];

const FORBIDDEN_PRODUCT_DOMAINS = [
  "/editor/",
  "/marketplace/",
  "/publishing/",
  "/ai-editing/",
  "/effects/",
  "/transitions/",
  "/rendering-ui/",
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

describe("Architecture verification — media engine foundation", () => {
  it("allows media-engine under src/ alongside kernel/workspace/project-asset", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("media-engine");
  });

  it("exposes the fifteen required media engine modules", () => {
    for (const name of REQUIRED_MODULES) {
      const path = join(MEDIA, name);
      expect(
        () => statSync(path),
        `Missing media-engine module: ${name}`,
      ).not.toThrow();
    }
  });

  it("keeps media-engine source free of forbidden product domains and native codecs", () => {
    const files = walk(MEDIA).filter((f) => f.endsWith(".ts"));
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const rel = relative(ROOT, file).replace(/\\/g, "/").toLowerCase();
      for (const fragment of FORBIDDEN_PATH_FRAGMENTS) {
        // timeline-data-model is explicitly allowed (model-only, not editor)
        if (fragment === "editor" && rel.includes("timeline-data-model")) {
          continue;
        }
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

  it("only allows media-engine to import kernel, project-asset, or relative modules", () => {
    const files = walk(MEDIA).filter((f) => f.endsWith(".ts"));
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
        const targetsKernel = lowered.includes("/kernel/");
        const targetsFoundation = lowered.includes(
          "/project-asset-foundation/",
        );
        const targetsMedia =
          !targetsKernel &&
          !targetsFoundation &&
          (spec.startsWith("./") ||
            spec.startsWith("../") ||
            lowered.includes("/media-engine/"));
        const targetsWorkspace = lowered.includes("/workspace/");

        expect(
          targetsKernel || targetsFoundation || targetsMedia,
          `${rel} has disallowed import: ${spec}`,
        ).toBe(true);
        expect(
          targetsWorkspace,
          `${rel} must not import workspace framework: ${spec}`,
        ).toBe(false);

        for (const fragment of [
          "editor",
          "marketplace",
          "publishing",
          "ai-editing",
          "ffmpeg",
        ]) {
          expect(
            lowered.includes(fragment),
            `${rel} imports forbidden fragment via ${spec}`,
          ).toBe(false);
        }
      }
    }
  });

  it("does not introduce editor/marketplace/publishing/AI/effects product domains under src/", () => {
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

  it("documents timeline data model as model-only (not an editor)", () => {
    const timelinePath = join(MEDIA, "timeline-data-model", "timeline-data-model.ts");
    const content = readFileSync(timelinePath, "utf8");
    expect(content).toMatch(/DATA MODEL ONLY/i);
    expect(content).toMatch(/Not a video editor/i);
  });
});
