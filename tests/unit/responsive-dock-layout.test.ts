import { beforeEach, describe, expect, it } from "vitest";
import { createStudioKernel } from "../../src/kernel/studio-kernel.js";
import { createDockingSystem } from "../../src/workspace/docking-system/docking-system.js";
import { createPanelManager } from "../../src/workspace/panel-manager/panel-manager.js";
import { createPreferencesSystem } from "../../src/workspace/preferences-system/preferences-system.js";
import {
  createResponsiveDockLayout,
  DOCK_BREAKPOINTS,
  type ResponsiveDockLayout,
} from "../../src/workspace/responsive-dock-layout/responsive-dock-layout.js";

const WORKSPACE = "ws-forge";

function setup(): {
  layout: ResponsiveDockLayout;
  kernel: ReturnType<typeof createStudioKernel>;
  panels: ReturnType<typeof createPanelManager>;
} {
  const kernel = createStudioKernel();
  kernel.boot();
  const panels = createPanelManager({ events: kernel.events });
  const docking = createDockingSystem({ events: kernel.events });
  const preferences = createPreferencesSystem({
    config: kernel.config,
    events: kernel.events,
  });
  const layout = createResponsiveDockLayout({
    docking,
    panels,
    preferences,
    events: kernel.events,
  });

  layout.defineRegion({
    id: "primary-sidebar",
    side: "left",
    title: "Navigator",
    defaultSize: 248,
    minSize: 200,
    maxSize: 420,
    docksFrom: "standard",
    collapsedMode: "overlay",
    essential: true,
  });
  layout.defineRegion({
    id: "inspector",
    side: "right",
    title: "Inspector",
    defaultSize: 320,
    minSize: 240,
    maxSize: 520,
    docksFrom: "wide",
    collapsedMode: "tabbed",
  });
  layout.defineRegion({
    id: "utility",
    side: "bottom",
    title: "Utility",
    defaultSize: 220,
    minSize: 140,
    maxSize: 480,
    docksFrom: "standard",
    collapsedMode: "hidden",
  });

  return { layout, kernel, panels };
}

