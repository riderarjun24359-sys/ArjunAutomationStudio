import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const WORKSPACE = join(SRC, "workspace");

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

const REQUIRED_WORKSPACE_MODULES = [
  "studio-shell.ts",
  "global-navigation",
  "workspace-manager",
  "multi-workspace",
  "layout-engine",
  "docking-system",
  "panel-manager",
  "window-manager",
  "command-palette",
  "notification-center",
  "activity-center",
  "keyboard-shortcut-engine",
  "preferences-system",
  "theme-manager",
  "accessibility-layer",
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

describe("Architecture verification — workspace framework", () => {
  it("allows kernel + workspace + project-asset + media-engine under src/", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("kernel");
    expect(top).toContain("workspace");
  });

  it("exposes the fifteen required workspace framework modules", () => {
    for (const name of REQUIRED_WORKSPACE_MODULES) {
      const path = join(WORKSPACE, name);
      expect(
        () => statSync(path),
        `Missing workspace module: ${name}`,
      ).not.toThrow();
    }
  });

  it("keeps workspace source free of forbidden domains", () => {
    const files = walk(WORKSPACE).filter((f) => f.endsWith(".ts"));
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

  it("only allows workspace code to import kernel or relative workspace modules", () => {
    const files = walk(WORKSPACE).filter((f) => f.endsWith(".ts"));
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

        const targetsKernel =
          spec.includes("/kernel/") ||
          spec.startsWith("../kernel/") ||
          spec.startsWith("../../kernel/");
        const targetsWorkspace =
          !targetsKernel &&
          (spec.startsWith("./") ||
            spec.startsWith("../") ||
            spec.includes("/workspace/"));

        expect(
          targetsKernel || targetsWorkspace,
          `${rel} has disallowed import: ${spec}`,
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

  it("notes Sprint 11 is absent", () => {
    const sprint11 = join(ROOT, "architecture", "SPRINT_11");
    const sprint11Alt = join(
      ROOT,
      "architecture",
      "SPRINT_11_WORKSPACE_FRAMEWORK",
    );
    expect(() => statSync(sprint11)).toThrow();
    expect(() => statSync(sprint11Alt)).toThrow();
    expect(() =>
      statSync(join(ROOT, "architecture", "SPRINT_12_WORKSPACE_FRAMEWORK")),
    ).not.toThrow();
  });
});
