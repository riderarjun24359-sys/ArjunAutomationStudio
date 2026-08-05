import type { CreatorExperienceExcellence } from "../creator-experience-layer.js";
import { CEX_MODULE_IDS, CEX_SPRINT_FLAG } from "../types.js";

export interface ReadinessIssue {
  readonly code: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}

export interface ReadinessResult {
  readonly ok: boolean;
  readonly issues: readonly ReadinessIssue[];
}

export interface CreatorExperienceReadiness {
  verify(layer: CreatorExperienceExcellence): ReadinessResult;
}

const REQUIRED_MODULE_COUNT = 30;

export function createCreatorExperienceReadiness(): CreatorExperienceReadiness {
  return {
    verify(layer) {
      const issues: ReadinessIssue[] = [];
      if (layer.lifecycle !== "booted") {
        issues.push({
          code: "not_booted",
          message: "Creator Experience Excellence is not booted",
          severity: "error",
        });
      }
      if (!layer.kernel.featureFlags.isEnabled(CEX_SPRINT_FLAG)) {
        issues.push({
          code: "flag_disabled",
          message: "Sprint X.3 feature flag is disabled",
          severity: "warning",
        });
      }
      if (!layer.policy.everyTipDismissible || !layer.policy.neverBlocking) {
        issues.push({
          code: "policy_invalid",
          message: "ExperiencePolicy must require dismissible non-blocking tips",
          severity: "error",
        });
      }
      if (!layer.policy.alignWithSil) {
        issues.push({
          code: "sil_alignment",
          message: "ExperiencePolicy must align with SIL non-interrupt rules",
          severity: "error",
        });
      }
      if (layer.modules.length < REQUIRED_MODULE_COUNT) {
        issues.push({
          code: "modules_incomplete",
          message: `Expected ${REQUIRED_MODULE_COUNT} modules, found ${layer.modules.length}`,
          severity: "error",
        });
      }
      const ids = new Set(Object.values(CEX_MODULE_IDS));
      for (const m of layer.modules) {
        if (!ids.has(m.moduleId as (typeof CEX_MODULE_IDS)[keyof typeof CEX_MODULE_IDS])) {
          issues.push({
            code: "unknown_module",
            message: `Unexpected module id: ${m.moduleId}`,
            severity: "warning",
          });
        }
      }
      const ok = issues.every((i) => i.severity !== "error");
      return { ok, issues: Object.freeze(issues) };
    },
  };
}
