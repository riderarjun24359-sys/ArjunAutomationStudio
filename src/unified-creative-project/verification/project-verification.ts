import type { UnifiedCreativeProject } from "../unified-creative-project.js";

export interface VerificationIssue {
  readonly code: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}

export interface ProjectVerificationResult {
  readonly ok: boolean;
  readonly issues: readonly VerificationIssue[];
}

export interface ProjectVerification {
  verify(project: UnifiedCreativeProject): ProjectVerificationResult;
}

export function createProjectVerification(): ProjectVerification {
  return {
    verify(project) {
      const issues: VerificationIssue[] = [];
      if (project.lifecycle !== "booted") {
        issues.push({
          code: "not_booted",
          message: "Unified creative project is not booted",
          severity: "error",
        });
      }
      const ctx = project.sharedContext.get();
      if (!ctx) {
        issues.push({
          code: "no_context",
          message: "Shared project context is not open",
          severity: "error",
        });
      } else {
        if (ctx.attachedWorkspaces.length < 3) {
          issues.push({
            code: "workspaces_incomplete",
            message: "Expected video, audio, and design workspaces attached",
            severity: "warning",
          });
        }
        const projectRecord = project.foundation.projects.get(ctx.projectId);
        if (!projectRecord) {
          issues.push({
            code: "missing_project",
            message: `Project record missing: ${ctx.projectId}`,
            severity: "error",
          });
        }
      }

      if (!project.kernel.featureFlags.isEnabled("unified-creative-project.release.0.4")) {
        issues.push({
          code: "flag_disabled",
          message: "Release 0.4 feature flag is disabled",
          severity: "warning",
        });
      }

      const ok = issues.every((i) => i.severity !== "error");
      return { ok, issues: Object.freeze(issues) };
    },
  };
}
