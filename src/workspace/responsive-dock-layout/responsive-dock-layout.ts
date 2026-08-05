import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { DockingSystem } from "../docking-system/docking-system.js";
import type { PanelManager } from "../panel-manager/panel-manager.js";
import type { PreferencesSystem } from "../preferences-system/preferences-system.js";
import type { DockSide } from "../types.js";

/**
 * Responsive Dock Layout — breakpoint-aware presentation model layered on the
 * existing Docking System and Panel Manager. It owns no placement state of its
 * own: docking remains the single source of truth for which panel sits where,
 * and the Preferences System persists user sizing/collapse choices.
 */

/** ADL-08 breakpoint tokens. */
export type DockBreakpoint =
  | "companion"
  | "compact-shell"
  | "standard"
  | "wide"
  | "ultra";

/** How a region is presented at the resolved breakpoint. */
export type DockRegionMode = "docked" | "overlay" | "tabbed" | "hidden";

export interface DockBreakpointRange {
  readonly id: DockBreakpoint;
  readonly minWidth: number;
  readonly maxWidth: number;
}

/** ADL-08 collapse order: desktop-first, companion is review-only. */
export const DOCK_BREAKPOINTS: readonly DockBreakpointRange[] = Object.freeze([
  { id: "companion", minWidth: 0, maxWidth: 767 },
  { id: "compact-shell", minWidth: 768, maxWidth: 1099 },
  { id: "standard", minWidth: 1100, maxWidth: 1439 },
  { id: "wide", minWidth: 1440, maxWidth: 1919 },
  { id: "ultra", minWidth: 1920, maxWidth: Number.POSITIVE_INFINITY },
]);

export interface DockRegionDefinition {
  readonly id: string;
  readonly side: DockSide;
  readonly title: string;
  /** Preferred size in px along the region's docking axis. */
  readonly defaultSize: number;
  readonly minSize: number;
  readonly maxSize: number;
  /** Narrowest breakpoint at which the region still renders docked. */
  readonly docksFrom: DockBreakpoint;
  /** Presentation used below `docksFrom`. */
  readonly collapsedMode: DockRegionMode;
  /** Regions that must never be hidden (ADL-08 keyboard reachability). */
  readonly essential?: boolean;
}

export interface DockRegionState {
  readonly regionId: string;
  readonly side: DockSide;
  readonly title: string;
  readonly mode: DockRegionMode;
  readonly size: number;
  readonly collapsed: boolean;
  readonly essential: boolean;
  /** Panel ids docked to this region's side, in dock order. */
  readonly panelIds: readonly string[];
  /** Panel ids that are docked here AND currently open. */
  readonly openPanelIds: readonly string[];
}

export interface DockLayoutSnapshot {
  readonly workspaceId: string;
  readonly viewportWidth: number;
  readonly breakpoint: DockBreakpoint;
  readonly regions: readonly DockRegionState[];
  /** True when the primary sidebar must render as an overlay drawer. */
  readonly usesOverlayDrawer: boolean;
}

export interface ResponsiveDockLayout {
  defineRegion(definition: DockRegionDefinition): DockRegionDefinition;
  getRegion(regionId: string): DockRegionDefinition | undefined;
  listRegions(): readonly DockRegionDefinition[];
  breakpointFor(viewportWidth: number): DockBreakpoint;
  /** Dock a registered panel into a region (delegates to the Docking System). */
  assign(workspaceId: string, regionId: string, panelId: string, order?: number): void;
  setSize(workspaceId: string, regionId: string, size: number): number;
  getSize(workspaceId: string, regionId: string): number;
  setCollapsed(workspaceId: string, regionId: string, collapsed: boolean): boolean;
  toggleCollapsed(workspaceId: string, regionId: string): boolean;
  isCollapsed(workspaceId: string, regionId: string): boolean;
  resolve(workspaceId: string, viewportWidth: number): DockLayoutSnapshot;
  reset(workspaceId: string): void;
}

const BREAKPOINT_ORDER: readonly DockBreakpoint[] = Object.freeze([
  "companion",
  "compact-shell",
  "standard",
  "wide",
  "ultra",
]);

function rank(breakpoint: DockBreakpoint): number {
  return BREAKPOINT_ORDER.indexOf(breakpoint);
}

function sizeKey(workspaceId: string, regionId: string): string {
  return `shell.dock.${workspaceId}.${regionId}.size`;
}

function collapsedKey(workspaceId: string, regionId: string): string {
  return `shell.dock.${workspaceId}.${regionId}.collapsed`;
}

