import { afterEach, describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);
const { ChurchServiceStore } = require("../../apps/church-streaming/electron/service-store.cjs") as {
  ChurchServiceStore: new (databasePath: string) => {
    listSchedules: () => Array<Record<string, unknown>>;
    saveSchedule: (schedule: unknown) => unknown;
    deleteSchedule: (id: string) => boolean;
    listExecutions: () => Array<Record<string, unknown>>;
    appendExecution: (execution: unknown) => unknown;
    close: () => void;
  };
};

const directories: string[] = [];
function createStore() {
  const directory = mkdtempSync(path.join(tmpdir(), "church-streaming-db-"));
  directories.push(directory);
  return new ChurchServiceStore(path.join(directory, "service.sqlite"));
}
afterEach(() => {
  for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true });
});

const schedule = {
  id: "service-setup-1",
  title: "Switch to worship scene",
  runAt: "2026-12-01T09:00:00.000Z",
  action: { type: "switch-scene", sceneName: "Worship" },
  enabled: true,
  requiresApproval: false,
};

describe("Church local SQLite service store", () => {
  it("creates schema and persists schedules across database reopen", () => {
    const first = createStore();
    first.saveSchedule(schedule);
    const directory = directories[0]!;
    first.close();
    const second = new ChurchServiceStore(path.join(directory, "service.sqlite"));
    expect(second.listSchedules()).toEqual([schedule]);
    second.close();
  });

  it("upserts a schedule and deletes it by validated ID", () => {
    const store = createStore();
    store.saveSchedule(schedule);
    store.saveSchedule({ ...schedule, title: "Updated worship scene" });
    expect(store.listSchedules()).toHaveLength(1);
    expect(store.listSchedules()[0]?.title).toBe("Updated worship scene");
    expect(store.deleteSchedule(schedule.id)).toBe(true);
    expect(store.deleteSchedule(schedule.id)).toBe(false);
    store.close();
  });

  it("rejects unsafe or malformed schedules, including unapproved live starts", () => {
    const store = createStore();
    expect(() => store.saveSchedule({ ...schedule, action: { type: "execute-shell" } })).toThrow(/unsupported/i);
    expect(() => store.saveSchedule({ ...schedule, id: "../escape" })).toThrow(/ID/i);
    expect(() => store.saveSchedule({ ...schedule, action: { type: "start-stream" }, requiresApproval: false })).toThrow(/approval/i);
    store.close();
  });

  it("persists bounded execution history and rejects invalid records", () => {
    const store = createStore();
    store.appendExecution({ id: "exec-1", status: "completed", message: "Scene changed", executedAt: new Date().toISOString() });
    expect(store.listExecutions()).toHaveLength(1);
    expect(store.listExecutions()[0]).toMatchObject({ status: "completed", message: "Scene changed" });
    expect(() => store.appendExecution({ id: "exec-2", status: "running", message: "bad" })).toThrow(/invalid/i);
    store.close();
  });
});
