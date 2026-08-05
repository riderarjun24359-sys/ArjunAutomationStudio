import { describe, expect, it } from "vitest";
import { createProjectOlympus } from "../../src/olympus/index.js";

describe("Olympus accessibility contracts", () => {
  it("verifies unified a11y contracts", () => {
    const olympus = createProjectOlympus();
    olympus.boot();
    const result = olympus.accessibility.verifyContracts();
    expect(result.ok).toBe(true);
    expect(olympus.a11y.liveRegion()).toBe("polite");
  });

  it("announces unification politely", () => {
    const olympus = createProjectOlympus();
    const msg = olympus.a11y.announceUnification("Surfaces unified");
    expect(msg.polite).toBe(true);
    expect(msg.message).toContain("unified");
  });
});
