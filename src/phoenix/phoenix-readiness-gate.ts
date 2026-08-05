import type { CreatorEconomyFoundation } from "../creator-economy/creator-economy-foundation.js";
import { creatorEconomyPaymentsAbsent } from "../creator-economy/verification/payments-absent.js";
import { createCreatorEconomyReadiness } from "../creator-economy/verification/readiness.js";
import type { CreatorExperienceExcellence } from "../creator-experience/creator-experience-layer.js";
import { createCreatorExperienceReadiness } from "../creator-experience/verification/readiness.js";
import type { StudioKernel } from "../kernel/studio-kernel.js";
import type { ProjectOlympus } from "../olympus/project-olympus.js";
import { createOlympusReadiness } from "../olympus/verification/readiness.js";
import type { StudioIntelligenceLayer } from "../studio-intelligence/studio-intelligence-layer.js";
import { createStudioIntelligenceReadiness } from "../studio-intelligence/verification/readiness.js";
import {
  PHOENIX_PHASE_FLAG,
  PHOENIX_VERSION,
  PRODUCT_READINESS_LABEL,
  type PhoenixGateReport,
  type PhoenixIssue,
  type PhoenixLifecycle,
  type PhoenixModuleGateResult,
  type PhoenixProgramId,
  type PhoenixReadinessScore,
} from "./types.js";

export { creatorEconomyPaymentsAbsent };

export interface PhoenixReadinessGateOptions {
  readonly kernel: StudioKernel;
  readonly sil?: StudioIntelligenceLayer;
  readonly creatorEconomy?: CreatorEconomyFoundation;
  readonly creatorExperience?: CreatorExperienceExcellence;
  readonly olympus?: ProjectOlympus;
  /** When true (default), enable phoenix.v1.readiness on boot if missing */
  readonly ensureFlag?: boolean;
}

export interface PhoenixReadinessGate {
  readonly version: typeof PHOENIX_VERSION;
  readonly productLabel: typeof PRODUCT_READINESS_LABEL;
  get lifecycle(): PhoenixLifecycle;
  boot(): void;
  shutdown(reason?: string): void;
  /** Compose existing module readiness + cross-cutting V1 checks */
  evaluate(): PhoenixGateReport;
}

const ALL_PROGRAMS: readonly PhoenixProgramId[] = Object.freeze([
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
  23, 24, 25,
]) as readonly PhoenixProgramId[];

function mapIssues(
  issues: readonly { code: string; message: string; severity: string }[],
  program?: PhoenixProgramId,
): PhoenixIssue[] {
  return issues.map((i) => ({
    code: i.code,
    message: i.message,
    severity: (i.severity === "error"
      ? "error"
      : i.severity === "warning"
        ? "warning"
        : "info") as PhoenixIssue["severity"],
    ...(program !== undefined ? { program } : {}),
  }));
}

function computeScore(input: {
  modules: readonly PhoenixModuleGateResult[];
  crossCutting: readonly PhoenixIssue[];
  hasUiSurface: boolean;
}): PhoenixReadinessScore {
  const rubric: Record<string, number> = {
    domainModules: 0,
    intelligenceExperience: 0,
    marketplaceDomain: 0,
    unification: 0,
    runtimeHygiene: 0,
    docsAndContracts: 0,
    a11yDesignContract: 0,
    productUi: 0,
  };

  const moduleOk = input.modules.filter((m) => m.ok).length;
  const moduleTotal = Math.max(1, input.modules.length);
  rubric.domainModules = Math.round((moduleOk / moduleTotal) * 35);

  const sil = input.modules.find((m) => m.moduleId === "studio-intelligence");
  const cex = input.modules.find((m) => m.moduleId === "creator-experience");
  let intel = 0;
  if (sil?.ok) intel += 6;
  if (cex?.ok) intel += 6;
  rubric.intelligenceExperience = intel;

  const economy = input.modules.find((m) => m.moduleId === "creator-economy");
  rubric.marketplaceDomain = economy?.ok ? 10 : economy ? 4 : 7;

  const oly = input.modules.find((m) => m.moduleId === "olympus");
  rubric.unification = oly?.ok ? 12 : oly ? 5 : 6;

  const hygieneErrors = input.crossCutting.filter(
    (i) =>
      i.severity === "error" &&
      (i.code.startsWith("memory_") ||
        i.code.startsWith("startup_") ||
        i.code.startsWith("background_")),
  ).length;
  rubric.runtimeHygiene = Math.max(0, 8 - hygieneErrors * 2);

  const docErrors = input.crossCutting.filter(
    (i) =>
      i.severity === "error" &&
      (i.code.startsWith("docs_") ||
        i.code.startsWith("api_") ||
        i.code.startsWith("recovery_")),
  ).length;
  rubric.docsAndContracts = Math.max(0, 10 - docErrors * 2);

  const a11yFindings = input.crossCutting.filter(
    (i) =>
      i.code.startsWith("a11y_") ||
      i.code.startsWith("adl_") ||
      i.code.startsWith("aml_"),
  );
  const a11yErrors = a11yFindings.filter((i) => i.severity === "error").length;
  rubric.a11yDesignContract = Math.max(
    0,
    8 - a11yErrors * 2 - Math.min(2, Math.max(0, a11yFindings.length - a11yErrors)),
  );

  rubric.productUi = input.hasUiSurface ? 5 : 2;

  const score = Object.values(rubric).reduce((a, b) => a + b, 0);
  return {
    score: Math.min(100, Math.max(0, score)),
    maxScore: 100,
    label: PRODUCT_READINESS_LABEL,
    rubric: Object.freeze(rubric),
  };
}

/**
 * Thin readiness gate composing existing module verify() surfaces.
 * Does not invent editors, payments, or UI.
 */
