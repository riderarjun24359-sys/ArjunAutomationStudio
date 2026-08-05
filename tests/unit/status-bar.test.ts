import { beforeEach, describe, expect, it } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createStatusBar, type StatusBar } from "../../src/workspace/status-bar/status-bar.js";

describe("StatusBar", () => {
  let events: ReturnType<typeof createEventBus>;
  let statusBar: StatusBar;

  beforeEach(() => {
    events = createEventBus();
    statusBar = createStatusBar({ events });
  });

  it("derives an accessible name from label and value", () => {
    const item = statusBar.register({
      id: "sync",
      label: "Sync",
      value: "Up to date",
      align: "right",
    });
    expect(item.ariaLabel).toBe("Sync: Up to date");
    expect(item.level).toBe("neutral");
    expect(item.busy).toBe(false);

    const explicit = statusBar.register({
      id: "gate",
      label: "82/100",
      ariaLabel: "Production gate score 82 of 100",
    });
    expect(explicit.ariaLabel).toBe("Production gate score 82 of 100");
  });

  it("rejects duplicate registration but allows upsert", () => {
    statusBar.register({ id: "sync", label: "Sync" });
    expect(() => statusBar.register({ id: "sync", label: "Sync" })).toThrow(
      /already registered/,
    );
    const replaced = statusBar.upsert({ id: "sync", label: "Syncing" });
    expect(replaced.label).toBe("Syncing");
    expect(statusBar.list()).toHaveLength(1);
  });

  it("re-derives the accessible name when a patch changes the value", () => {
    statusBar.register({ id: "sync", label: "Sync", value: "Idle" });
    const updated = statusBar.update("sync", { value: "Uploading", busy: true });
    expect(updated.ariaLabel).toBe("Sync: Uploading");
    expect(updated.busy).toBe(true);
    expect(updated.label).toBe("Sync");
  });

  it("keeps an explicit accessible name across patches", () => {
    statusBar.register({
      id: "gate",
      label: "82",
      ariaLabel: "Gate score 82",
    });
    expect(statusBar.update("gate", { label: "84" }).ariaLabel).toBe(
      "Gate score 82",
    );
  });

  it("throws when patching an unknown item", () => {
    expect(() => statusBar.update("ghost", { label: "x" })).toThrow(
      /Unknown status bar item/,
    );
  });

  it("orders items by descending priority then id within each group", () => {
    statusBar.register({ id: "b", label: "B", align: "left", priority: 10 });
    statusBar.register({ id: "a", label: "A", align: "left", priority: 10 });
    statusBar.register({ id: "c", label: "C", align: "left", priority: 50 });
    statusBar.register({ id: "r", label: "R", align: "right", priority: 1 });

    expect(statusBar.list("left").map((i) => i.id)).toEqual(["c", "a", "b"]);
    expect(statusBar.list("right").map((i) => i.id)).toEqual(["r"]);
  });

  it("reports the highest severity and busy state in a snapshot", () => {
    statusBar.register({ id: "a", label: "A", level: "info", align: "left" });
    statusBar.register({
      id: "b",
      label: "B",
      level: "warning",
      align: "center",
    });
    statusBar.register({
      id: "c",
      label: "C",
      level: "success",
      align: "right",
      busy: true,
    });

    const snapshot = statusBar.snapshot();
    expect(snapshot.highestLevel).toBe("warning");
    expect(snapshot.busy).toBe(true);
    expect(snapshot.left.map((i) => i.id)).toEqual(["a"]);
    expect(snapshot.center.map((i) => i.id)).toEqual(["b"]);
    expect(snapshot.right.map((i) => i.id)).toEqual(["c"]);

    statusBar.update("b", { level: "error" });
    expect(statusBar.snapshot().highestLevel).toBe("error");
  });

  it("removes and clears items, publishing change events", () => {
    const reasons: string[] = [];
    events.subscribe("status-bar.changed", (p) => {
      reasons.push(`${p.itemId}:${p.reason}`);
    });

    statusBar.register({ id: "a", label: "A" });
    statusBar.update("a", { label: "A2" });
    expect(statusBar.remove("a")).toBe(true);
    expect(statusBar.remove("a")).toBe(false);
    statusBar.register({ id: "b", label: "B" });
    statusBar.clear();

    expect(statusBar.list()).toHaveLength(0);
    expect(statusBar.get("b")).toBeUndefined();
    expect(reasons).toEqual([
      "a:register",
      "a:update",
      "a:remove",
      "b:register",
      "*:clear",
    ]);
  });

  it("re-registers cleanly after removal", () => {
    statusBar.register({ id: "a", label: "A" });
    statusBar.remove("a");
    expect(() => statusBar.register({ id: "a", label: "A" })).not.toThrow();
  });
});
