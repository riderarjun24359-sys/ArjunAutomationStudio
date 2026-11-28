import { afterEach, describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);
const { ChurchServiceStore } = require("../../apps/church-streaming/electron/service-store.cjs") as {
  ChurchServiceStore: new (databasePath: string) => {
    listSchedules: () => Array<Record<string, unknown>>;
    listServicePlans: () => Array<Record<string, unknown>>;
    saveServicePlan: (plan: unknown) => Record<string, unknown> | undefined;
    deleteServicePlan: (id: string) => boolean;
    saveSchedule: (schedule: unknown) => unknown;
    deleteSchedule: (id: string) => boolean;
    listExecutions: () => Array<Record<string, unknown>>;
    appendExecution: (execution: unknown) => unknown;
    claimDueSchedules: (nowIso?: string, limit?: number) => Array<Record<string, unknown>>;
    markClaimExecuting: (executionId: string, updatedAt?: string) => boolean;
    completeClaim: (executionId: string, status: string, message: string, updatedAt?: string) => Record<string, unknown>;
    recoverInterruptedClaims: () => number;
    listAutomationClaims: () => Array<Record<string, unknown>>;
    acknowledgeClaim: (executionId: string, acknowledgedAt?: string) => Record<string, unknown>;
    rescheduleClaim: (executionId: string, newScheduleId: string, runAt: string, createdAt?: string) => Record<string, unknown> | undefined;
    getSchedulerControl: () => { paused: boolean; updatedAt: string | null };
    setSchedulerPaused: (paused: boolean, updatedAt?: string) => { paused: boolean; updatedAt: string | null };
    listSchedulerControlAudit: (limit?: number) => Array<{ id: string; paused: boolean; changedAt: string }>;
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

  it("persists scheduler pause state across app restarts and validates changes", () => {
    const first = createStore();
    expect(first.getSchedulerControl().paused).toBe(false);
    expect(first.setSchedulerPaused(true, "2026-11-29T10:00:00.000Z")).toEqual({
      paused: true, updatedAt: "2026-11-29T10:00:00.000Z",
    });
    const directory = directories[0]!;
    first.close();
    const second = new ChurchServiceStore(path.join(directory, "service.sqlite"));
    expect(second.getSchedulerControl()).toEqual({ paused: true, updatedAt: "2026-11-29T10:00:00.000Z" });
    expect(second.listSchedulerControlAudit()).toHaveLength(1);
    expect(second.listSchedulerControlAudit()[0]).toMatchObject({ paused: true, changedAt: "2026-11-29T10:00:00.000Z" });
    expect(second.setSchedulerPaused(false, "2026-11-29T10:05:00.000Z").paused).toBe(false);
    expect(second.listSchedulerControlAudit()).toHaveLength(2);
    expect(() => second.setSchedulerPaused("yes" as unknown as boolean)).toThrow(/boolean/i);
    expect(() => second.listSchedulerControlAudit(101)).toThrow(/limit/i);
    second.close();
  });

  it("persists service run-of-show plans and cue metadata", () => {
    const store = createStore();
    const plan = {
      id: "sunday-service-1", title: "Sunday Worship", category: "sunday-worship",
      description: "Main Sunday gathering",
      items: [
        { id: "welcome", title: "Welcome", kind: "welcome", durationMinutes: 5, owner: "Host", sceneName: "Welcome", notes: "Start walk-in music" },
        { id: "message", title: "Sermon", kind: "sermon", durationMinutes: 30, owner: "Pastor", sceneName: "Speaker", notes: "Open sermon slides" },
      ],
    };
    expect(store.saveServicePlan(plan)).toMatchObject(plan);
    expect(store.listServicePlans()).toHaveLength(1);
    expect(store.listServicePlans()[0]).toMatchObject(plan);
    expect(store.deleteServicePlan(plan.id)).toBe(true);
    expect(store.listServicePlans()).toEqual([]);
    store.close();
  });

  it("rejects invalid service plan fields, duplicate cue IDs and excessive duration", () => {
    const store = createStore();
    const plan = {
      id: "invalid-plan", title: "Invalid plan", category: "custom", description: "",
      items: [{ id: "cue-1", title: "Welcome", kind: "welcome", durationMinutes: 5, owner: "", sceneName: "", notes: "" }],
    };
    expect(() => store.saveServicePlan({ ...plan, category: "unknown" })).toThrow(/category/i);
    expect(() => store.saveServicePlan({ ...plan, items: [{ ...plan.items[0], durationMinutes: 0 }] })).toThrow(/duration/i);
    expect(() => store.saveServicePlan({ ...plan, items: [plan.items[0], plan.items[0]] })).toThrow(/duplicate/i);
    expect(() => store.saveServicePlan({ ...plan, items: [{ ...plan.items[0], durationMinutes: 600 }, { ...plan.items[0], id: "cue-2", durationMinutes: 121 }] })).toThrow(/12 hours/i);
    store.close();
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

  it("atomically claims a due schedule once and records terminal state", () => {
    const store = createStore();
    store.saveSchedule(schedule);
    const now = "2026-12-02T10:00:00.000Z";
    const claims = store.claimDueSchedules(now, 5);
    expect(claims).toHaveLength(1);
    expect(claims[0]).toMatchObject({ id: schedule.id, title: schedule.title, action: schedule.action });
    expect(claims[0]?.executionId).toMatch(/^auto-[a-f0-9]{24}$/);
    expect(store.claimDueSchedules(now, 5)).toEqual([]);
    const executionId = String(claims[0]?.executionId);
    store.markClaimExecuting(executionId, now);
    expect(store.completeClaim(executionId, "succeeded", "OBS scene changed", now)).toMatchObject({
      executionId, scheduleId: schedule.id, status: "succeeded", message: "OBS scene changed",
    });
    expect(store.listSchedules()[0]?.enabled).toBe(false);
    expect(store.claimDueSchedules(now, 5)).toEqual([]);
    store.close();
  });

  it("prevents two independent SQLite connections from claiming the same due schedule", () => {
    const first = createStore();
    const databasePath = path.join(directories[0]!, "service.sqlite");
    const second = new ChurchServiceStore(databasePath);
    first.saveSchedule(schedule);
    const now = "2026-12-02T10:00:00.000Z";
    const firstClaims = first.claimDueSchedules(now, 1);
    const secondClaims = second.claimDueSchedules(now, 1);
    expect(firstClaims).toHaveLength(1);
    expect(secondClaims).toEqual([]);
    first.close();
    second.close();
  });

  it("moves interrupted claims to needs-review on database restart instead of replaying", () => {
    const first = createStore();
    first.saveSchedule(schedule);
    const claim = first.claimDueSchedules("2026-12-02T10:00:00.000Z")[0]!;
    first.markClaimExecuting(String(claim.executionId), "2026-12-02T10:00:01.000Z");
    const directory = directories[0]!;
    first.close();
    const recovered = new ChurchServiceStore(path.join(directory, "service.sqlite"));
    expect(recovered.listAutomationClaims()[0]).toMatchObject({
      executionId: claim.executionId, status: "needs-review",
    });
    expect(recovered.claimDueSchedules("2026-12-03T10:00:00.000Z")).toEqual([]);
    recovered.close();
  });

  it("requires an unacknowledged needs-review claim before operator acknowledgement", () => {
    const store = createStore();
    store.saveSchedule(schedule);
    const claim = store.claimDueSchedules("2026-12-02T10:00:00.000Z")[0]!;
    store.completeClaim(String(claim.executionId), "needs-review", "OBS response timed out");
    const acknowledged = store.acknowledgeClaim(String(claim.executionId), "2026-12-02T10:05:00.000Z");
    expect(acknowledged).toMatchObject({
      executionId: claim.executionId, status: "needs-review", acknowledgedAt: "2026-12-02T10:05:00.000Z",
    });
    expect(() => store.acknowledgeClaim(String(claim.executionId))).toThrow(/already acknowledged/i);
    store.close();
  });

  it("reschedules only after an operator review and preserves the original claim", () => {
    const store = createStore();
    store.saveSchedule(schedule);
    const claim = store.claimDueSchedules("2026-12-02T10:00:00.000Z")[0]!;
    store.completeClaim(String(claim.executionId), "needs-review", "Verify whether OBS received the action");
    const replacement = store.rescheduleClaim(
      String(claim.executionId), "service-setup-retry", "2026-12-02T11:00:00.000Z", "2026-12-02T10:10:00.000Z",
    );
    expect(replacement).toMatchObject({
      id: "service-setup-retry", title: schedule.title,
      runAt: "2026-12-02T11:00:00.000Z", action: schedule.action, enabled: true,
    });
    expect(store.listAutomationClaims()[0]).toMatchObject({
      executionId: claim.executionId, status: "needs-review", acknowledgedAt: "2026-12-02T10:10:00.000Z",
    });
    expect(() => store.rescheduleClaim(
      String(claim.executionId), "another-retry", "2026-12-02T12:00:00.000Z", "2026-12-02T10:10:00.000Z",
    )).toThrow(/unacknowledged/i);
    expect(() => store.rescheduleClaim(
      String(claim.executionId), "past-retry", "2026-12-02T09:00:00.000Z", "2026-12-02T10:10:00.000Z",
    )).toThrow(/future/i);
    store.close();
  });

  it("does not permit rescheduling a claim that is not awaiting review", () => {
    const store = createStore();
    store.saveSchedule(schedule);
    const claim = store.claimDueSchedules("2026-12-02T10:00:00.000Z")[0]!;
    expect(() => store.rescheduleClaim(
      String(claim.executionId), "unsafe-retry", "2026-12-02T11:00:00.000Z", "2026-12-02T10:10:00.000Z",
    )).toThrow(/unacknowledged/i);
    store.close();
  });

  it("rejects invalid claim transitions and completion states", () => {
    const store = createStore();
    store.saveSchedule(schedule);
    const claim = store.claimDueSchedules("2026-12-02T10:00:00.000Z")[0]!;
    const executionId = String(claim.executionId);
    expect(() => store.markClaimExecuting("not-an-id")).toThrow(/execution ID/i);
    expect(() => store.completeClaim(executionId, "running", "bad")).toThrow(/completion/i);
    store.completeClaim(executionId, "skipped", "OBS disconnected");
    expect(() => store.markClaimExecuting(executionId)).toThrow(/no longer executable/i);
    store.close();
  });
});
