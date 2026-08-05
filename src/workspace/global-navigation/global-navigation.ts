import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type {
  NavigationNode,
  NavigationRegion,
  NavigationRegionId,
  NavigationRegistry,
} from "../../kernel/navigation-registry/navigation-registry.js";

export interface NavigationTrailEntry {
  readonly nodeId: string;
  readonly regionId: NavigationRegionId;
  readonly activatedAt: Date;
}

export interface GlobalNavigation {
  listRegions(): readonly NavigationRegion[];
  listNodes(regionId?: NavigationRegionId): readonly NavigationNode[];
  registerNode(node: NavigationNode): void;
  activate(nodeId: string): NavigationTrailEntry;
  getActiveNodeId(): string | undefined;
  getTrail(limit?: number): readonly NavigationTrailEntry[];
  clearTrail(): void;
}

/**
 * Global Navigation — session navigation over kernel Navigation Registry IA.
 */
export function createGlobalNavigation(deps: {
  navigation: NavigationRegistry;
  events: EventBus;
}): GlobalNavigation {
  const { navigation, events } = deps;
  let activeNodeId: string | undefined;
  const trail: NavigationTrailEntry[] = [];

  return {
    listRegions() {
      return navigation.listRegions();
    },

    listNodes(regionId) {
      return navigation.listNodes(regionId);
    },

    registerNode(node) {
      navigation.registerNode(node);
      events.publish("navigation.registered", { nodeId: node.id });
    },

    activate(nodeId) {
      const node = navigation.getNode(nodeId);
      if (!node) {
        throw new Error(`Unknown navigation node: ${nodeId}`);
      }
      const entry: NavigationTrailEntry = {
        nodeId: node.id,
        regionId: node.regionId,
        activatedAt: new Date(),
      };
      activeNodeId = node.id;
      trail.push(entry);
      events.publish("navigation.activated", {
        nodeId: node.id,
        regionId: node.regionId,
      });
      return entry;
    },

    getActiveNodeId() {
      return activeNodeId;
    },

    getTrail(limit = 20) {
      const start = Math.max(0, trail.length - Math.max(0, limit));
      return Object.freeze(trail.slice(start));
    },

    clearTrail() {
      trail.length = 0;
      activeNodeId = undefined;
    },
  };
}
