import { describe, expect, it } from "vitest";
import {
  DESIGN_EDITING_COMMAND_IDS,
  DESIGN_EDITING_PANEL_IDS,
} from "../../src/design-editing/types.js";
import { createDesignWorkspace } from "../../src/design-editing/design-editing-workspace.js";

describe("Design workspace accessibility verification", () => {
  it("honors a11y prefs, announcements, and focus order for design panels/commands", async () => {
    const de = createDesignWorkspace();
    de.boot();
    de.foundation.projects.create({ id: "p1", name: "A11y Design" });
    de.openSession({
      sessionId: "s-a11y",
      workspaceId: "de-a11y",
      projectId: "p1",
      documentId: "doc-a11y",
    });

    const a11y = de.shell.accessibility;
    expect(a11y.getPreferences().highContrast).toBe(true);
    expect(de.shell.theme.get("de-high-contrast")).toBeDefined();
    expect(de.shell.theme.getActiveId()).toBe("de-high-contrast");

    const order = a11y.getFocusOrder("de-a11y");
    expect(order).toEqual([
      DESIGN_EDITING_PANEL_IDS.pages,
      DESIGN_EDITING_PANEL_IDS.layers,
      DESIGN_EDITING_PANEL_IDS.canvas,
      DESIGN_EDITING_PANEL_IDS.assets,
      DESIGN_EDITING_PANEL_IDS.components,
      DESIGN_EDITING_PANEL_IDS.inspector,
    ]);

    const before = a11y.listAnnouncements().length;
    await de.shell.commands.execute(DESIGN_EDITING_COMMAND_IDS.shapeRect);
    await de.shell.commands.execute(DESIGN_EDITING_COMMAND_IDS.undo);
    const announcements = a11y.listAnnouncements();
    expect(announcements.length).toBeGreaterThan(before);

    expect(de.a11y.coveredOps()).toContain("group");
    expect(de.keyboard.detectConflicts()).toEqual([]);
  });
});
