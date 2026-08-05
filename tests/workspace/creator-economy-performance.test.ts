import { describe, expect, it } from "vitest";
import { createCreatorEconomyFoundation } from "../../src/creator-economy/creator-economy-foundation.js";

describe("Creator Economy performance", () => {
  it("indexes and searches large catalog sets within budget", () => {
    const economy = createCreatorEconomyFoundation();
    economy.boot();

    const creator = economy.profiles.create({
      handle: "bulk",
      displayName: "Bulk Creator",
      actorId: "bulk-actor",
    });

    const start = performance.now();
    for (let i = 0; i < 2000; i += 1) {
      const listing = economy.assetCatalog.create({
        id: `bulk-${i}`,
        creatorId: creator.id,
        title: `Pack ${i} cinematic`,
        tags: i % 2 === 0 ? ["cinematic", "lut"] : ["stock", "broll"],
        priceMinor: 1000 + (i % 50),
      });
      economy.assetCatalog.publish(listing.id);
    }
    const createMs = performance.now() - start;
    expect(createMs).toBeLessThan(4000);

    const searchStart = performance.now();
    const hits = economy.search.search({ text: "cinematic", limit: 50 });
    const searchMs = performance.now() - searchStart;
    expect(hits.length).toBeGreaterThan(0);
    expect(searchMs).toBeLessThan(500);
  });
});
