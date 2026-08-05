import type { SaleRecord } from "../types.js";

export interface SalesAnalyticsSnapshot {
  readonly creatorId: string;
  readonly saleCount: number;
  readonly grossMinor: number;
  readonly netMinor: number;
  readonly commissionMinor: number;
  readonly currency: string;
  readonly topListingIds: readonly string[];
}

export interface SalesAnalytics {
  ingest(sales: readonly SaleRecord[]): void;
  forCreator(creatorId: string, currency?: string): SalesAnalyticsSnapshot;
  clear(): void;
}

export function createSalesAnalytics(): SalesAnalytics {
  let sales: readonly SaleRecord[] = [];

  return {
    ingest(next) {
      sales = Object.freeze([...next]);
    },

    forCreator(creatorId, currency = "USD") {
      const mine = sales.filter(
        (s) => s.creatorId === creatorId && s.gross.currency === currency,
      );
      const byListing = new Map<string, number>();
      let gross = 0;
      let net = 0;
      let commission = 0;
      for (const s of mine) {
        gross += s.gross.amountMinor;
        net += s.net.amountMinor;
        commission += s.commission.amountMinor;
        byListing.set(
          s.listingId,
          (byListing.get(s.listingId) ?? 0) + s.gross.amountMinor,
        );
      }
      const topListingIds = [...byListing.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([id]) => id);
      return {
        creatorId,
        saleCount: mine.length,
        grossMinor: gross,
        netMinor: net,
        commissionMinor: commission,
        currency,
        topListingIds: Object.freeze(topListingIds),
      };
    },

    clear() {
      sales = [];
    },
  };
}
