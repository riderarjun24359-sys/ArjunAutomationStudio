import { describe, expect, it } from "vitest";
import { createCreatorExperienceExcellence } from "../../src/creator-experience/index.js";

describe("Creator Experience Excellence Sprint X.3 a11y contracts", () => {
  it("exposes polite tip live region and focus order", () => {
    const cex = createCreatorExperienceExcellence();
    cex.boot();
    expect(cex.a11y.tipLiveRegion()).toBe("polite");
    expect(cex.a11y.focusOrder()).toContain("cex-dismiss");
    expect(cex.a11y.lastAnnouncement()).toMatch(/optional/i);
  });

  it("applies accessibility profiles without interrupting", () => {
    const cex = createCreatorExperienceExcellence();
    cex.boot();
    const action = cex.accessibilityProfiles.apply("a11y-keyboard");
    expect(action?.kind).toBe("apply_preset");
    expect(cex.a11y.reducedMotion()).toBe(true);
    expect(cex.accessibilityProfiles.active()?.keyboardOnly).toBe(true);

    const tip = cex.contextualTips.tipForContext("empty_bin");
    expect(tip.a11y.polite).toBe(true);
    expect(tip.a11y.dismissLabel).toBeTruthy();
    expect(tip.blocking).toBe(false);
  });
});
