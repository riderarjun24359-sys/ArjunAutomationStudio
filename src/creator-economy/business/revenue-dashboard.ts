import type { SalesAnalytics } from "./sales-analytics.js";
import type { EarningsLedger } from "./earnings-ledger.js";
import type { ReputationSnapshot } from "../trust/reputation-engine.js";

export interface RevenueDashboardView {
  readonly creatorId: string;
  readonly saleCount: number;
  readonly grossMinor: number;
  readonly netMinor: number;
  readonly ledgerBalanceMinor: number;
  readonly currency: string;
  readonly reputationScore: number;
  readonly topListingIds: readonly string[];
}

export interface RevenueDashboard {
  render(
    creatorId: string,
    reputation: ReputationSnapshot,
    currency?: string,
  ): RevenueDashboardView;
}

export function createRevenueDashboard(deps: {
  analytics: SalesAnalytics;
  ledger: EarningsLedger;
}): RevenueDashboard {
  return {
    render(creatorId, reputation, currency = "USD") {
      const sales = deps.analytics.forCreator(creatorId, currency);
      return {
        creatorId,
        saleCount: sales.saleCount,
        grossMinor: sales.grossMinor,
        netMinor: sales.netMinor,
        ledgerBalanceMinor: deps.ledger.balance(creatorId, currency),
        currency,
        reputationScore: reputation.score,
        topListingIds: sales.topListingIds,
      };
    },
  };
}
