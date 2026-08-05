import { describe, expect, it } from "vitest";
import { createCreatorEconomyFoundation } from "../../src/creator-economy/creator-economy-foundation.js";
import { createUnifiedCreativeProject } from "../../src/unified-creative-project/unified-creative-project.js";

describe("Creator Economy Release 0.5 e2e", () => {
  it("links UCP project assets into creator portfolio and marketplace discovery", () => {
    const ucp = createUnifiedCreativeProject();
    const economy = createCreatorEconomyFoundation({ unifiedProject: ucp });
    economy.boot();

    ucp.openProject({
      projectId: "ce-e2e",
      projectName: "Creator E2E",
      actorId: "creator-1",
    });
    ucp.attachAllWorkspaces();

    const asset = ucp.foundation.assets.register({
      id: "ce-asset-1",
      projectId: "ce-e2e",
      name: "Hero Edit",
      kind: "video",
    });

    const creator = economy.profiles.create({
      handle: "heroedit",
      displayName: "Hero Edit Co",
      actorId: "creator-1",
      skills: ["video"],
    });

    economy.addPortfolioFromUnifiedProject({
      creatorId: creator.id,
      title: "Hero Edit",
      assetId: asset.id,
      workspaceKind: "video",
      tags: ["hero", "edit"],
    });

    const listing = economy.templateCatalog.create({
      creatorId: creator.id,
      title: "Hero Timeline Template",
      tags: ["hero", "template"],
      categoryId: "cat-templates",
      priceMinor: 1500,
    });
    economy.templateCatalog.publish(listing.id);

    const col = economy.collections.create({
      title: "Featured Hero",
      creatorId: creator.id,
      featured: true,
    });
    economy.collections.addListing(col.id, listing.id);
    economy.featured.feature(creator.id, "launch");

    const hits = economy.search.search({ text: "hero", limit: 10 });
    expect(hits.some((h) => h.id === listing.id || h.id === creator.id)).toBe(
      true,
    );

    const recs = economy.recommendations.similarToListing(listing.id);
    expect(Array.isArray(recs)).toBe(true);

    economy.a11y.setHighContrast(true);
    expect(economy.a11y.focusOrder()).toContain("creator-profile");
    expect(economy.verify().ok).toBe(true);

    const page = economy.publicPortfolio.render(creator.id);
    expect(page.items.some((i) => i.assetId === asset.id)).toBe(true);
    expect(page.featuredCollectionIds).toContain(col.id);
  });
});
