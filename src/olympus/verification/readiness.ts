import type { ProjectOlympus } from "../project-olympus.js";

export interface OlympusReadinessIssue {
  readonly code: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}

export interface OlympusReadinessResult {
  readonly ok: boolean;
  readonly issues: readonly OlympusReadinessIssue[];
}

export interface OlympusReadiness {
  verify(olympus: ProjectOlympus): OlympusReadinessResult;
}

export function createOlympusReadiness(): OlympusReadiness {
  return {
    verify(olympus) {
      const issues: OlympusReadinessIssue[] = [];
      if (olympus.lifecycle !== "booted") {
        issues.push({
          code: "not_booted",
          message: "Project Olympus is not booted",
          severity: "error",
        });
      }
      if (!olympus.kernel.featureFlags.isEnabled("olympus.sprint.x4")) {
        issues.push({
          code: "flag_disabled",
          message: "Sprint X.4 Olympus feature flag is disabled",
          severity: "warning",
        });
      }
      const identity = olympus.unificationIdentity();
      if (identity.duplicateSurfaces.length > 0) {
        issues.push({
          code: "duplicate_surfaces",
          message: `Duplicate surfaces: ${identity.duplicateSurfaces.join(", ")}`,
          severity: "error",
        });
      }
      if (!identity.singleCommandRegistry || !identity.singleNavigationRegistry) {
        issues.push({
          code: "registry_split",
          message: "Navigation or command registry is not unified",
          severity: "error",
        });
      }
      const a11y = olympus.accessibility.verifyContracts();
      if (!a11y.ok) {
        issues.push({
          code: "a11y_contract",
          message: `A11y contracts missing: ${a11y.missing.join(", ")}`,
          severity: "error",
        });
      }
      const ok = issues.every((i) => i.severity !== "error");
      return { ok, issues: Object.freeze(issues) };
    },
  };
}
