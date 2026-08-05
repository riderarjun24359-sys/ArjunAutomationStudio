import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const DE = join(SRC, "design-editing");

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
  "marketplace",
  "publishing",
  "authentication",
  "auth/",
  "ai-editing",
  "ai/",
  "vfx",
  "motion-graphics",
  "cloud-render",
  "multi-user-edit",
  "color-grading",
  "billing",
  "oauth",
  "database",
  "ui-app",
  "frontend",
  "ffmpeg",
  "canvas2d",
  "skia",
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

const REQUIRED_MODULES = [
  "design-editing-workspace.ts",
  "document-model",
  "infinite-canvas",
  "layers-panel",
  "artboards",
  "pages-manager",
  "asset-library",
  "component-library",
  "shapes",
  "pen-tool",
  "pencil-tool",
  "brush-tool",
  "eraser",
  "text-tool",
  "color-picker",
  "alignment",
  "distribution",
  "smart-guides",
  "snapping",
  "boolean-ops",
  "group",
  "brand-kits",
  "icons",
  "illustrations",
  "gradients",
  "pattern-library",
  "export-presets",
  "version-history",
  "undo-redo",
  "autosave",
  "recovery",
  "templates",
  "keyboard",
  "accessibility",
  "workspace-verification",
  "geometry",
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

describe("Architecture verification — design editing workspace Release 0.3", () => {
  it("allows design-editing under src/", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("design-editing");
  });

  it("exposes required design-editing modules", () => {
    for (const name of REQUIRED_MODULES) {
      const path = join(DE, name);
      expect(
        () => statSync(path),
        `Missing design-editing module: ${name}`,
      ).not.toThrow();
    }
  });

  it("keeps design-editing free of forbidden product domains and UI/native deps", () => {
    const files = walk(DE).filter((f) => f.endsWith(".ts"));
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

  it("only allows design-editing to import kernel/workspace/project-asset/media/collaboration/relative", () => {
    const files = walk(DE).filter((f) => f.endsWith(".ts"));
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
        expect(
          lowered.includes("/video-editing/"),
          `${rel} must not import video-editing: ${spec}`,
        ).toBe(false);
        expect(
          lowered.includes("/audio-editing/"),
          `${rel} must not import audio-editing: ${spec}`,
        ).toBe(false);

        const allowed =
          lowered.includes("/kernel/") ||
          lowered.includes("/workspace/") ||
          lowered.includes("/project-asset-foundation/") ||
          lowered.includes("/media-engine/") ||
          lowered.includes("/collaboration/") ||
          lowered.includes("/design-editing/") ||
          spec.startsWith("./") ||
          spec.startsWith("../");
        expect(allowed, `${rel} has disallowed import: ${spec}`).toBe(true);
      }
    }
  });

  it("documents headless professional design workspace with release flag", () => {
    const root = join(DE, "design-editing-workspace.ts");
    const content = readFileSync(root, "utf8");
    expect(content).toMatch(/Headless professional design/i);
    expect(content).toMatch(/no multi-user edit sync/i);
    expect(content).toMatch(
      /DESIGN_EDITING_RELEASE_FLAG|design-editing\.release\.0\.3/,
    );
    expect(content).toMatch(/createDesignWorkspace/);
  });
});
