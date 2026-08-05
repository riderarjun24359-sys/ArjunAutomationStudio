/**
 * Navigation registry — conceptual IA regions and nodes (not UI).
 * Aligns with Sprint 5 Navigation Architecture.
 */

export type NavigationRegionId =
  | "home-of-work"
  | "truth"
  | "decisions"
  | "assets-variants"
  | "logistics"
  | "ship"
  | "boundaries"
  | "control"
  | "quality-gates";

export interface NavigationNode {
  readonly id: string;
  readonly regionId: NavigationRegionId;
  readonly label: string;
  readonly description?: string;
  readonly relatedModuleIds?: readonly string[];
  readonly parentNodeId?: string;
}

export interface NavigationRegion {
  readonly id: NavigationRegionId;
  readonly label: string;
  readonly description: string;
}

export interface NavigationRegistry {
  registerRegion(region: NavigationRegion): void;
  registerNode(node: NavigationNode): void;
  getRegion(id: NavigationRegionId): NavigationRegion | undefined;
  getNode(id: string): NavigationNode | undefined;
  listRegions(): readonly NavigationRegion[];
  listNodes(regionId?: NavigationRegionId): readonly NavigationNode[];
  hasRegion(id: NavigationRegionId): boolean;
  hasNode(id: string): boolean;
  clear(): void;
}

export function createNavigationRegistry(): NavigationRegistry {
  const regions = new Map<NavigationRegionId, NavigationRegion>();
  const nodes = new Map<string, NavigationNode>();

  return {
    registerRegion(region) {
      if (regions.has(region.id)) {
        throw new Error(`Navigation region already registered: ${region.id}`);
      }
      regions.set(region.id, Object.freeze({ ...region }));
    },

    registerNode(node) {
      if (nodes.has(node.id)) {
        throw new Error(`Navigation node already registered: ${node.id}`);
      }
      if (!regions.has(node.regionId)) {
        throw new Error(
          `Cannot register node ${node.id}: unknown region ${node.regionId}`,
        );
      }
      if (node.parentNodeId && !nodes.has(node.parentNodeId)) {
        throw new Error(
          `Cannot register node ${node.id}: unknown parent ${node.parentNodeId}`,
        );
      }
      nodes.set(node.id, Object.freeze({ ...node }));
    },

    getRegion(id) {
      return regions.get(id);
    },

    getNode(id) {
      return nodes.get(id);
    },

    listRegions() {
      return Object.freeze([...regions.values()]);
    },

    listNodes(regionId) {
      const items = regionId
        ? [...nodes.values()].filter((n) => n.regionId === regionId)
        : [...nodes.values()];
      return Object.freeze(items);
    },

    hasRegion(id) {
      return regions.has(id);
    },

    hasNode(id) {
      return nodes.has(id);
    },

    clear() {
      regions.clear();
      nodes.clear();
    },
  };
}

export function seedDefaultNavigationRegions(
  registry: NavigationRegistry,
): void {
  const defaults: NavigationRegion[] = [
    {
      id: "home-of-work",
      label: "Home of work",
      description: "Active projects, waits, owned decisions, capacity signals",
    },
    {
      id: "truth",
      label: "Truth",
      description: "Versions, publish pins, handoff packages",
    },
    {
      id: "decisions",
      label: "Decisions",
      description: "Review cycles and commercial round state",
    },
    {
      id: "assets-variants",
      label: "Assets & variants",
      description: "Findability, masters, channel variants, lineage",
    },
    {
      id: "logistics",
      label: "Logistics",
      description: "Media movement and vendor sync",
    },
    {
      id: "ship",
      label: "Ship",
      description: "Delivery packages and acceptance",
    },
    {
      id: "boundaries",
      label: "Boundaries",
      description: "External access and offboarding",
    },
    {
      id: "control",
      label: "Control",
      description: "Policies, portfolio, cost transparency",
    },
    {
      id: "quality-gates",
      label: "Quality gates",
      description: "Accessibility and production discipline hooks",
    },
  ];

  for (const region of defaults) {
    if (!registry.hasRegion(region.id)) {
      registry.registerRegion(region);
    }
  }
}