export function createResponsiveDockLayout(deps: {
  docking: DockingSystem;
  panels: PanelManager;
  preferences: PreferencesSystem;
  events: EventBus;
}): ResponsiveDockLayout {
  const { docking, panels, preferences, events } = deps;
  const regions = new Map<string, DockRegionDefinition>();

  function requireRegion(regionId: string): DockRegionDefinition {
    const region = regions.get(regionId);
    if (!region) {
      throw new Error(`Unknown dock region: ${regionId}`);
    }
    return region;
  }

  function ensureSizePreference(
    workspaceId: string,
    region: DockRegionDefinition,
  ): string {
    const key = sizeKey(workspaceId, region.id);
    if (!preferences.has(key)) {
      preferences.define({
        key,
        description: `Docked size of ${region.title} in ${workspaceId}`,
        defaultValue: region.defaultSize,
        category: "shell.dock",
      });
    }
    return key;
  }

  function ensureCollapsedPreference(
    workspaceId: string,
    region: DockRegionDefinition,
  ): string {
    const key = collapsedKey(workspaceId, region.id);
    if (!preferences.has(key)) {
      preferences.define({
        key,
        description: `Collapsed state of ${region.title} in ${workspaceId}`,
        defaultValue: false,
        category: "shell.dock",
      });
    }
    return key;
  }

  function clampSize(region: DockRegionDefinition, size: number): number {
    return Math.round(Math.min(region.maxSize, Math.max(region.minSize, size)));
  }

  function publish(workspaceId: string, reason: string): void {
    events.publish("dock-layout.changed", { workspaceId, reason });
    events.publish("layout.changed", { workspaceId, reason });
  }

  function modeFor(
    region: DockRegionDefinition,
    breakpoint: DockBreakpoint,
    collapsed: boolean,
  ): DockRegionMode {
    if (rank(breakpoint) >= rank(region.docksFrom)) {
      return collapsed ? region.collapsedMode : "docked";
    }
    if (region.essential === true && region.collapsedMode === "hidden") {
      return "overlay";
    }
    return region.collapsedMode;
  }

  return {
    defineRegion(definition) {
      if (regions.has(definition.id)) {
        throw new Error(`Dock region already defined: ${definition.id}`);
      }
      if (definition.minSize > definition.maxSize) {
        throw new Error(
          `Dock region ${definition.id} has minSize greater than maxSize`,
        );
      }
      const frozen = Object.freeze({ ...definition });
      regions.set(definition.id, frozen);
      return frozen;
    },

    getRegion(regionId) {
      return regions.get(regionId);
    },

    listRegions() {
      return Object.freeze([...regions.values()]);
    },

    breakpointFor(viewportWidth) {
      const width = Number.isFinite(viewportWidth)
        ? Math.max(0, viewportWidth)
        : 0;
      for (const range of DOCK_BREAKPOINTS) {
        if (width >= range.minWidth && width <= range.maxWidth) {
          return range.id;
        }
      }
      return "ultra";
    },

    assign(workspaceId, regionId, panelId, order = 0) {
      const region = requireRegion(regionId);
      if (!panels.get(workspaceId, panelId)) {
        throw new Error(
          `Cannot assign unregistered panel ${panelId} to region ${regionId}`,
        );
      }
      docking.move(workspaceId, panelId, region.side, order);
      publish(workspaceId, "assign");
    },

    setSize(workspaceId, regionId, size) {
      const region = requireRegion(regionId);
      const key = ensureSizePreference(workspaceId, region);
      const next = clampSize(region, size);
      preferences.set(key, next);
      publish(workspaceId, "resize");
      return next;
    },

    getSize(workspaceId, regionId) {
      const region = requireRegion(regionId);
      const key = ensureSizePreference(workspaceId, region);
      return clampSize(region, preferences.get<number>(key));
    },

    setCollapsed(workspaceId, regionId, collapsed) {
      const region = requireRegion(regionId);
      const key = ensureCollapsedPreference(workspaceId, region);
      preferences.set(key, collapsed);
      publish(workspaceId, collapsed ? "collapse" : "expand");
      return collapsed;
    },

    toggleCollapsed(workspaceId, regionId) {
      return this.setCollapsed(
        workspaceId,
        regionId,
        !this.isCollapsed(workspaceId, regionId),
      );
    },

    isCollapsed(workspaceId, regionId) {
      const region = requireRegion(regionId);
      const key = ensureCollapsedPreference(workspaceId, region);
      return preferences.get<boolean>(key);
    },

    resolve(workspaceId, viewportWidth) {
      const breakpoint = this.breakpointFor(viewportWidth);
      const openBySide = new Map<DockSide, Set<string>>();
      for (const panel of panels.list(workspaceId, "open")) {
        const placement = docking.getPlacement(workspaceId, panel.id);
        if (!placement) continue;
        let bucket = openBySide.get(placement.side);
        if (!bucket) {
          bucket = new Set<string>();
          openBySide.set(placement.side, bucket);
        }
        bucket.add(panel.id);
      }

      const states: DockRegionState[] = [];
      for (const region of regions.values()) {
        const collapsed = this.isCollapsed(workspaceId, region.id);
        const mode = modeFor(region, breakpoint, collapsed);
        const panelIds = docking
          .list(workspaceId, region.side)
          .map((placement) => placement.panelId);
        const open = openBySide.get(region.side) ?? new Set<string>();
        states.push(
          Object.freeze({
            regionId: region.id,
            side: region.side,
            title: region.title,
            mode,
            size: mode === "docked" ? this.getSize(workspaceId, region.id) : 0,
            collapsed,
            essential: region.essential === true,
            panelIds: Object.freeze(panelIds),
            openPanelIds: Object.freeze(panelIds.filter((id) => open.has(id))),
          }),
        );
      }

      return Object.freeze({
        workspaceId,
        viewportWidth: Math.max(0, viewportWidth),
        breakpoint,
        regions: Object.freeze(states),
        usesOverlayDrawer: states.some((state) => state.mode === "overlay"),
      });
    },

    reset(workspaceId) {
      for (const region of regions.values()) {
        preferences.reset(ensureSizePreference(workspaceId, region));
        preferences.reset(ensureCollapsedPreference(workspaceId, region));
      }
      publish(workspaceId, "reset");
    },
  };
}
