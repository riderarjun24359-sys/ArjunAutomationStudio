import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { LicenseGrant, LicenseType } from "../types.js";
import type { CatalogService } from "./catalog-base.js";

export interface LicenseManager {
  grant(input: {
    id?: string;
    listingId: string;
    buyerActorId: string;
    licenseType: LicenseType;
    catalog: CatalogService;
  }): LicenseGrant;
  listForBuyer(buyerActorId: string): readonly LicenseGrant[];
  listForListing(listingId: string): readonly LicenseGrant[];
  hasEntitlement(
    buyerActorId: string,
    listingId: string,
    licenseType?: LicenseType,
  ): boolean;
  clear(): void;
}

let seq = 0;

export function createLicenseManager(deps: {
  events: EventBus;
}): LicenseManager {
  const grants = new Map<string, LicenseGrant>();

  return {
    grant(input) {
      const listing = input.catalog.get(input.listingId);
      if (!listing || listing.status !== "published") {
        throw new Error(`Listing not available for license: ${input.listingId}`);
      }
      if (!listing.licenseTypes.includes(input.licenseType)) {
        throw new Error(
          `License type ${input.licenseType} not offered for listing`,
        );
      }
      seq += 1;
      const id = input.id ?? `lic-${seq}`;
      const record: LicenseGrant = {
        id,
        listingId: input.listingId,
        buyerActorId: input.buyerActorId,
        creatorId: listing.creatorId,
        licenseType: input.licenseType,
        grantedAt: new Date(),
        entitlementRef: `entitlement://${id}`,
      };
      grants.set(id, Object.freeze(record));
      deps.events.publish("creator-economy.license.granted", {
        licenseId: id,
        listingId: input.listingId,
        buyerActorId: input.buyerActorId,
      });
      return record;
    },

    listForBuyer(buyerActorId) {
      return Object.freeze(
        [...grants.values()].filter((g) => g.buyerActorId === buyerActorId),
      );
    },

    listForListing(listingId) {
      return Object.freeze(
        [...grants.values()].filter((g) => g.listingId === listingId),
      );
    },

    hasEntitlement(buyerActorId, listingId, licenseType) {
      return this.listForBuyer(buyerActorId).some(
        (g) =>
          g.listingId === listingId &&
          (licenseType === undefined || g.licenseType === licenseType),
      );
    },

    clear() {
      grants.clear();
    },
  };
}
