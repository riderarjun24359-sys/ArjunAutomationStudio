import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { SaleRecord } from "../types.js";

export type FraudSignalSeverity = "info" | "watch" | "high";

export interface FraudSignal {
  readonly id: string;
  readonly code: string;
  readonly severity: FraudSignalSeverity;
  readonly message: string;
  readonly saleId?: string;
  readonly creatorId?: string;
  readonly buyerActorId?: string;
  readonly createdAt: Date;
}

/**
 * Fraud detection hooks — signal generation only.
 * No payment processor integration.
 */
export interface FraudDetectionHooks {
  inspectSale(sale: SaleRecord): readonly FraudSignal[];
  listSignals(): readonly FraudSignal[];
  clear(): void;
}

let seq = 0;

export function createFraudDetectionHooks(deps: {
  events: EventBus;
}): FraudDetectionHooks {
  const signals: FraudSignal[] = [];
  const buyerCounts = new Map<string, number>();
  const creatorVelocity = new Map<string, number[]>();

  return {
    inspectSale(sale) {
      const found: FraudSignal[] = [];
      const now = Date.now();

      const buyerCount = (buyerCounts.get(sale.buyerActorId) ?? 0) + 1;
      buyerCounts.set(sale.buyerActorId, buyerCount);
      if (buyerCount >= 5) {
        seq += 1;
        found.push(
          Object.freeze({
            id: `fraud-${seq}`,
            code: "buyer-velocity",
            severity: "watch",
            message: "Buyer has many simulated purchases in session",
            saleId: sale.id,
            buyerActorId: sale.buyerActorId,
            createdAt: new Date(),
          }),
        );
      }

      if (sale.gross.amountMinor === 0) {
        seq += 1;
        found.push(
          Object.freeze({
            id: `fraud-${seq}`,
            code: "zero-price-sale",
            severity: "info",
            message: "Zero-price listing purchase",
            saleId: sale.id,
            creatorId: sale.creatorId,
            createdAt: new Date(),
          }),
        );
      }

      const times = creatorVelocity.get(sale.creatorId) ?? [];
      times.push(now);
      const recent = times.filter((t) => now - t < 60_000);
      creatorVelocity.set(sale.creatorId, recent);
      if (recent.length >= 8) {
        seq += 1;
        found.push(
          Object.freeze({
            id: `fraud-${seq}`,
            code: "creator-sale-burst",
            severity: "high",
            message: "Creator sale burst detected (simulated)",
            saleId: sale.id,
            creatorId: sale.creatorId,
            createdAt: new Date(),
          }),
        );
      }

      for (const signal of found) {
        signals.push(signal);
        deps.events.publish("creator-economy.fraud.signal", {
          signalId: signal.id,
          code: signal.code,
          severity: signal.severity,
        });
      }
      return Object.freeze(found);
    },

    listSignals() {
      return Object.freeze([...signals]);
    },

    clear() {
      signals.length = 0;
      buyerCounts.clear();
      creatorVelocity.clear();
    },
  };
}
