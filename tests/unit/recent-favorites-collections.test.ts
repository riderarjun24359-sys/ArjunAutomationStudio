import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createAssetRegistry } from "../../src/project-asset-foundation/asset-registry/asset-registry.js";
import { createCollections } from "../../src/project-asset-foundation/collections/collections.js";
import { createFavorites } from "../../src/project-asset-foundation/favorites/favorites.js";
import { createFolderManager } from "../../src/project-asset-foundation/folder-manager/folder-manager.js";
import { createProjectRegistry } from "../../src/project-asset-foundation/project-registry/project-registry.js";
import { createRecentFiles } from "../../src/project-asset-foundation/recent-files/recent-files.js";

function setup() {
  const events = createEventBus();
  const projects = createProjectRegistry({ events });
  projects.create({ id: "p1", name: "P" });
  const folders = createFolderManager({ projects, events });
  const assets = createAssetRegistry({ projects, folders, events });
  assets.register({ id: "a1", projectId: "p1", name: "A1" });
  assets.register({ id: "a2", projectId: "p1", name: "A2" });
  return { events, assets };
}

describe("RecentFiles", () => {
  it("tracks actor-scoped MRU order", () => {
    const { events, assets } = setup();
    const recent = createRecentFiles({ assets, events, maxPerActor: 10 });
    recent.touch("actor-1", "a1");
    recent.touch("actor-1", "a2");
    recent.touch("actor-1", "a1");
    expect(recent.list("actor-1").map((e) => e.assetId)).toEqual(["a1", "a2"]);
  });
});

describe("Favorites", () => {
  it("adds and removes favorites per actor", () => {
    const { events, assets } = setup();
    const favorites = createFavorites({ assets, events });
    favorites.add("actor-1", "a1");
    expect(favorites.has("actor-1", "a1")).toBe(true);
    expect(favorites.list("actor-1")).toHaveLength(1);
    expect(favorites.remove("actor-1", "a1")).toBe(true);
    expect(favorites.has("actor-1", "a1")).toBe(false);
  });
});

describe("Collections", () => {
  it("groups assets under a scope", () => {
    const { events, assets } = setup();
    const collections = createCollections({ assets, events });
    const col = collections.create({
      id: "c1",
      name: "Cuts",
      scopeId: "ws-1",
    });
    expect(col.assetIds).toEqual([]);
    collections.addAsset("c1", "a1");
    collections.addAsset("c1", "a2");
    expect(collections.get("c1")?.assetIds).toEqual(["a1", "a2"]);
    collections.removeAsset("c1", "a1");
    expect(collections.get("c1")?.assetIds).toEqual(["a2"]);
    expect(collections.listByScope("ws-1")).toHaveLength(1);
  });
});
