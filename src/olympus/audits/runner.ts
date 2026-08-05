import type { AuditFinding, AuditReport, OlympusImprovementId } from "../types.js";

export interface AuditContext {
  readonly hasShell: boolean;
  readonly hasFoundation: boolean;
  readonly hasSil?: boolean;
  readonly hasCreatorEconomy?: boolean;
  readonly hasCreatorE2e?: boolean;
  readonly hasCreatorExperience?: boolean;
  readonly adlThemeTokensPresent: boolean;
  readonly missingAdlTokens: readonly string[];
  readonly singleCommandRegistry: boolean;
  readonly singleNavigationRegistry: boolean;
  readonly singleNotificationCenter: boolean;
  readonly commandCount: number;
  readonly shortcutOrphans: number;
  readonly chordCollisions: number;
  readonly a11yOk: boolean;
  readonly documentationPathsPresent: readonly string[];
  readonly requiredDocPaths: readonly string[];
  readonly errorRecoveryHooks: readonly string[];
  readonly silPolicyCompliant?: boolean;
  readonly marketplacePaymentsAbsent: boolean;
}

function report(
  id: OlympusImprovementId,
  name: string,
  findings: AuditFinding[],
): AuditReport {
  const passed = findings.every((f) => f.severity !== "error");
  return {
    id,
    name,
    passed,
    findings: Object.freeze(findings),
    checkedAt: new Date(),
  };
}

/** 21. Visual consistency audit (vs ADL) */
export function auditVisualConsistency(ctx: AuditContext): AuditReport {
  const findings: AuditFinding[] = [];
  if (!ctx.adlThemeTokensPresent) {
    findings.push({
      code: "adl_tokens_missing",
      message: `Missing ADL tokens: ${ctx.missingAdlTokens.join(", ") || "all"}`,
      severity: "error",
      improvementId: "audit-visual-consistency",
    });
  }
  return report("audit-visual-consistency", "Visual consistency (ADL)", findings);
}

/** 22. Motion consistency audit (vs AML) */
export function auditMotionConsistency(ctx: AuditContext): AuditReport {
  const findings: AuditFinding[] = [];
  if (!ctx.a11yOk) {
    findings.push({
      code: "reduce_motion_contract",
      message: "Accessibility contracts incomplete for AML reduce-motion",
      severity: "error",
      improvementId: "audit-motion-consistency",
    });
  } else {
    findings.push({
      code: "aml_reduce_motion",
      message: "Reduce-motion preference contract available (AML-aligned)",
      severity: "info",
      improvementId: "audit-motion-consistency",
    });
  }
  return report("audit-motion-consistency", "Motion consistency (AML)", findings);
}

/** 23. Component consistency audit */
export function auditComponentConsistency(ctx: AuditContext): AuditReport {
  const findings: AuditFinding[] = [];
  if (!ctx.singleCommandRegistry) {
    findings.push({
      code: "duplicate_commands",
      message: "Command palette identity is not unified",
      severity: "error",
      improvementId: "audit-component-consistency",
    });
  }
  if (!ctx.singleNavigationRegistry) {
    findings.push({
      code: "duplicate_nav",
      message: "Navigation identity is not unified",
      severity: "error",
      improvementId: "audit-component-consistency",
    });
  }
  if (!ctx.singleNotificationCenter) {
    findings.push({
      code: "duplicate_notifications",
      message: "Notification center identity is not unified",
      severity: "error",
      improvementId: "audit-component-consistency",
    });
  }
  if (ctx.chordCollisions > 0) {
    findings.push({
      code: "shortcut_collisions",
      message: `${ctx.chordCollisions} shortcut chord collision(s)`,
      severity: "warning",
      improvementId: "audit-component-consistency",
    });
  }
  if (ctx.shortcutOrphans > 0) {
    findings.push({
      code: "orphan_shortcuts",
      message: `${ctx.shortcutOrphans} shortcut(s) without commands`,
      severity: "warning",
      improvementId: "audit-component-consistency",
    });
  }
  return report(
    "audit-component-consistency",
    "Component consistency",
    findings,
  );
}

/** 24. Documentation audit */
export function auditDocumentation(ctx: AuditContext): AuditReport {
  const findings: AuditFinding[] = [];
  const present = new Set(ctx.documentationPathsPresent);
  for (const path of ctx.requiredDocPaths) {
    if (!present.has(path)) {
      findings.push({
        code: "doc_missing",
        message: `Missing documentation: ${path}`,
        severity: "error",
        improvementId: "audit-documentation",
        path,
      });
    }
  }
  return report("audit-documentation", "Documentation audit", findings);
}

