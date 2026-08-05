import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const COLLAB = join(SRC, "collaboration");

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

const REQUIRED_MODULES = [
  "collaboration-foundation.ts",
  "collaboration-registry",
  "team-workspace-manager",
  "role-permission-layer",
  "comment-system",
  "annotation-engine",
  "review-sessions",
  "approval-workflow",
  "task-assignment",
  "activity-timeline",
  "presence-service",
  "notification-routing",
  "mention-system",
  "review-history",
  "audit-trail",
  "collaboration-health-monitor",
];

const FORBIDDEN_PRODUCT_DOMAINS = [
  "/editor/",
  "/marketplace/",
  "/publishing/",
  "/ai-editing/",
  "/effects/",
  "/transitions/",
  "/rendering-ui/",
  "/billing/",
  "/authentication/",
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

describe("Architecture verification — collaboration & review foundation", () => {
  it("allows collaboration under src/ alongside prior foundations", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("collaboration");
  });

  it("exposes the fifteen required collaboration modules", () => {
    for (const name of REQUIRED_MODULES) {
      const path = join(COLLAB, name);
      expect(
        () => statSync(path),
        `Missing collaboration module: ${name}`,
      ).not.toThrow();
    }
  });

  it("keeps collaboration source free of forbidden product domains and auth/UI", () => {
    const files = walk(COLLAB).filter((f) => f.endsWith(".ts"));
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

  it("only allows collaboration to import kernel, workspace, or relative modules", () => {
    const files = walk(COLLAB).filter((f) => f.endsWith(".ts"));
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
        const targetsWorkspace = lowered.includes("/workspace/");
        const targetsCollab =
          !targetsKernel &&
          !targetsWorkspace &&
          (spec.startsWith("./") ||
            spec.startsWith("../") ||
            lowered.includes("/collaboration/"));
        const targetsMedia = lowered.includes("/media-engine/");
        const targetsFoundation = lowered.includes(
          "/project-asset-foundation/",
        );

        expect(
          targetsKernel || targetsWorkspace || targetsCollab,
          `${rel} has disallowed import: ${spec}`,
        ).toBe(true);
        expect(
          targetsMedia || targetsFoundation,
          `${rel} must not hard-depend on media-engine/project-asset: ${spec}`,
        ).toBe(false);

        for (const fragment of [
          "editor",
          "marketplace",
          "publishing",
          "ai-editing",
          "billing",
          "oauth",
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

  it("documents annotation engine as data-only (not a drawing UI)", () => {
    const path = join(COLLAB, "annotation-engine", "annotation-engine.ts");
    const content = readFileSync(path, "utf8");
    expect(content).toMatch(/not a drawing UI/i);
  });
});
