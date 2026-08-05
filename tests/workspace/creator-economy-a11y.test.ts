import { describe, expect, it } from "vitest";
import { createCreatorEconomyFoundation } from "../../src/creator-economy/creator-economy-foundation.js";

describe("Creator Economy accessibility", () => {
  it("supports announcements, high contrast, and focus order", () => {
    const economy = createCreatorEconomyFoundation();
    economy.boot();
    expect(economy.a11y.lastAnnouncement()).toMatch(/Creator Economy/i);

    economy.a11y.setHighContrast(true);
    expect(economy.a11y.highContrast()).toBe(true);
    expect(economy.a11y.focusOrder()[0]).toBe("creator-profile");
    expect(economy.a11y.focusOrder()).toContain("moderation-queue");

    economy.a11y.announce("Opened revenue dashboard");
    expect(economy.a11y.lastAnnouncement()).toBe("Opened revenue dashboard");
  });
});
