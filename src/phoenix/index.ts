/**
 * Project Phoenix — Domain Platform V1.0 RC readiness harness.
 * Composes existing module readiness; no new creative engines.
 */

export {
  createPhoenixReadinessGate,
  creatorEconomyPaymentsAbsent,
  type PhoenixReadinessGate,
  type PhoenixReadinessGateOptions,
} from "./phoenix-readiness-gate.js";

export {
  PHOENIX_PHASE_FLAG,
  PHOENIX_RELEASE_FLAG,
  PHOENIX_SERVICE_IDS,
  PHOENIX_VERSION,
  PRODUCT_READINESS_LABEL,
  type PhoenixGateReport,
  type PhoenixIssue,
  type PhoenixLifecycle,
  type PhoenixModuleGateResult,
  type PhoenixProgramId,
  type PhoenixReadinessScore,
} from "./types.js";
