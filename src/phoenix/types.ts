/**
 * Project Phoenix — Domain Platform V1.0 RC readiness types.
 * Thin audit harness only; no new creative engines.
 */

export type PhoenixLifecycle = "created" | "booted" | "shutdown";

/** Package / gate version for Domain Platform V1.0 RC */
export const PHOENIX_VERSION = "1.0.0-rc.1";

export const PHOENIX_PHASE_FLAG = "phoenix.v1.readiness" as const;

export const PHOENIX_RELEASE_FLAG = PHOENIX_PHASE_FLAG;

export const PHOENIX_SERVICE_IDS = {
  gate: "phoenix.readiness-gate",
} as const;

/** Honest product label — domain complete; full product UI still beta */
export const PRODUCT_READINESS_LABEL =
  "Domain Platform V1.0 RC (headless); Product UI V1 not claimed" as const;

export type PhoenixProgramId =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23
  | 24
  | 25;

export interface PhoenixIssue {
  readonly code: string;
  readonly message: string;
  readonly severity: "error" | "warning" | "info";
  readonly program?: PhoenixProgramId;
}

export interface PhoenixModuleGateResult {
  readonly moduleId: string;
  readonly ok: boolean;
  readonly issues: readonly PhoenixIssue[];
}

export interface PhoenixReadinessScore {
  /** 0–100 composite for Domain Platform V1.0 RC (not full UI product) */
  readonly score: number;
  readonly maxScore: 100;
  readonly label: typeof PRODUCT_READINESS_LABEL;
  readonly rubric: Readonly<Record<string, number>>;
}

export interface PhoenixGateReport {
  readonly version: typeof PHOENIX_VERSION;
  readonly ok: boolean;
  readonly score: PhoenixReadinessScore;
  readonly modules: readonly PhoenixModuleGateResult[];
  readonly issues: readonly PhoenixIssue[];
  readonly programsCovered: readonly PhoenixProgramId[];
}
