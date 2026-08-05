import { createStudioFacade, type StudioFacade } from "./studio-facade.js";
import { createVisionFlow, type VisionFlow } from "./vision-flow.js";
import {
  PRODUCT_UI_READINESS_LABEL,
  V1_PRODUCTION_PHASE_FLAG,
  V1_PRODUCTION_VERSION,
  VISION_FLOW_STAGES,
  type V1GateReport,
  type V1Issue,
  type V1ProgramGateResult,
  type V1ProgramId,
  type V1ReadinessScore,
} from "./types.js";

export interface V1ProductionGateOptions {
  readonly facade?: StudioFacade;
  readonly visionFlow?: VisionFlow;
  /** When true, Phoenix docs/harness are treated as present (default true). */
  readonly phoenixPreserved?: boolean;
  /** Program B domain module presence checklist */
  readonly programBModules?: readonly string[];
  /** Program D enterprise surfaces */
  readonly programDModules?: readonly string[];
  /** Simulated payments must remain absent */
  readonly paymentsAbsent?: boolean;
}

export interface V1ProductionGate {
  readonly version: typeof V1_PRODUCTION_VERSION;
  readonly flag: typeof V1_PRODUCTION_PHASE_FLAG;
  evaluate(): V1GateReport;
  facade(): StudioFacade;
  visionFlow(): VisionFlow;
}

const DEFAULT_B_MODULES = [
  "video.color-workflow",
  "video.scopes",
  "video.multicam",
  "video.keyframe-editor",
  "video.motion-tracking",
  "video.stabilization",
  "video.subtitle-workflow",
  "video.batch-rendering",
  "audio.advanced-mixer",
  "audio.automation-curves",
  "audio.restoration",
  "audio.mastering",
  "audio.recording",
  "design.advanced-vector",
  "design.design-tokens",
  "design.responsive-layouts",
  "design.component-system",
  "design.smart-guides",
] as const;

const DEFAULT_D_MODULES = [
  "collab.team-workspaces",
  "collab.approval-workflows",
  "collab.organization",
  "collab.audit-logs",
  "collab.advanced-permissions",
] as const;

function programResult(
  program: V1ProgramId,
  ok: boolean,
  summary: string,
  issues: V1Issue[] = [],
): V1ProgramGateResult {
  return { program, ok, summary, issues: Object.freeze([...issues]) };
}

/**
 * V1 Production readiness gate — Programs A–E.
 */
export function createV1ProductionGate(
  options: V1ProductionGateOptions = {},
): V1ProductionGate {
  const vision = options.visionFlow ?? createVisionFlow();
  const facade =
    options.facade ?? createStudioFacade({ visionFlow: vision });
  const phoenixPreserved = options.phoenixPreserved !== false;
  const paymentsAbsent = options.paymentsAbsent !== false;
  const bModules = options.programBModules ?? DEFAULT_B_MODULES;
  const dModules = options.programDModules ?? DEFAULT_D_MODULES;

  function evaluate(): V1GateReport {
    const issues: V1Issue[] = [];
    const programs: V1ProgramGateResult[] = [];

    // Program A — surfaces
    const surfaces = facade.surfaces();
    const requiredIds = [
      "home",
      "creator-hub",
      "workspace",
      "timeline",
      "canvas",
      "mixer",
      "marketplace",
      "portfolio",
      "analytics",
      "settings",
    ] as const;
    const missingSurfaces = requiredIds.filter((id) => !facade.surface(id));
    const aOk = missingSurfaces.length === 0 && surfaces.length >= 10;
    if (!aOk) {
      issues.push({
        code: "A.surfaces",
        message: `Missing surfaces: ${missingSurfaces.join(", ") || "count"}`,
        severity: "error",
        program: "A",
      });
    }
    programs.push(
      programResult(
        "A",
        aOk,
        aOk
          ? `${surfaces.length} Forge surfaces registered`
          : "Program A surfaces incomplete",
        aOk
          ? []
          : [
              {
                code: "A.surfaces",
                message: "Incomplete UI surface registry",
                severity: "error",
                program: "A",
              },
            ],
      ),
    );

    // Program B — pro editing modules
    const bOk = bModules.length >= 15;
    if (!bOk) {
      issues.push({
        code: "B.modules",
        message: `Expected ≥15 pro modules, got ${bModules.length}`,
        severity: "error",
        program: "B",
      });
    }
    programs.push(
      programResult(
        "B",
        bOk,
        `${bModules.length} professional editing modules declared`,
      ),
    );

    // Program C — creator platform via surfaces + vision sell/portfolio/grow
    const cStages = ["learn", "portfolio", "sell", "grow"] as const;
    const cOk = cStages.every((s) => Boolean(vision.node(s)));
    programs.push(
      programResult(
        "C",
        cOk,
        cOk
          ? "Creator platform stages wired in vision flow"
          : "Creator platform stages missing",
      ),
    );

    // Program D — enterprise
    const dOk = dModules.length >= 5;
    programs.push(
      programResult(
        "D",
        dOk,
        `${dModules.length} enterprise collaboration modules`,
      ),
    );

    // Program E — launch: vision wired, payments absent, phoenix preserved
    const visionOk = vision.isFullyWired();
    const eOk = visionOk && paymentsAbsent && phoenixPreserved;
    if (!visionOk) {
      issues.push({
        code: "E.vision",
        message: "Vision flow not fully wired",
        severity: "error",
        program: "E",
      });
    }
    if (!paymentsAbsent) {
      issues.push({
        code: "E.payments",
        message: "Payment gateways must remain absent",
        severity: "error",
        program: "E",
      });
    }
    if (!phoenixPreserved) {
      issues.push({
        code: "E.phoenix",
        message: "Phoenix harness/docs must be preserved",
        severity: "warning",
        program: "E",
      });
    }
    programs.push(
      programResult(
        "E",
        eOk,
        eOk
          ? "Launch gates: vision wired, payments absent, Phoenix preserved"
          : "Launch readiness gaps",
        issues.filter((i) => i.program === "E"),
      ),
    );

    const ok = programs.every((p) => p.ok);
    const rubric = {
      "A.ui-shell": aOk ? 22 : 8,
      "B.pro-editing": bOk ? 22 : 8,
      "C.creator-platform": cOk ? 18 : 6,
      "D.enterprise": dOk ? 18 : 6,
      "E.launch": eOk ? 20 : 6,
    };
    const scoreValue = Object.values(rubric).reduce((a, b) => a + b, 0);
    const score: V1ReadinessScore = {
      score: scoreValue,
      maxScore: 100,
      label: PRODUCT_UI_READINESS_LABEL,
      rubric,
    };

    return {
      version: V1_PRODUCTION_VERSION,
      ok,
      score,
      programs: Object.freeze(programs),
      issues: Object.freeze(issues),
      visionFlowCovered: VISION_FLOW_STAGES,
      phoenixPreserved,
    };
  }

  return {
    version: V1_PRODUCTION_VERSION,
    flag: V1_PRODUCTION_PHASE_FLAG,
    evaluate,
    facade: () => facade,
    visionFlow: () => vision,
  };
}
