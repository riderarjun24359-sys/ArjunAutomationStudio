import { describe, expect, it } from "vitest";
import { createCreatorEconomyFoundation } from "../../src/creator-economy/creator-economy-foundation.js";

describe("Creator Economy professional workflow", () => {
  it("runs profile → catalog → review → simulated sale → reputation → moderation", () => {
    const economy = createCreatorEconomyFoundation();
    economy.boot();

    const creator = economy.profiles.create({
      handle: "nova",
      displayName: "Nova Films",
      actorId: "actor-nova",
      skills: ["video", "motion"],
    });
    economy.creatorVerification.submit(creator.id, "portfolio evidence");
    economy.creatorVerification.approve(
      economy.creatorVerification.list("pending")[0]!.id,
    );
    economy.certifications.issue({
      creatorId: creator.id,
      code: "studio-pro",
      title: "Studio Pro",
    });

    const listing = economy.assetCatalog.create({
      creatorId: creator.id,
      title: "Cinematic LUT Pack",
      tags: ["lut", "color"],
      categoryId: "cat-video",
      priceMinor: 2500,
      licenseTypes: ["personal", "commercial"],
    });
    economy.assetCatalog.submit(listing.id);
    economy.assetCatalog.publish(listing.id);

    economy.portfolio.add({
      creatorId: creator.id,
      title: "LUT Showcase",
      tags: ["lut"],
      published: true,
    });

    economy.reviews.add({
      listingId: listing.id,
      reviewerActorId: "buyer-1",
      rating: 5,
      body: "Great pack",
      catalog: economy.assetCatalog,
    });

    const sale = economy.sales.simulatePurchase({
      listingId: listing.id,
      buyerActorId: "buyer-1",
      licenseType: "commercial",
      catalog: economy.assetCatalog,
    });
    expect(sale.simulated).toBe(true);
    expect(economy.licenses.hasEntitlement("buyer-1", listing.id)).toBe(true);

    const signals = economy.fraudHooks.inspectSale(sale);
    expect(Array.isArray(signals)).toBe(true);

    const rep = economy.levels.refresh(creator.id);
    expect(["rising", "established", "pro", "elite", "newcomer"]).toContain(
      rep,
    );
    economy.achievements.evaluateAndAward(
      creator.id,
      economy.reputation.evaluate(creator.id),
    );

    const dash = economy.revenueDashboard.render(
      creator.id,
      economy.reputation.evaluate(creator.id),
    );
    expect(dash.saleCount).toBe(1);
    expect(dash.netMinor).toBeGreaterThan(0);

    economy.reporting.report({
      reporterActorId: "buyer-2",
      targetKind: "listing",
      targetId: listing.id,
      reason: "spam suspicion",
    });
    const mod = economy.moderation.list("queued")[0]!;
    economy.moderation.startReview(mod.id);
    economy.moderation.approve(mod.id, "false positive");

    economy.audit.record({
      action: "workflow.complete",
      actorId: "ops",
      targetKind: "creator",
      targetId: creator.id,
      outcome: "ok",
    });

    const page = economy.publicPortfolio.render("nova");
    expect(page.verificationStatus).toBe("verified");
    expect(page.averageRating).toBe(5);
  });
});
