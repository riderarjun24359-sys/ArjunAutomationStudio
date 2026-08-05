import type { StudioIntelligenceLayer } from "../studio-intelligence-layer.js";

export interface ReadinessIssue {
  readonly code: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}

export interface ReadinessResult {
  readonly ok: boolean;
  readonly issues: readonly ReadinessIssue[];
}

export interface StudioIntelligenceReadiness {
  verify(layer: StudioIntelligenceLayer): ReadinessResult;
}

export function createStudioIntelligenceReadiness(): StudioIntelligenceReadiness {
  return {
    verify(layer) {
      const issues: ReadinessIssue[] = [];
      if (layer.lifecycle !== "booted") {
        issues.push({
          code: "not_booted",
          message: "Studio Intelligence Layer is not booted",
          severity: "error",
        });
      }
      if (!layer.kernel.featureFlags.isEnabled("studio-intelligence.phase.x2")) {
        issues.push({
          code: "flag_disabled",
          message: "Phase X.2 feature flag is disabled",
          severity: "warning",
        });
      }
      if (
        !layer.policy.everySuggestionDismissible ||
        !layer.policy.neverInterruptUsers
      ) {
        issues.push({
          code: "policy_invalid",
          message:
            "IntelligencePolicy must require dismissible non-interrupt suggestions",
          severity: "error",
        });
      }
      if (!layer.policy.humanFinalControl || !layer.policy.noMandatoryAi) {
        issues.push({
          code: "policy_human_control",
          message:
            "IntelligencePolicy must keep human final control and no mandatory AI",
          severity: "error",
        });
      }
      if (layer.policy.allowCloudAi || layer.policy.allowLlmPrompts) {
        issues.push({
          code: "ai_forbidden",
          message: "SIL must not allow cloud AI or LLM prompts",
          severity: "error",
        });
      }
      if (layer.modules.length < 30) {
        issues.push({
          code: "modules_incomplete",
          message: `Expected 30 SIL modules, found ${layer.modules.length}`,
          severity: "error",
        });
      }
      const ok = issues.every((i) => i.severity !== "error");
      return { ok, issues: Object.freeze(issues) };
    },
  };
}
