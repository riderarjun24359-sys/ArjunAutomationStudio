import type { MoneyAmount } from "../types.js";

export interface RoyaltyRule {
  readonly listingId: string;
  readonly beneficiaryCreatorId: string;
  /** Share of creator net in basis points */
  readonly shareBps: number;
}

export interface RoyaltyModel {
  setRule(rule: RoyaltyRule): void;
  clearRule(listingId: string, beneficiaryCreatorId: string): void;
  allocate(
    listingId: string,
    creatorNet: MoneyAmount,
  ): readonly { creatorId: string; amount: MoneyAmount }[];
  clear(): void;
}

export function createRoyaltyModel(): RoyaltyModel {
  const rules = new Map<string, RoyaltyRule>();

  function key(listingId: string, beneficiary: string): string {
    return `${listingId}:${beneficiary}`;
  }

  return {
    setRule(rule) {
      if (rule.shareBps < 0 || rule.shareBps > 10_000) {
        throw new Error("Royalty share must be 0..10000 bps");
      }
      rules.set(key(rule.listingId, rule.beneficiaryCreatorId), {
        ...rule,
      });
    },

    clearRule(listingId, beneficiaryCreatorId) {
      rules.delete(key(listingId, beneficiaryCreatorId));
    },

    allocate(listingId, creatorNet) {
      const applicable = [...rules.values()].filter(
        (r) => r.listingId === listingId,
      );
      return Object.freeze(
        applicable.map((r) => ({
          creatorId: r.beneficiaryCreatorId,
          amount: {
            amountMinor: Math.floor(
              (creatorNet.amountMinor * r.shareBps) / 10_000,
            ),
            currency: creatorNet.currency,
          },
        })),
      );
    },

    clear() {
      rules.clear();
    },
  };
}
