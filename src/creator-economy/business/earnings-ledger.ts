import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { LedgerEntry, LedgerEntryKind, MoneyAmount } from "../types.js";

export interface EarningsLedger {
  post(input: {
    id?: string;
    creatorId: string;
    kind: LedgerEntryKind;
    amount: MoneyAmount;
    listingId?: string;
    saleId?: string;
    note?: string;
  }): LedgerEntry;
  balance(creatorId: string, currency?: string): number;
  list(creatorId: string): readonly LedgerEntry[];
  clear(): void;
}

let seq = 0;

export function createEarningsLedger(deps: {
  events: EventBus;
}): EarningsLedger {
  const entries: LedgerEntry[] = [];

  return {
    post(input) {
      seq += 1;
      const id = input.id ?? `led-${seq}`;
      const record: LedgerEntry = {
        id,
        creatorId: input.creatorId,
        kind: input.kind,
        amount: input.amount,
        createdAt: new Date(),
        ...(input.listingId !== undefined ? { listingId: input.listingId } : {}),
        ...(input.saleId !== undefined ? { saleId: input.saleId } : {}),
        ...(input.note !== undefined ? { note: input.note } : {}),
      };
      entries.push(Object.freeze(record));
      deps.events.publish("creator-economy.ledger.posted", {
        entryId: id,
        creatorId: input.creatorId,
        kind: input.kind,
        amountMinor: input.amount.amountMinor,
      });
      return record;
    },

    balance(creatorId, currency = "USD") {
      return this.list(creatorId)
        .filter((e) => e.amount.currency === currency)
        .reduce((sum, e) => {
          if (e.kind === "commission" || e.kind === "refund") {
            return sum; // already netted in sale/net posts; commission posted separately as platform
          }
          if (e.kind === "payout_reserve") return sum - e.amount.amountMinor;
          return sum + e.amount.amountMinor;
        }, 0);
    },

    list(creatorId) {
      return Object.freeze(entries.filter((e) => e.creatorId === creatorId));
    },

    clear() {
      entries.length = 0;
    },
  };
}
