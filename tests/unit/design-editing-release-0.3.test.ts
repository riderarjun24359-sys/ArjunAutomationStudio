import { describe, expect, it } from "vitest";
import { createDesignA11y } from "../../src/design-editing/accessibility/a11y.js";
import { createColorPicker } from "../../src/design-editing/color-picker/color-picker.js";
import {
  booleanAabb,
  polygonArea,
  rectPolygon,
} from "../../src/design-editing/geometry/polygon-boolean.js";
import { createDesignKeyboard } from "../../src/design-editing/keyboard/keyboard.js";
import {
  DESIGN_EDITING_COMMAND_IDS,
  DESIGN_EDITING_RELEASE_FLAG,
  DESIGN_EDITING_VERSION,
} from "../../src/design-editing/types.js";
import { createUndoRedoStack } from "../../src/design-editing/undo-redo/undo-redo.js";
import { createStudioKernel } from "../../src/kernel/studio-kernel.js";

describe("Release 0.3 design unit modules", () => {
  it("exports version 0.3.0 and release flag", () => {
    expect(DESIGN_EDITING_VERSION).toBe("0.3.0");
    expect(DESIGN_EDITING_RELEASE_FLAG).toBe("design-editing.release.0.3");
  });

  it("documents shortcuts without default conflicts", () => {
    const kb = createDesignKeyboard();
    expect(kb.detectConflicts()).toEqual([]);
    expect(kb.defaultsDocumentation().length).toBeGreaterThan(5);
    const bad = kb.validateCustom({
      id: "x",
      chord: "",
      commandId: "not-a-command",
    });
    expect(bad.ok).toBe(false);
    const good = kb.validateCustom({
      id: "custom-1",
      chord: "Ctrl+Shift+9",
      commandId: DESIGN_EDITING_COMMAND_IDS.group,
    });
    expect(good.ok).toBe(true);
  });

  it("performs deterministic AABB boolean ops", () => {
    const a = rectPolygon(0, 0, 100, 100);
    const b = rectPolygon(50, 50, 100, 100);
    const union = booleanAabb(a, b, "union");
    expect(union.length).toBe(1);
    expect(polygonArea(union[0]!)).toBe(150 * 150);

    const inter = booleanAabb(a, b, "intersect");
    expect(inter.length).toBe(1);
    expect(polygonArea(inter[0]!)).toBe(50 * 50);

    const sub = booleanAabb(a, b, "subtract");
    expect(sub.length).toBeGreaterThan(0);
    const exclude = booleanAabb(a, b, "exclude");
    expect(exclude.length).toBeGreaterThan(0);
  });

  it("parses colors and supports undo stack events", () => {
    const kernel = createStudioKernel();
    kernel.boot();
    const picker = createColorPicker({
      events: kernel.events,
      sessionId: () => "s1",
    });
    const c = picker.fromHex("#336699");
    expect(c.r).toBeCloseTo(0x33 / 255, 5);
    expect(picker.toHex(c)).toBe("#336699");
    picker.setForeground(c);
    picker.swap();
    expect(picker.getState().background).toEqual(c);

    const undo = createUndoRedoStack({
      events: kernel.events,
      sessionId: () => "s1",
    });
    let v = 0;
    undo.push({
      id: "c1",
      label: "inc",
      execute: () => {
        v += 1;
      },
      undo: () => {
        v -= 1;
      },
    });
    expect(v).toBe(1);
    undo.undo();
    expect(v).toBe(0);
    undo.redo();
    expect(v).toBe(1);

    const a11y = createDesignA11y();
    expect(a11y.coveredOps()).toContain("group");
  });
});
