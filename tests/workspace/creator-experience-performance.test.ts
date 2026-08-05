import { describe, expect, it } from "vitest";
import { createCreatorExperienceExcellence } from "../../src/creator-experience/index.js";

describe("Creator Experience Excellence Sprint X.3 performance", () => {
  it("boots and runs command search under budget", () => {
    const start = performance.now();
    const cex = createCreatorExperienceExcellence();
    cex.boot();

    for (let i = 0; i < 200; i++) {
      cex.commandSearch.register({
        id: `cmd.bulk-${i}`,
        title: `Bulk command ${i}`,
        keywords: ["bulk", "perf", String(i)],
        domain: "productivity",
      });
    }
    for (let i = 0; i < 50; i++) {
      cex.commandSearch.search("bulk");
      cex.recentWorkHub.record({
        id: `r-${i}`,
        title: `Item ${i}`,
        kind: "project",
      });
    }

    const elapsed = performance.now() - start;
    expect(elapsed).toBeLessThan(1000);
    expect(cex.commandSearch.catalogSize()).toBeGreaterThan(200);
  });
});
