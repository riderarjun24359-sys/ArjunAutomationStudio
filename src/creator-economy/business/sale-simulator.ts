import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { SaleRecord } from "../types.js";
import type { CatalogService } from "../marketplace/catalog-base.js";
import type { LicenseManager } from "../marketplace/license-manager.js";
import type { CommissionEngine } from "./commission-engine.js";
import type { EarningsLedger } from "./earnings-ledger.js";
import type { RoyaltyModel } from "./royalty-model.js";
import type { SalesAnalytics } from "./sales-analytics.js";

/**
 * Logical sale simulator — records entitlements & ledger entries.
 * Does NOT connect to payment gateways.
 */
export interface SaleSimulator {
  simulatePurchase(input: {
    listingId: string;
    buyerActorId: string;
    licenseType: "personal" | "commercial" | "extended" | "enterprise" | "royalty-free" | "editorial";
    catalog: CatalogService;
  }): SaleRecord;
  list(): readonly SaleRecord[];
  clear(): void;
}

let seq = 0;

export function createSaleSimulator(deps: {
  events: EventBus;
  commission: CommissionEngine;
  ledger: EarningsLedger;
  royalties: RoyaltyModel;
  licenses: LicenseManager;
  analytics: SalesAnalytics;
}): SaleSimulator {
  const sales: SaleRecord[] = [];

  return {
    simulatePurchase(input) {
      const listing = input.catalog.get(input.listingId);
      if (!listing || listing.status !== "published") {
        throw new Error(`Listing not for sale: ${input.listingId}`);
      }
      const gross = {
        amountMinor: listing.priceMinor,
        currency: listing.currency,
      };
      const { commission, net } = deps.commission.split(gross);
      seq += 1;
      const id = `sale-${seq}`;

      deps.licenses.grant({
        listingId: input.listingId,
        buyerActorId: input.buyerActorId,
        licenseType: input.licenseType,
        catalog: input.catalog,
      });

      deps.ledger.post({
        creatorId: listing.creatorId,
        kind: "sale",
        amount: net,
        listingId: listing.id,
        saleId: id,
        note: "Simulated sale net",
      });
      deps.ledger.post({
        creatorId: listing.creatorId,
        kind: "commission",
        amount: {
          amountMinor: -commission.amountMinor,
          currency: commission.currency,
        },
        listingId: listing.id,
        saleId: id,
        note: "Platform commission (informational offset)",
      });

      for (const royalty of deps.royalties.allocate(listing.id, net)) {
        deps.ledger.post({
          creatorId: royalty.creatorId,
          kind: "royalty",
          amount: royalty.amount,
          listingId: listing.id,
          saleId: id,
          note: "Royalty allocation",
        });
      }

      const record: SaleRecord = {
        id,
        listingId: listing.id,
        creatorId: listing.creatorId,
        buyerActorId: input.buyerActorId,
        gross,
        commission,
        net,
        createdAt: new Date(),
        simulated: true,
      };
      sales.push(Object.freeze(record));
      deps.analytics.ingest(sales);
      deps.events.publish("creator-economy.sale.simulated", {
        saleId: id,
        listingId: listing.id,
        creatorId: listing.creatorId,
        grossMinor: gross.amountMinor,
      });
      return record;
    },

    list() {
      return Object.freeze([...sales]);
    },

    clear() {
      sales.length = 0;
      deps.analytics.clear();
    },
  };
}
