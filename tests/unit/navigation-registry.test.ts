import { describe, expect, it } from "vitest";
import {
  createNavigationRegistry,
  seedDefaultNavigationRegions,
} from "../../src/kernel/navigation-registry/navigation-registry.js";

describe("NavigationRegistry", () => {
  it("registers regions and nodes", () => {
    const registry = createNavigationRegistry();
    seedDefaultNavigationRegions(registry);
    registry.registerNode({
      id: "home.active-projects",
      regionId: "home-of-work",
      label: "Active projects",
      relatedModuleIds: ["M0"],
    });
    expect(registry.listRegions().length).toBe(9);
    expect(registry.listNodes("home-of-work")).toHaveLength(1);
  });

  it("requires region before node", () => {
    const registry = createNavigationRegistry();
    expect(() =>
      registry.registerNode({
        id: "x",
        regionId: "truth",
        label: "X",
      }),
    ).toThrow(/unknown region/);
  });
});
