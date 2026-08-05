import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DockSide } from "../types.js";

export interface DockPlacement {
  readonly panelId: string;
  readonly workspaceId: string;
  readonly side: DockSide;
  readonly order: number;
  readonly floating: boolean;
}

export interface DockingSystem {
  dock(
    workspaceId: string,
    panelId: string,
    side: DockSide,
    order?: number,
  ): DockPlacement;
  undock(workspaceId: string, panelId: string): DockPlacement;
  getPlacement(
    workspaceId: string,
    panelId: string,
  ): DockPlacement | undefined;
  list(workspaceId: string, side?: DockSide): readonly DockPlacement[];
  move(
    workspaceId: string,
    panelId: string,
    side: DockSide,
    order?: number,
  ): DockPlacement;
}

function key(workspaceId: string, panelId: string): string {
  return `${workspaceId}::${panelId}`;
}

/**
 * Docking System — logical dock/undock/float placements (not pixel chrome).
 */
export function createDockingSystem(deps: { events: EventBus }): DockingSystem {
  const { events } = deps;
  const placements = new Map<string, DockPlacement>();

  function publish(workspaceId: string): void {
    events.publish("layout.changed", { workspaceId, reason: "dock" });
  }

  return {
    dock(workspaceId, panelId, side, order = 0) {
      const placement: DockPlacement = {
        panelId,
        workspaceId,
        side,
        order,
        floating: false,
      };
      placements.set(key(workspaceId, panelId), placement);
      publish(workspaceId);
      return placement;
    },

    undock(workspaceId, panelId) {
      const existing = placements.get(key(workspaceId, panelId));
      if (!existing) {
        throw new Error(`No dock placement for panel: ${panelId}`);
      }
      const placement: DockPlacement = {
        ...existing,
        side: "center",
        floating: true,
      };
      placements.set(key(workspaceId, panelId), placement);
      publish(workspaceId);
      return placement;
    },

    getPlacement(workspaceId, panelId) {
      return placements.get(key(workspaceId, panelId));
    },

    list(workspaceId, side) {
      let items = [...placements.values()].filter(
        (p) => p.workspaceId === workspaceId,
      );
      if (side) {
        items = items.filter((p) => p.side === side);
      }
      items.sort((a, b) => a.order - b.order);
      return Object.freeze(items);
    },

    move(workspaceId, panelId, side, order = 0) {
      const existing = placements.get(key(workspaceId, panelId));
      if (!existing) {
        return this.dock(workspaceId, panelId, side, order);
      }
      const placement: DockPlacement = {
        ...existing,
        side,
        order,
        floating: false,
      };
      placements.set(key(workspaceId, panelId), placement);
      publish(workspaceId);
      return placement;
    },
  };
}
