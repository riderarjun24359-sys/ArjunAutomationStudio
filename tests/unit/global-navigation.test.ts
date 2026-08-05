import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import {
  createNavigationRegistry,
  seedDefaultNavigationRegions,
} from "../../src/kernel/navigation-registry/navigation-registry.js";
import { createGlobalNavigation } from "../../src/workspace/global-navigation/global-navigation.js";

describe("GlobalNavigation", () => {
  it("activates nodes and records a trail", () => {
    const navigation = createNavigationRegistry();
    seedDefaultNavigationRegions(navigation);
    const events = createEventBus();
    const activated = vi.fn();
    events.subscribe("navigation.activated", activated);
    const nav = createGlobalNavigation({ navigation, events });

    nav.registerNode({
      id: "home.root",
      regionId: "home-of-work",
      label: "Home",
    });
    nav.activate("home.root");

    expect(nav.getActiveNodeId()).toBe("home.root");
    expect(nav.getTrail()).toHaveLength(1);
    expect(activated).toHaveBeenCalledWith({
      nodeId: "home.root",
      regionId: "home-of-work",
    });
    expect(nav.listRegions().length).toBe(9);
  });
});
