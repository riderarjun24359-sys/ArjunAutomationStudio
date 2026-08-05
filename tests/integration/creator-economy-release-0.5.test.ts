import { describe, expect, it } from "vitest";
import { createCreatorEconomyFoundation } from "../../src/creator-economy/creator-economy-foundation.js";
import { createUnifiedCreativeProject } from "../../src/unified-creative-project/unified-creative-project.js";

describe("Creator Economy Release 0.5 integration", () => {
  it("boots with UCP kernel and registers services", async () => {
    const ucp = createUnifiedCreativeProject();
    const economy = createCreatorEconomyFoundation({
      unifiedProject: ucp,
    });
    economy.boot();

    expect(economy.lifecycle).toBe("booted");
    expect(economy.version).toBe("0.5.0");
    expect(ucp.lifecycle).toBe("booted");
    expect(
      economy.kernel.featureFlags.isEnabled("creator-economy.release.0.5"),
    ).toBe(true);
    expect(economy.kernel.services.has("creator-economy.foundation")).toBe(
      true,
    );
    expect(economy.policies.listActive().length).toBeGreaterThan(0);

    const health = await economy.kernel.checkHealth();
    expect(
      health.components.some((c) => c.componentId === "creator-economy"),
    ).toBe(true);
    expect(economy.verify().ok).toBe(true);
  });
});
