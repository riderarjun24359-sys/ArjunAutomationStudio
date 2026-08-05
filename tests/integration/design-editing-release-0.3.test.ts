import { describe, expect, it } from "vitest";
import { createDesignWorkspace } from "../../src/design-editing/design-editing-workspace.js";
import { DESIGN_EDITING_RELEASE_FLAG } from "../../src/design-editing/types.js";

function bootSession() {
  const de = createDesignWorkspace({
    autosaveIntervalMs: 200,
    backupIntervalMs: 500,
  });
  de.boot();
  de.foundation.projects.create({ id: "p1", name: "Design R03" });
  de.openSession({
    sessionId: "s1",
    workspaceId: "de-r03",
    projectId: "p1",
    documentId: "doc1",
  });
  return de;
}

describe("Design editing Release 0.3 integration", () => {
  it("enables release flag and wires professional services", () => {
    const de = bootSession();
    expect(de.version).toBe("0.3.0");
    expect(de.kernel.featureFlags.isEnabled(DESIGN_EDITING_RELEASE_FLAG)).toBe(
      true,
    );
    expect(de.kernel.health.listComponents()).toContain("design-editing");
    expect(de.pages.list().length).toBeGreaterThanOrEqual(1);
    expect(de.artboards.list().length).toBeGreaterThanOrEqual(1);
    expect(de.exportPresets.list().length).toBeGreaterThanOrEqual(4);
    expect(de.components.list().length).toBeGreaterThanOrEqual(2);
  });

  it("draws shapes, paths, text and edits with align/group/boolean", () => {
    const de = bootSession();
    const r1 = de.shapes.create({
      id: "r1",
      kind: "rect",
      x: 0,
      y: 0,
      width: 100,
      height: 80,
    });
    const r2 = de.shapes.create({
      id: "r2",
      kind: "rect",
      x: 40,
      y: 40,
      width: 100,
      height: 80,
    });
    de.pen.begin("path1", { x: 10, y: 10 });
    de.pen.addPoint("path1", { x: 50, y: 20 });
    de.pen.close("path1");
    de.pencil.begin("pencil1", { x: 0, y: 0 });
    de.pencil.strokeTo("pencil1", { x: 5, y: 8 });
    de.pencil.end("pencil1");
    de.brush.begin("brush1", { x: 0, y: 0 }, { size: 6 });
    de.brush.strokeTo("brush1", { x: 12, y: 4 }, 0.8);
    de.brush.end("brush1");
    de.text.create({ id: "t1", x: 20, y: 20, text: "Hello" });

    de.document.select([r1.id, r2.id]);
    de.alignment.align([r1.id, r2.id], "left");
    expect(de.document.getNode(r2.id)!.x).toBe(0);

    const g = de.group.group({ groupId: "g1", nodeIds: [r1.id, r2.id] });
    expect(g.kind).toBe("group");
    const children = de.group.ungroup(g.id);
    expect(children.length).toBe(2);

    de.booleanOps.apply({
      resultId: "bool1",
      aId: r1.id,
      bId: r2.id,
      op: "union",
    });
    expect(de.document.getNode("bool1")).toBeDefined();
    expect(de.undoRedo.canUndo()).toBe(true);
  });

  it("manages canvas, layers, pages, assets, and libraries", () => {
    const de = bootSession();
    de.canvas.pan(40, 20);
    de.canvas.zoomAt(2, { x: 100, y: 100 });
    expect(de.canvas.getCamera().zoom).toBe(2);

    de.shapes.create({
      id: "r1",
      kind: "ellipse",
      x: 10,
      y: 10,
      width: 50,
      height: 40,
    });
    expect(de.layers.listFlat().length).toBeGreaterThan(0);
    de.layers.setVisible("r1", false);
    expect(de.document.getNode("r1")!.visible).toBe(false);

    de.pages.add({ id: "page-2", name: "Page 2" });
    de.artboards.create({ id: "ab2", pageId: "page-2", width: 800, height: 600 });
    expect(de.artboards.list("page-2").length).toBe(1);

    de.assets.linkProjectAsset({
      id: "img1",
      projectId: "p1",
      name: "Logo",
      kind: "image",
    });
    expect(de.assets.search("logo").length).toBe(1);
    expect(de.brandKits.list().length).toBeGreaterThan(0);
    expect(de.icons.search("star").length).toBe(1);
    expect(de.illustrations.list().length).toBeGreaterThan(0);
    expect(de.gradients.get("grad-ocean")).toBeDefined();
    expect(de.patterns.get("pat-dots")).toBeDefined();
  });

  it("autosaves, recovers, templates, and exports including batch", () => {
    const de = bootSession();
    de.shapes.create({
      id: "r1",
      kind: "rect",
      x: 0,
      y: 0,
      width: 100,
      height: 100,
    });
    expect(de.autosave.isDirty()).toBe(true);
    const saved = de.autosave.saveNow("integration");
    expect(saved.revision).toBeGreaterThan(0);
    expect(de.autosave.latestSafePayload()).toBeTypeOf("string");

    const cp = de.recovery.checkpoint("backup", "test");
    const restored = de.recovery.restore(cp.id);
    expect(restored.snapshot.id).toBe(cp.id);

    const applied = de.templates.apply("tpl-presentation-16x9");
    expect(applied.nodeIds.length).toBe(2);

    const svg = de.exportPresets.serializeSvg();
    expect(svg).toContain("<svg");
    const { job, artifact } = de.exportPresets.enqueueExport({
      presetId: "svg-vector",
      projectId: "p1",
      documentId: "doc1",
      jobId: "exp-svg-1",
    });
    expect(job.status).toBe("queued");
    expect(artifact.format).toBe("svg");
    expect(artifact.beta).toBe(false);

    const batch = de.exportPresets.enqueueBatch({
      presetIds: ["png-2x", "jpg-web", "pdf-print"],
      projectId: "p1",
      documentId: "doc1",
    });
    expect(batch.length).toBe(3);
    expect(batch.every((b) => b.job.status === "queued")).toBe(true);

    const versions = de.versions.listSessionVersions("p1", "doc1");
    expect(versions.length).toBeGreaterThan(0);
    expect(de.verify().ok).toBe(true);
  });
});
