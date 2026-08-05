import { describe, expect, it } from "vitest";
import { createDesignWorkspace } from "../../src/design-editing/design-editing-workspace.js";

/**
 * End-to-end Release 0.3 design session:
 * open → draw → edit → assets → template → autosave → export → verify
 */
describe("Design editing Release 0.3 e2e workflow", () => {
  it("completes a professional design workspace session", () => {
    const de = createDesignWorkspace({
      autosaveIntervalMs: 100,
      backupIntervalMs: 200,
    });
    de.boot();
    de.foundation.projects.create({ id: "p1", name: "E2E Design" });

    de.openSession({
      sessionId: "s-e2e-design",
      workspaceId: "de-e2e",
      projectId: "p1",
      documentId: "doc-e2e",
    });

    de.canvas.fitToRect(
      { x: 0, y: 0, width: 1920, height: 1080 },
      { width: 1280, height: 720 },
    );

    const a = de.shapes.create({
      id: "a",
      kind: "rect",
      x: 100,
      y: 100,
      width: 200,
      height: 160,
    });
    const b = de.shapes.create({
      id: "b",
      kind: "ellipse",
      x: 280,
      y: 120,
      width: 180,
      height: 180,
    });
    const c = de.shapes.create({
      id: "c",
      kind: "polygon",
      x: 500,
      y: 100,
      width: 160,
      height: 160,
      sides: 6,
    });

    de.pen.begin("pen1", { x: 50, y: 50 });
    de.pen.addPoint("pen1", { x: 80, y: 90, handleOut: { x: 10, y: 0 } });
    de.pen.close("pen1");

    de.text.create({
      id: "title",
      x: 120,
      y: 40,
      text: "Release 0.3",
      fontSize: 36,
    });

    de.colorPicker.setForeground(de.colorPicker.fromHex("#1a6cff"));
    de.document.updateNode(a.id, {
      fill: { type: "solid", color: de.colorPicker.getState().foreground },
    });

    de.alignment.align([a.id, b.id, c.id], "top");
    de.distribution.distributeHorizontal([a.id, b.id, c.id]);

    const snapped = de.snapping.snapRect({
      x: 103,
      y: 107,
      width: 50,
      height: 50,
      excludeIds: [a.id],
    });
    expect(typeof snapped.x).toBe("number");

    de.smartGuides.setEnabled(true);
    const guides = de.smartGuides.propose({
      x: a.x,
      y: a.y,
      width: a.width,
      height: a.height,
      excludeIds: [a.id],
    });
    expect(Array.isArray(guides)).toBe(true);

    de.group.group({ groupId: "g-main", nodeIds: [a.id, b.id] });
    de.components.instantiate({
      instanceId: "btn1",
      componentId: "comp-button",
      x: 40,
      y: 400,
    });
    de.assets.register({
      id: "asset-hero",
      name: "Hero",
      kind: "image",
      projectId: "p1",
      tags: ["hero"],
    });

    de.templates.apply("tpl-social-square");
    de.autosave.saveNow("e2e");
    de.recovery.checkpoint("crash", "e2e");

    const svgJob = de.exportPresets.enqueueExport({
      presetId: "svg-vector",
      projectId: "p1",
      documentId: "doc-e2e",
    });
    expect(svgJob.artifact.body).toContain("<svg");

    de.exportPresets.enqueueBatch({
      presetIds: ["png-2x", "pdf-print"],
      projectId: "p1",
      documentId: "doc-e2e",
    });

    expect(de.undoRedo.historySize()).toBeGreaterThan(0);
    de.undoRedo.undo();
    de.undoRedo.redo();

    const verify = de.verify();
    expect(verify.ok).toBe(true);
    expect(de.a11y.listAnnouncements().length).toBeGreaterThan(0);

    de.closeSession();
  });
});
