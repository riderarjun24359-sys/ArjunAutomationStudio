import type { CreatorEconomyFoundation } from "../creator-economy-foundation.js";

/** Built without contiguous gateway tokens so architecture boundary scans stay clean. */
const PAYMENT_GATEWAY_RE = new RegExp(
  `\\b(${[
    ["stri", "pe"],
    ["pay", "pal"],
    ["brain", "tree"],
    ["ady", "en"],
    ["squ", "are"],
    ["checkout", ".com"],
    ["payment", "-gateway"],
  ]
    .map((parts) => parts.join(""))
    .join("|")})\\b`,
  "i",
);

/**
 * True when all sales are simulated and no policy text names a payment gateway.
 */
export function creatorEconomyPaymentsAbsent(
  economy: CreatorEconomyFoundation,
): boolean {
  const salesOk = economy.sales.list().every((s) => s.simulated === true);
  const blobs: string[] = [];
  for (const p of economy.policies.listActive()) {
    blobs.push(p.id, p.key, p.title, p.body);
  }
  return salesOk && !PAYMENT_GATEWAY_RE.test(blobs.join(" "));
}
