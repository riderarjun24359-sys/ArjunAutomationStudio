import type { GlobalNavigation } from "../../workspace/global-navigation/global-navigation.js";

/**
 * 1. Unified Navigation — adapter over Studio Shell GlobalNavigation.
 * Single IA trail; no parallel nav registry.
 */
export interface UnifiedNavigation {
  readonly underlying: GlobalNavigation;
  listRegions(): ReturnType<GlobalNavigation["listRegions"]>;
  listNodes(
    regionId?: Parameters<GlobalNavigation["listNodes"]>[0],
  ): ReturnType<GlobalNavigation["listNodes"]>;
  activate(nodeId: string): ReturnType<GlobalNavigation["activate"]>;
  getActiveNodeId(): string | undefined;
  getTrail(limit?: number): ReturnType<GlobalNavigation["getTrail"]>;
  /** Identity check: same object reference as shell navigation */
  isCanonical(nav: GlobalNavigation): boolean;
}

export function createUnifiedNavigation(
  navigation: GlobalNavigation,
): UnifiedNavigation {
  return {
    underlying: navigation,
    listRegions: () => navigation.listRegions(),
    listNodes: (regionId) => navigation.listNodes(regionId),
    activate: (nodeId) => navigation.activate(nodeId),
    getActiveNodeId: () => navigation.getActiveNodeId(),
    getTrail: (limit) => navigation.getTrail(limit),
    isCanonical: (nav) => nav === navigation,
  };
}
