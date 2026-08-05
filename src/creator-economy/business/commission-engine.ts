import type { MoneyAmount } from "../types.js";

export interface CommissionEngine {
  /** Platform take-rate in basis points (e.g. 1500 = 15%) */
  setTakeRateBps(bps: number): void;
  takeRateBps(): number;
  split(gross: MoneyAmount): {
    commission: MoneyAmount;
    net: MoneyAmount;
  };
}

export function createCommissionEngine(initialBps = 1500): CommissionEngine {
  let takeRateBps = initialBps;

  return {
    setTakeRateBps(bps) {
      if (bps < 0 || bps > 10_000) {
        throw new Error("Take rate must be between 0 and 10000 bps");
      }
      takeRateBps = bps;
    },

    takeRateBps() {
      return takeRateBps;
    },

    split(gross) {
      const commissionMinor = Math.floor(
        (gross.amountMinor * takeRateBps) / 10_000,
      );
      return {
        commission: {
          amountMinor: commissionMinor,
          currency: gross.currency,
        },
        net: {
          amountMinor: gross.amountMinor - commissionMinor,
          currency: gross.currency,
        },
      };
    },
  };
}
