import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const SIL = join(SRC, "studio-intelligence");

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
  "openai",
  "anthropic",
  "langchain",
  "llm-prompt",
  "chatbot",
  "ui-app",
  "frontend",
  "stripe",
  "paypal",
];

const FORBIDDEN_SOURCE_PATTERNS = [
  /from\s+["']react["']/i,
  /from\s+["']openai["']/i,
  /from\s+["']@anthropic/i,
  /\bfetch\s*\(/,
  /\bopenai\b/i,
  /\bChatCompletion\b/,
  /\bpromptTemplate\b/i,
];

const REQUIRED = [
  "studio-intelligence-layer.ts",
  "types.ts",
  "index.ts",
  "core",
  "project",
  "asset",
  "workspace",
  "productivity",
  "quality",
  "creator",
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

describe("Architecture verification — Studio Intelligence Layer Phase X.2", () => {
  it("allows studio-intelligence under src/", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("studio-intelligence");
  });

  it("exposes required module areas", () => {
    for (const name of REQUIRED) {
      expect(() => statSync(join(SIL, name)), `Missing: ${name}`).not.toThrow();
    }
  });

  it("forbids LLM/cloud AI and UI stacks", () => {
    const files = walk(SIL).filter((f) => f.endsWith(".ts"));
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

  it("encodes human-in-control policy in source", () => {
    const policy = readFileSync(
      join(SIL, "core/intelligence-policy.ts"),
      "utf8",
    );
    expect(policy).toContain("neverInterruptUsers");
    expect(policy).toContain("everySuggestionDismissible");
    expect(policy).toContain("noMandatoryAi");
    expect(policy).toContain("humanFinalControl");
    expect(policy).toContain("allowCloudAi: false");
  });
});
