import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const CEX = join(SRC, "creator-experience");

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
  "marketplace-storefront",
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
  "creator-experience-layer.ts",
  "types.ts",
  "index.ts",
  "core",
  "onboarding",
  "productivity",
  "workflow",
  "help",
  "quality",
  "customization",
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

describe("Architecture verification — Creator Experience Excellence Sprint X.3", () => {
  it("allows creator-experience under src/", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("creator-experience");
  });

  it("exposes required module areas", () => {
    for (const name of REQUIRED) {
      expect(() => statSync(join(CEX, name)), `Missing: ${name}`).not.toThrow();
    }
  });

  it("forbids payment, marketplace UI, LLM, and React stacks", () => {
    const files = walk(CEX).filter((f) => f.endsWith(".ts"));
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

  it("encodes experience + SIL-aligned policy in source", () => {
    const policy = readFileSync(join(CEX, "core/experience-policy.ts"), "utf8");
    expect(policy).toContain("everyWorkflowReducesClicks");
    expect(policy).toContain("neverInterruptUsers");
    expect(policy).toContain("everyTipDismissible");
    expect(policy).toContain("neverBlocking");
    expect(policy).toContain("alignWithSil");
    expect(policy).toContain("humanFirst");
  });
});
