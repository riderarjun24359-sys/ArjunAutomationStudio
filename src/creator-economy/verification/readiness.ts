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
      const ok = issues.every((i) => i.severity !== "error");
      return { ok, issues: Object.freeze(issues) };
    },
  };
}
