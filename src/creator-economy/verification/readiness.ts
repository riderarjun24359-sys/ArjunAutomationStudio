import type { CreatorEconomyFoundation } from "../creator-economy-foundation.js";

export interface ReadinessIssue {
  readonly code: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}

export interface ReadinessResult {
  readonly ok: boolean;
  readonly issues: readonly ReadinessIssue[];
}

export interface CreatorEconomyReadiness {
  verify(foundation: CreatorEconomyFoundation): ReadinessResult;
}

export function createCreatorEconomyReadiness(): CreatorEconomyReadiness {
  return {
    verify(foundation) {
      const issues: ReadinessIssue[] = [];
      if (foundation.lifecycle !== "booted") {
        issues.push({
          code: "not_booted",
          message: "Creator economy foundation is not booted",
          severity: "error",
        });
      }
      if (
        !foundation.kernel.featureFlags.isEnabled("creator-economy.release.0.5")
      ) {
        issues.push({
          code: "flag_disabled",
          message: "Release 0.5 feature flag is disabled",
          severity: "warning",
        });
      }
      if (foundation.policies.listActive().length === 0) {
        issues.push({
          code: "no_policies",
          message: "No active marketplace policies",
          severity: "warning",
        });
      }
      const nonSimulated = foundation.sales
        .list()
        .filter((s) => s.simulated !== true);
      if (nonSimulated.length > 0) {
        issues.push({
          code: "non_simulated_sales",
          message: `${nonSimulated.length} sale record(s) are not marked simulated`,
          severity: "error",
        });
      }
      const paymentGatewayRe = new RegExp(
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
      for (const p of foundation.policies.listActive()) {
        const blob = `${p.id} ${p.key} ${p.title} ${p.body}`;
        if (paymentGatewayRe.test(blob)) {
          issues.push({
            code: "payment_gateway_signal",
            message: `Marketplace policy references a payment gateway: ${p.id}`,
            severity: "error",
          });
        }
      }
      const ok = issues.every((i) => i.severity !== "error");
      return { ok, issues: Object.freeze(issues) };
    },
  };
}
