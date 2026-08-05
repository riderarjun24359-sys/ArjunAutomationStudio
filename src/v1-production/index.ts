/**
 * V1 Production Program public API.
 */

export {
  V1_PRODUCTION_VERSION,
  V1_PRODUCTION_PHASE_FLAG,
  V1_PRODUCTION_RELEASE_FLAG,
  V1_PRODUCTION_SERVICE_IDS,
  PRODUCT_UI_READINESS_LABEL,
  VISION_FLOW_STAGES,
  type V1ProductionLifecycle,
  type V1ProgramId,
  type VisionFlowStage,
  type V1Issue,
  type V1ProgramGateResult,
  type V1ReadinessScore,
  type V1GateReport,
} from "./types.js";

export {
  createVisionFlow,
  type VisionFlow,
  type VisionFlowNode,
} from "./vision-flow.js";

export {
  createStudioFacade,
  type StudioFacade,
  type StudioFacadeOptions,
  type StudioSurface,
  type StudioSurfaceId,
} from "./studio-facade.js";

export {
  createV1ProductionGate,
  type V1ProductionGate,
  type V1ProductionGateOptions,
} from "./v1-production-gate.js";