describe("ResponsiveDockLayout", () => {
  let ctx: ReturnType<typeof setup>;

  beforeEach(() => {
    ctx = setup();
  });

  it("maps viewport widths onto the ADL-08 breakpoint ladder", () => {
    const { layout } = ctx;
    expect(layout.breakpointFor(600)).toBe("companion");
    expect(layout.breakpointFor(767)).toBe("companion");
    expect(layout.breakpointFor(768)).toBe("compact-shell");
    expect(layout.breakpointFor(1099)).toBe("compact-shell");
    expect(layout.breakpointFor(1100)).toBe("standard");
    expect(layout.breakpointFor(1440)).toBe("wide");
    expect(layout.breakpointFor(2560)).toBe("ultra");
    expect(DOCK_BREAKPOINTS).toHaveLength(5);
  });

  it("rejects duplicate region ids and inverted size bounds", () => {
    const { layout } = ctx;
    expect(() =>
      layout.defineRegion({
        id: "inspector",
        side: "right",
        title: "Duplicate",
        defaultSize: 300,
        minSize: 100,
        maxSize: 400,
        docksFrom: "standard",
        collapsedMode: "tabbed",
      }),
    ).toThrow(/already defined/);

    expect(() =>
      layout.defineRegion({
        id: "broken",
        side: "top",
        title: "Broken",
        defaultSize: 100,
        minSize: 400,
        maxSize: 100,
        docksFrom: "standard",
        collapsedMode: "hidden",
      }),
    ).toThrow(/minSize greater than maxSize/);
  });

  it("collapses regions below their docking breakpoint", () => {
    const { layout } = ctx;

    const ultra = layout.resolve(WORKSPACE, 1920);
    expect(ultra.breakpoint).toBe("ultra");
    expect(ultra.regions.every((r) => r.mode === "docked")).toBe(true);
    expect(ultra.usesOverlayDrawer).toBe(false);

    const standard = layout.resolve(WORKSPACE, 1200);
    const inspector = standard.regions.find((r) => r.regionId === "inspector");
    expect(inspector?.mode).toBe("tabbed");
    expect(inspector?.size).toBe(0);

    const compact = layout.resolve(WORKSPACE, 900);
    expect(compact.usesOverlayDrawer).toBe(true);
    expect(
      compact.regions.find((r) => r.regionId === "primary-sidebar")?.mode,
    ).toBe("overlay");
    expect(compact.regions.find((r) => r.regionId === "utility")?.mode).toBe(
      "hidden",
    );
  });

  it("keeps essential regions reachable instead of hiding them", () => {
    const { layout } = ctx;
    layout.defineRegion({
      id: "transport",
      side: "top",
      title: "Transport",
      defaultSize: 48,
      minSize: 40,
      maxSize: 64,
      docksFrom: "standard",
      collapsedMode: "hidden",
      essential: true,
    });

    const companion = layout.resolve(WORKSPACE, 600);
    expect(companion.regions.find((r) => r.regionId === "transport")?.mode).toBe(
      "overlay",
    );
  });

  it("persists clamped sizes and collapse state through preferences", () => {
    const { layout } = ctx;

    expect(layout.getSize(WORKSPACE, "primary-sidebar")).toBe(248);
    expect(layout.setSize(WORKSPACE, "primary-sidebar", 9999)).toBe(420);
    expect(layout.setSize(WORKSPACE, "primary-sidebar", 10)).toBe(200);
    expect(layout.setSize(WORKSPACE, "primary-sidebar", 300)).toBe(300);
    expect(layout.getSize(WORKSPACE, "primary-sidebar")).toBe(300);

    expect(layout.isCollapsed(WORKSPACE, "primary-sidebar")).toBe(false);
    expect(layout.toggleCollapsed(WORKSPACE, "primary-sidebar")).toBe(true);
    expect(
      layout.resolve(WORKSPACE, 1920).regions.find(
        (r) => r.regionId === "primary-sidebar",
      )?.mode,
    ).toBe("overlay");

    layout.reset(WORKSPACE);
    expect(layout.getSize(WORKSPACE, "primary-sidebar")).toBe(248);
    expect(layout.isCollapsed(WORKSPACE, "primary-sidebar")).toBe(false);
  });

  it("scopes persisted sizing per workspace", () => {
    const { layout } = ctx;
    layout.setSize(WORKSPACE, "inspector", 400);
    expect(layout.getSize("ws-other", "inspector")).toBe(320);
    expect(layout.getSize(WORKSPACE, "inspector")).toBe(400);
  });

  it("delegates panel assignment to the docking system", () => {
    const { layout, panels } = ctx;
    panels.register({
      id: "panel-assets",
      title: "Assets",
      workspaceId: WORKSPACE,
    });
    panels.register({
      id: "panel-props",
      title: "Properties",
      workspaceId: WORKSPACE,
    });

    layout.assign(WORKSPACE, "primary-sidebar", "panel-assets", 0);
    layout.assign(WORKSPACE, "inspector", "panel-props", 0);
    panels.open(WORKSPACE, "panel-assets");

    const snapshot = layout.resolve(WORKSPACE, 1920);
    const sidebar = snapshot.regions.find(
      (r) => r.regionId === "primary-sidebar",
    );
    expect(sidebar?.panelIds).toEqual(["panel-assets"]);
    expect(sidebar?.openPanelIds).toEqual(["panel-assets"]);
    expect(
      snapshot.regions.find((r) => r.regionId === "inspector")?.openPanelIds,
    ).toEqual([]);
  });

  it("refuses to assign unknown panels and unknown regions", () => {
    const { layout } = ctx;
    expect(() =>
      layout.assign(WORKSPACE, "primary-sidebar", "panel-missing"),
    ).toThrow(/unregistered panel/);
    expect(() => layout.getSize(WORKSPACE, "nope")).toThrow(
      /Unknown dock region/,
    );
  });

  it("publishes layout change events for dock mutations", () => {
    const { layout, kernel, panels } = ctx;
    const dockEvents: string[] = [];
    kernel.events.subscribe("dock-layout.changed", (p) => {
      dockEvents.push(p.reason);
    });

    panels.register({ id: "p1", title: "P1", workspaceId: WORKSPACE });
    layout.assign(WORKSPACE, "utility", "p1");
    layout.setSize(WORKSPACE, "utility", 300);
    layout.setCollapsed(WORKSPACE, "utility", true);

    expect(dockEvents).toEqual(["assign", "resize", "collapse"]);
  });
});
