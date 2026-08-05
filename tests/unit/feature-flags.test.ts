import { describe, expect, it } from "vitest";
import { createFeatureFlagSystem } from "../../src/kernel/feature-flags/feature-flags.js";

describe("FeatureFlagSystem", () => {
  it("uses defaults until overridden", () => {
    const flags = createFeatureFlagSystem();
    flags.define({
      key: "beta.ui",
      description: "beta",
      defaultEnabled: false,
    });
    expect(flags.isEnabled("beta.ui")).toBe(false);
    flags.override("beta.ui", true);
    expect(flags.isEnabled("beta.ui")).toBe(true);
    expect(flags.get("beta.ui")?.overridden).toBe(true);
    flags.clearOverride("beta.ui");
    expect(flags.isEnabled("beta.ui")).toBe(false);
  });

  it("rejects unknown keys", () => {
    const flags = createFeatureFlagSystem();
    expect(() => flags.isEnabled("nope")).toThrow(/Unknown feature flag/);
  });
});
