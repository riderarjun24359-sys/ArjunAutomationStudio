import { describe, expect, it } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createAssetMetadataEngine } from "../../src/project-asset-foundation/asset-metadata-engine/asset-metadata-engine.js";
import { createAssetRegistry } from "../../src/project-asset-foundation/asset-registry/asset-registry.js";
import { createAssetSearchIndex } from "../../src/project-asset-foundation/asset-search-index/asset-search-index.js";
import { createAssetTagging } from "../../src/project-asset-foundation/asset-tagging/asset-tagging.js";
import { createFolderManager } from "../../src/project-asset-foundation/folder-manager/folder-manager.js";
import { createProjectRegistry } from "../../src/project-asset-foundation/project-registry/project-registry.js";

function setup() {
  const events = createEventBus();
  const projects = createProjectRegistry({ events });
  projects.create({ id: "p1", name: "P" });
  const folders = createFolderManager({ projects, events });
  const assets = createAssetRegistry({ projects, folders, events });
  assets.register({ id: "a1", projectId: "p1", name: "Hero Banner" });
  assets.register({ id: "a2", projectId: "p1", name: "Logo Pack" });
  const metadata = createAssetMetadataEngine({ assets, events });
  const tags = createAssetTagging({ assets, events });
  const search = createAssetSearchIndex({ assets, tags, metadata });
  return { assets, metadata, tags, search };
}

describe("AssetMetadataEngine", () => {
  it("sets and queries metadata", () => {
    const { metadata } = setup();
    metadata.set("a1", "channel", "youtube");
    metadata.set("a1", "durationSec", 120);
    expect(metadata.get("a1", "channel")).toBe("youtube");
    expect(metadata.query({ key: "channel", value: "youtube" })).toEqual([
      { assetId: "a1", value: "youtube" },
    ]);
    expect(metadata.remove("a1", "durationSec")).toBe(true);
  });
});

describe("AssetTagging", () => {
  it("adds, lists, and filters tags", () => {
    const { tags } = setup();
    tags.add("a1", "Hero");
    tags.add("a1", "campaign");
    tags.add("a2", "campaign");
    expect(tags.list("a1")).toEqual(["campaign", "hero"]);
    expect(tags.filterByTag("campaign")).toEqual(
      expect.arrayContaining(["a1", "a2"]),
    );
    expect(tags.filterByAllTags(["hero", "campaign"])).toEqual(["a1"]);
    expect(tags.remove("a1", "hero")).toBe(true);
  });
});

describe("AssetSearchIndex", () => {
  it("indexes name, tags, and metadata", () => {
    const { metadata, tags, search } = setup();
    tags.add("a1", "hero");
    metadata.set("a1", "channel", "youtube");
    search.rebuild();

    const byName = search.search({ text: "banner" });
    expect(byName.some((h) => h.assetId === "a1")).toBe(true);

    const byTag = search.search({ tags: ["hero"] });
    expect(byTag.map((h) => h.assetId)).toEqual(["a1"]);

    const byMeta = search.search({ metadata: { channel: "youtube" } });
    expect(byMeta.map((h) => h.assetId)).toEqual(["a1"]);
  });
});
