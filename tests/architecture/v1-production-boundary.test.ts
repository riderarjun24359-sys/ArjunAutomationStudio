import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ALLOWED_SRC_TOP_LEVEL as ALLOWED_TOP_LEVEL } from "./_allowed-src-top-level.js";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const V1 = join(SRC, "v1-production");
const APP = join(ROOT, "apps/studio");

describe("Architecture verification — V1 Production Program", () => {
  it("allows v1-production under src/", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("v1-production");
    expect(top).toContain("phoenix");
  });

  it("keeps product UI outside src/ (apps/studio)", () => {
    const names = readdirSync(V1);
    expect(names).toContain("index.ts");
    expect(names).toContain("v1-production-gate.ts");
    expect(names.some((n) => /react|jsx|tsx/i.test(n))).toBe(false);
    expect(() => readdirSync(APP)).not.toThrow();
    expect(readdirSync(APP)).toContain("package.json");
  });

  it("preserves Phoenix harness", () => {
    expect(readdirSync(join(SRC, "phoenix"))).toContain(
      "phoenix-readiness-gate.ts",
    );
  });
});
