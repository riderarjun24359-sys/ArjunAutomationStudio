/**
 * V1 Production Program — Product UI + domain deepening toward shippable RC.
 * Composes Olympus + Phoenix; does not replace headless engines.
 */

export type V1ProductionLifecycle = "created" | "booted" | "shutdown";

/** Product UI RC atop Domain Platform Phoenix 1.0.0-rc.1 */
export const V1_PRODUCTION_VERSION = "1.0.0-rc.2" as const;

export const V1_PRODUCTION_PHASE_FLAG = "v1.production.program" as const;

export const V1_PRODUCTION_RELEASE_FLAG = V1_PRODUCTION_PHASE_FLAG;

export const V1_PRODUCTION_SERVICE_IDS = {
  gate: "v1-production.readiness-gate",
  visionFlow: "v1-production.vision-flow",
  studioFacade: "v1-production.studio-facade",
} as const;

export const PRODUCT_UI_READINESS_LABEL =
  "Product UI V1.0 RC (Forge shell + wired adapters); payments simulated; GPU editors deferred" as const;

export type V1ProgramId = "A" | "B" | "C" | "D" | "E";

/** Learn → Create → Collaborate → Deliver → Publish → Build Portfolio → Sell → Grow */
export const VISION_FLOW_STAGES = [
  "learn",
  "create",
  "collaborate",
  "deliver",
  "publish",
  "portfolio",
  "sell",
  "grow",
] as const;

export type VisionFlowStage = (typeof VISION_FLOW_STAGES)[number];

export interface V1Issue {
  readonly code: string;
  readonly message: string;
  readonly severity: "error" | "warning" | "info";
  readonly program?: V1ProgramId;
}

export interface V1ProgramGateResult {
  readonly program: V1ProgramId;
  readonly ok: boolean;
  readonly issues: readonly V1Issue[];
  readonly summary: string;
}

export interface V1ReadinessScore {
  readonly score: number;
  readonly maxScore: 100;
  readonly label: typeof PRODUCT_UI_READINESS_LABEL;
  readonly rubric: Readonly<Record<string, number>>;
}

export interface V1GateReport {
  readonly version: typeof V1_PRODUCTION_VERSION;
  readonly ok: boolean;
  readonly score: V1ReadinessScore;
  readonly programs: readonly V1ProgramGateResult[];
  readonly issues: readonly V1Issue[];
  readonly visionFlowCovered: readonly VisionFlowStage[];
  readonly phoenixPreserved: boolean;
}
