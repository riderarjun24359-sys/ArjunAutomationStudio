/**
 * Shared kernel types for Arjun Automation Studio (M0 / TL2 substrate).
 * Conceptual IDs and contracts only — no persistence or auth.
 */

export type KernelComponentId =
  | "module-registry"
  | "workspace-registry"
  | "navigation-registry"
  | "event-bus"
  | "shared-service-registry"
  | "plugin-registry"
  | "feature-flags"
  | "configuration-registry"
  | "health-monitor";

export type HealthStatus = "healthy" | "degraded" | "unhealthy" | "unknown";

export interface HealthReport {
  readonly componentId: KernelComponentId | string;
  readonly status: HealthStatus;
  readonly message?: string;
  readonly checkedAt: Date;
  readonly details?: Readonly<Record<string, unknown>>;
}

export interface AggregateHealth {
  readonly status: HealthStatus;
  readonly components: readonly HealthReport[];
  readonly checkedAt: Date;
}

export type Unsubscribe = () => void;

export interface Disposable {
  dispose(): void;
}
