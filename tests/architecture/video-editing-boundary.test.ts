import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const VE = join(SRC, "video-editing");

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

/** Forbidden product domains for Sprint 18/19 — professional editing only */
const FORBIDDEN_PATH_FRAGMENTS = [
  "marketplace",
  "publishing",
  "authentication",
  "auth/",
  "ai-editing",
  "ai/",
  "vfx",
  "motion-graphics",
  "motion_graphics",
  "cloud-render",
  "cloud_render",
  "multi-user-edit",
  "color-grading",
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
  /from\s+["']fluent-ffmpeg["']/i,
  /\bjwt\.sign\b/i,
  /\bfetch\s*\(/,
  /\bffmpeg\b/i,
  /\boauth\b/i,
];

const FORBIDDEN_PRODUCT_DOMAINS = [
  "/marketplace/",
  "/publishing/",
  "/ai-editing/",
  "/vfx/",
  "/motion-graphics/",
  "/cloud-render/",
  "/multi-user-edit/",
  "/color-grading/",
  "/billing/",
  "/authentication/",
];

const REQUIRED_MODULES = [
  "video-editing-workspace.ts",
  "timeline-workspace",
  "track-manager",
  "clip-manager",
  "playhead",
  "zoom-navigation",
  "trim-tool",
  "split-tool",
  "ripple-delete",
  "preview-panel",
  "inspector-panel",
  "media-bin",
  "undo-redo",
  "autosave",
  "workspace-verification",
  // Sprint 19
  "snapping",
  "markers",
  "ruler",
  "minimap",
  "slip-edit",
  "slide-edit",
  "roll-edit",
  "clip-linking",
  "nested-sequences",
  "track-folders",
  "audio-waveforms",
  "audio-meters",
  "audio-controls",
  "recovery",
  "performance",
  "keyboard-editing",
  // Release 0.1
  "diagnostics",
  "beta",
  "ux",
  "platform",
  "accessibility",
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

describe("Architecture verification — video editing workspace V1/V2", () => {
  it("allows video-editing under src/", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("video-editing");
  });

  it("exposes required video-editing modules", () => {
    for (const name of REQUIRED_MODULES) {
      const path = join(VE, name);
      expect(
        () => statSync(path),
        `Missing video-editing module: ${name}`,
      ).not.toThrow();
    }
  });

  it("keeps video-editing free of forbidden product domains and UI/native deps", () => {
    const files = walk(VE).filter((f) => f.endsWith(".ts"));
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

  it("only allows video-editing to import kernel/workspace/project-asset/media/collaboration/relative", () => {
    const files = walk(VE).filter((f) => f.endsWith(".ts"));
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
        const allowed =
          lowered.includes("/kernel/") ||
          lowered.includes("/workspace/") ||
          lowered.includes("/project-asset-foundation/") ||
          lowered.includes("/media-engine/") ||
          lowered.includes("/collaboration/") ||
          lowered.includes("/video-editing/") ||
          spec.startsWith("./") ||
          spec.startsWith("../");
        expect(allowed, `${rel} has disallowed import: ${spec}`).toBe(true);

        for (const fragment of [
          "marketplace",
          "publishing",
          "ai-editing",
          "vfx",
          "ffmpeg",
          "cloud-render",
        ]) {
          expect(
            lowered.includes(fragment),
            `${rel} imports forbidden fragment via ${spec}`,
          ).toBe(false);
        }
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

  it("documents V2 as headless editing without multi-user sync", () => {
    const root = join(VE, "video-editing-workspace.ts");
    const content = readFileSync(root, "utf8");
    expect(content).toMatch(/Headless professional editing/i);
    expect(content).toMatch(/no multi-user edit sync/i);
    expect(content).toMatch(/video-editing\.workspace\.v2/);
    expect(content).toMatch(/VIDEO_EDITING_RELEASE_FLAG|video-editing\.release\.0\.1/);
  });
});
