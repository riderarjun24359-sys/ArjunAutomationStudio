import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ALLOWED_SRC_TOP_LEVEL as ALLOWED_TOP_LEVEL } from "./_allowed-src-top-level.js";

const ROOT = join(import.meta.dirname, "../..");
const SRC = join(ROOT, "src");
const PHOENIX = join(SRC, "phoenix");

describe("Architecture verification — Phoenix readiness", () => {
  it("allows phoenix under src/", () => {
    const top = readdirSync(SRC);
    for (const name of top) {
      expect(ALLOWED_TOP_LEVEL.has(name), `Unexpected src entry: ${name}`).toBe(
        true,
      );
    }
    expect(top).toContain("phoenix");
  });

  it("keeps Phoenix as a thin harness (no editor/payment packages)", () => {
    const names = readdirSync(PHOENIX);
    expect(names).toContain("index.ts");
    expect(names).toContain("phoenix-readiness-gate.ts");
    expect(names).toContain("types.ts");
    expect(names.some((n) => /payment|stripe|react|editor/i.test(n))).toBe(
      false,
    );
  });
});
