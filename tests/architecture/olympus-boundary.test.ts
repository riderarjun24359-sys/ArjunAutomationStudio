import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { ALLOWED_SRC_TOP_LEVEL as ALLOWED_TOP_LEVEL } from "./_allowed-src-top-level.js";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const OLY = join(SRC, "olympus");


const FORBIDDEN_PATH_FRAGMENTS = [
  "openai",
  "anthropic",
  "langchain",
  "llm-prompt",
  "chatbot",
  "ui-app",
  "frontend",
  "stripe",
  "paypal",
  "react",
];

const FORBIDDEN_SOURCE_PATTERNS = [
  /from\s+["']react["']/i,
  /from\s+["']openai["']/i,
  /from\s+["']@anthropic/i,
  /\bfetch\s*\(/,
  /\bopenai\b/i,
  /\bChatCompletion\b/,
];

const REQUIRED = [
  "project-olympus.ts",
  "types.ts",
  "index.ts",
  "unification",
  "ux",
  "performance",
  "audits",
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

describe("Architecture verification — Project Olympus Sprint X.4", () => {
  it("allows olympus under src/", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("olympus");
    expect(top).toContain("creator-experience");
  });

  it("exposes required module areas", () => {
    for (const name of REQUIRED) {
      expect(() => statSync(join(OLY, name)), `Missing: ${name}`).not.toThrow();
    }
  });

  it("forbids UI stacks, payments, and LLM clients", () => {
    const files = walk(OLY).filter((f) => f.endsWith(".ts"));
    expect(files.length).toBeGreaterThan(0);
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

  it("composition root wires rather than reimplements engines", () => {
    const root = readFileSync(join(OLY, "project-olympus.ts"), "utf8");
    expect(root).toContain("createUnifiedNavigation");
    expect(root).toContain("createUnifiedSearch");
    expect(root).toContain("createStudioShell");
    expect(root).toContain("createProjectAssetFoundation");
    expect(root).not.toMatch(/createCommandPalette\s*\(/);
  });
});