/** 25. Error handling audit */
export function auditErrorHandling(ctx: AuditContext): AuditReport {
  const findings: AuditFinding[] = [];
  const required = ["shutdown", "boot_guard", "unknown_command"];
  for (const hook of required) {
    if (!ctx.errorRecoveryHooks.includes(hook)) {
      findings.push({
        code: "error_hook_missing",
        message: `Missing error recovery hook: ${hook}`,
        severity: "error",
        improvementId: "audit-error-handling",
      });
    }
  }
  return report("audit-error-handling", "Error handling audit", findings);
}

/** 26. End-to-end creator journey audit */
export function auditE2eCreatorJourney(ctx: AuditContext): AuditReport {
  const findings: AuditFinding[] = [];
  if (!ctx.hasShell || !ctx.hasFoundation) {
    findings.push({
      code: "journey_prereq",
      message: "Shell and project-asset foundation required for creator journey",
      severity: "error",
      improvementId: "audit-e2e-creator-journey",
    });
  }
  if (!ctx.hasCreatorE2e) {
    findings.push({
      code: "e2e_optional",
      message: "Creator e2e workflow not wired (optional but recommended)",
      severity: "warning",
      improvementId: "audit-e2e-creator-journey",
    });
  }
  return report(
    "audit-e2e-creator-journey",
    "E2E creator journey",
    findings,
  );
}

/** 27. Agency workflow audit */
export function auditAgencyWorkflow(ctx: AuditContext): AuditReport {
  const findings: AuditFinding[] = [];
  if (!ctx.hasShell) {
    findings.push({
      code: "agency_shell",
      message: "Agency multi-workspace requires shell",
      severity: "error",
      improvementId: "audit-agency-workflow",
    });
  }
  if (ctx.commandCount < 1) {
    findings.push({
      code: "agency_commands",
      message: "Agency workflows need at least one shared command",
      severity: "warning",
      improvementId: "audit-agency-workflow",
    });
  }
  return report("audit-agency-workflow", "Agency workflow", findings);
}

/** 28. Enterprise workflow audit */
export function auditEnterpriseWorkflow(ctx: AuditContext): AuditReport {
  const findings: AuditFinding[] = [];
  if (!ctx.a11yOk) {
    findings.push({
      code: "enterprise_a11y",
      message: "Enterprise workflows require a11y contracts",
      severity: "error",
      improvementId: "audit-enterprise-workflow",
    });
  }
  if (!ctx.adlThemeTokensPresent) {
    findings.push({
      code: "enterprise_theme",
      message: "Enterprise theming requires ADL baseline tokens",
      severity: "error",
      improvementId: "audit-enterprise-workflow",
    });
  }
  return report("audit-enterprise-workflow", "Enterprise workflow", findings);
}

/** 29. Marketplace workflow audit (readiness — no payments) */
export function auditMarketplaceWorkflow(ctx: AuditContext): AuditReport {
  const findings: AuditFinding[] = [];
  if (!ctx.marketplacePaymentsAbsent) {
    findings.push({
      code: "payments_forbidden",
      message: "Marketplace audit failed: payment gateway surface detected",
      severity: "error",
      improvementId: "audit-marketplace-workflow",
    });
  }
  if (!ctx.hasCreatorEconomy) {
    findings.push({
      code: "economy_optional",
      message: "Creator economy not wired; marketplace readiness deferred",
      severity: "warning",
      improvementId: "audit-marketplace-workflow",
    });
  }
  return report(
    "audit-marketplace-workflow",
    "Marketplace workflow readiness",
    findings,
  );
}

/** 30. Studio intelligence workflow audit */
export function auditSilWorkflow(ctx: AuditContext): AuditReport {
  const findings: AuditFinding[] = [];
  if (ctx.hasSil === false || ctx.hasSil === undefined) {
    findings.push({
      code: "sil_optional",
      message: "SIL not wired; intelligence workflow audit skipped lightly",
      severity: "warning",
      improvementId: "audit-sil-workflow",
    });
  } else if (ctx.silPolicyCompliant === false) {
    findings.push({
      code: "sil_policy",
      message: "SIL policy non-compliant (human-in-control / no cloud AI)",
      severity: "error",
      improvementId: "audit-sil-workflow",
    });
  }
  return report("audit-sil-workflow", "SIL workflow compliance", findings);
}

export interface OlympusAuditRunner {
  runAll(ctx: AuditContext): readonly AuditReport[];
  allPassed(reports: readonly AuditReport[]): boolean;
}

export function createOlympusAuditRunner(): OlympusAuditRunner {
  return {
    runAll(ctx) {
      return Object.freeze([
        auditVisualConsistency(ctx),
        auditMotionConsistency(ctx),
        auditComponentConsistency(ctx),
        auditDocumentation(ctx),
        auditErrorHandling(ctx),
        auditE2eCreatorJourney(ctx),
        auditAgencyWorkflow(ctx),
        auditEnterpriseWorkflow(ctx),
        auditMarketplaceWorkflow(ctx),
        auditSilWorkflow(ctx),
      ]);
    },
    allPassed(reports) {
      return reports.every((r) => r.passed);
    },
  };
}