export function createPhoenixReadinessGate(
  options: PhoenixReadinessGateOptions,
): PhoenixReadinessGate {
  const { kernel } = options;
  const ensureFlag = options.ensureFlag !== false;
  let lifecycle: PhoenixLifecycle = "created";

  const silReadiness = createStudioIntelligenceReadiness();
  const economyReadiness = createCreatorEconomyReadiness();
  const cexReadiness = createCreatorExperienceReadiness();
  const olympusReadiness = createOlympusReadiness();

  return {
    version: PHOENIX_VERSION,
    productLabel: PRODUCT_READINESS_LABEL,
    get lifecycle() {
      return lifecycle;
    },

    boot() {
      if (lifecycle === "booted") {
        throw new Error("Phoenix readiness gate already booted");
      }
      if (lifecycle === "shutdown") {
        throw new Error(
          "Phoenix readiness gate shut down; create a new instance",
        );
      }
      if (ensureFlag && !kernel.featureFlags.has(PHOENIX_PHASE_FLAG)) {
        kernel.featureFlags.define({
          key: PHOENIX_PHASE_FLAG,
          description: "Project Phoenix Domain Platform V1.0 RC readiness",
          defaultEnabled: true,
        });
      }
      if (ensureFlag) {
        kernel.featureFlags.set(PHOENIX_PHASE_FLAG, true);
      }
      if (kernel.lifecycle === "created") {
        kernel.boot();
      }
      lifecycle = "booted";
      kernel.events.publish("phoenix.gate.booted", {
        version: PHOENIX_VERSION,
      });
    },

    shutdown(reason = "shutdown") {
      if (lifecycle !== "booted") {
        throw new Error("Phoenix readiness gate is not booted");
      }
      lifecycle = "shutdown";
      kernel.events.publish("phoenix.gate.shutdown", { reason });
    },

    evaluate() {
      if (lifecycle !== "booted") {
        throw new Error(
          "Phoenix readiness gate must be booted before evaluate()",
        );
      }

      const modules: PhoenixModuleGateResult[] = [];
      const crossCutting: PhoenixIssue[] = [];

      modules.push({
        moduleId: "kernel",
        ok: kernel.lifecycle === "booted",
        issues:
          kernel.lifecycle === "booted"
            ? []
            : [
                {
                  code: "kernel_not_booted",
                  message: "Studio kernel is not booted",
                  severity: "error",
                  program: 1,
                },
              ],
      });

      if (options.sil) {
        const r = silReadiness.verify(options.sil);
        modules.push({
          moduleId: "studio-intelligence",
          ok: r.ok,
          issues: mapIssues(r.issues, 20),
        });
      }

      if (options.creatorEconomy) {
        const r = economyReadiness.verify(options.creatorEconomy);
        modules.push({
          moduleId: "creator-economy",
          ok: r.ok,
          issues: mapIssues(r.issues, 19),
        });
        if (!creatorEconomyPaymentsAbsent(options.creatorEconomy)) {
          crossCutting.push({
            code: "marketplace_payments_signal",
            message:
              "Creator economy readiness detected non-simulated sales or payment-gateway policy text",
            severity: "error",
            program: 19,
          });
        }
      }

      if (options.creatorExperience) {
        const r = cexReadiness.verify(options.creatorExperience);
        modules.push({
          moduleId: "creator-experience",
          ok: r.ok,
          issues: mapIssues(r.issues, 21),
        });
      }

      if (options.olympus) {
        const r = olympusReadiness.verify(options.olympus);
        modules.push({
          moduleId: "olympus",
          ok: r.ok,
          issues: mapIssues(r.issues, 8),
        });

        const audits = options.olympus.runAudits([
          "architecture/SPRINT_X4_PROJECT_OLYMPUS/README.md",
          "architecture/SPRINT_X4_PROJECT_OLYMPUS/IMPROVEMENT_INDEX.md",
          "architecture/SPRINT_X4_PROJECT_OLYMPUS/PRODUCT_READINESS.md",
          "architecture/SPRINT_X1_ARJUN_DESIGN_MOTION_LANGUAGE/README.md",
        ]);
        for (const report of audits) {
          for (const finding of report.findings) {
            if (finding.severity === "error" || finding.severity === "warning") {
              crossCutting.push({
                code: `olympus_audit_${report.id}_${finding.code}`,
                message: finding.message,
                severity: finding.severity === "error" ? "error" : "warning",
                program: 1,
              });
            }
          }
        }
      }

      if (!kernel.featureFlags.isEnabled(PHOENIX_PHASE_FLAG)) {
        crossCutting.push({
          code: "flag_disabled",
          message: "phoenix.v1.readiness feature flag is disabled",
          severity: "warning",
          program: 25,
        });
      }

      crossCutting.push({
        code: "product_ui_not_claimed",
        message:
          "Full product UI V1 is not claimed — Domain Platform V1.0 RC only (headless)",
        severity: "info",
        program: 21,
      });

      crossCutting.push({
        code: "adl_aml_contractual",
        message:
          "ADL/AML compliance is contractual/headless (X.1 token baseline + reduce-motion); visual UI not shipped",
        severity: "info",
        program: 22,
      });

      const score = computeScore({
        modules,
        crossCutting,
        hasUiSurface: false,
      });

      const allIssues = [
        ...modules.flatMap((m) => m.issues),
        ...crossCutting,
      ];
      const ok =
        modules.every((m) => m.ok) &&
        allIssues.every((i) => i.severity !== "error") &&
        score.score >= 70;

      return {
        version: PHOENIX_VERSION,
        ok,
        score,
        modules: Object.freeze(modules),
        issues: Object.freeze(allIssues),
        programsCovered: ALL_PROGRAMS,
      };
    },
  };
}
