/**
 * Studio Kernel public API (Sprint 10 — M0 substrate).
 */

export {
  createStudioKernel,
  KERNEL_VERSION,
  type KernelLifecycle,
  type StudioKernel,
  type StudioKernelOptions,
} from "./studio-kernel.js";

export type {
  AggregateHealth,
  Disposable,
  HealthReport,
  HealthStatus,
  KernelComponentId,
  Unsubscribe,
} from "./types.js";

export {
  createEventBus,
  type EventBus,
  type EventEnvelope,
  type EventHandler,
  type KernelEventMap,
  type KernelEventType,
} from "./event-bus/event-bus.js";

export {
  createModuleRegistry,
  seedCoreModulePlaceholders,
  type ModuleCapability,
  type ModuleRegistry,
  type ProductModuleDefinition,
  type ProductModuleId,
} from "./module-registry/module-registry.js";

export {
  createWorkspaceRegistry,
  type WorkspaceDefinition,
  type WorkspaceKind,
  type WorkspaceLifecycle,
  type WorkspaceRegistry,
} from "./workspace-registry/workspace-registry.js";

export {
  createNavigationRegistry,
  seedDefaultNavigationRegions,
  type NavigationNode,
  type NavigationRegion,
  type NavigationRegionId,
  type NavigationRegistry,
} from "./navigation-registry/navigation-registry.js";

export {
  createSharedServiceRegistry,
  type ServiceDescriptor,
  type ServiceFactory,
  type SharedServiceRegistry,
} from "./shared-service-registry/shared-service-registry.js";

export {
  createPluginRegistry,
  type PluginDeclaration,
  type PluginLifecycleHook,
  type PluginLifecycleState,
  type PluginRegistry,
  type PluginRiskClass,
  type RegisteredPlugin,
} from "./plugin-registry/plugin-registry.js";

export {
  createFeatureFlagSystem,
  type FeatureFlagDefinition,
  type FeatureFlagState,
  type FeatureFlagSystem,
} from "./feature-flags/feature-flags.js";

export {
  createConfigurationRegistry,
  type ConfigEntry,
  type ConfigState,
  type ConfigValue,
  type ConfigurationRegistry,
} from "./configuration-registry/configuration-registry.js";

export {
  createHealthMonitor,
  healthyProbe,
  type HealthMonitor,
  type HealthProbe,
} from "./health-monitor/health-monitor.js";
