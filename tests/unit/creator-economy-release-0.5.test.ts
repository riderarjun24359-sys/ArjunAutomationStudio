import { describe, expect, it } from "vitest";
import { createCommissionEngine } from "../../src/creator-economy/business/commission-engine.js";
import { createRoyaltyModel } from "../../src/creator-economy/business/royalty-model.js";
import { createCreatorProfileService } from "../../src/creator-economy/identity/creator-profile.js";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";

describe("Creator Economy Release 0.5 unit", () => {
  it("splits commission and allocates royalties in minor units", () => {
    const commission = createCommissionEngine(2000);
    const split = commission.split({ amountMinor: 1000, currency: "USD" });
    expect(split.commission.amountMinor).toBe(200);
    expect(split.net.amountMinor).toBe(800);

    const royalties = createRoyaltyModel();
    royalties.setRule({
      listingId: "L1",
      beneficiaryCreatorId: "collab",
      shareBps: 2500,
    });
    const alloc = royalties.allocate("L1", split.net);
    expect(alloc[0]?.amount.amountMinor).toBe(200);
  });

  it("enforces unique creator handles", () => {
    const events = createEventBus();
    const profiles = createCreatorProfileService({ events });
    profiles.create({
      handle: "Maya",
      displayName: "Maya",
      actorId: "a1",
    });
    expect(() =>
      profiles.create({
        handle: "maya",
        displayName: "Other",
        actorId: "a2",
      }),
    ).toThrow(/taken/i);
  });
});
