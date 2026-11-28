import { describe, expect, it, vi } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { BackgroundAutomationScheduler } = require("../../apps/church-streaming/electron/background-scheduler.cjs") as {
  BackgroundAutomationScheduler: new (options: Record<string, unknown>) => {
    start: () => void;
    stop: () => void;
    setArmed: (value: boolean) => boolean;
    updateRuntime: (runtime: Record<string, boolean>) => Record<string, boolean>;
    tick: () => Promise<Array<{ executionId: string; status: string }>>;
    setPaused: (paused: boolean) => Record<string, unknown>;
    getStatus: () => Record<string, unknown>;
  };
};

function makeHarness(dispatch: (claim: Record<string, unknown>) => Promise<unknown> | unknown) {
  const calls: Array<{ method: string; args: unknown[] }> = [];
  const claim = {
    executionId: "run-1",
    id: "schedule-1",
    title: "Switch to worship",
    action: { type: "switch-scene", sceneName: "Worship" },
  };
  let persistedPaused = false;
  let persistedUpdatedAt: string | null = null;
  const store = {
    getSchedulerControl: vi.fn(() => ({ paused: persistedPaused, updatedAt: persistedUpdatedAt })),
    setSchedulerPaused: vi.fn((paused: boolean) => {
      persistedPaused = paused;
      persistedUpdatedAt = "2026-11-29T10:00:00.000Z";
      return { paused, updatedAt: persistedUpdatedAt };
    }),
    listSchedules: vi.fn(() => [{ id: "schedule-1", enabled: true, runAt: "2026-11-29T11:00:00.000Z" }]),
    claimDueSchedules: vi.fn(() => { calls.push({ method: "claim", args: [] }); return [claim]; }),
    markClaimExecuting: vi.fn((...args: unknown[]) => calls.push({ method: "executing", args })),
    completeClaim: vi.fn((...args: unknown[]) => calls.push({ method: "complete", args })),
  };
  const scheduler = new BackgroundAutomationScheduler({
    store,
    dispatch,
    now: () => new Date("2026-11-29T10:00:00.000Z"),
    setIntervalFn: () => ({ unref: vi.fn() }),
    clearIntervalFn: vi.fn(),
    setTimeoutFn: (callback: () => void) => {
      const handle = { callback };
      return handle;
    },
    clearTimeoutFn: vi.fn(),
    onError: vi.fn(),
  });
  return { scheduler, store, calls, claim };
}

describe("main-process background automation scheduler", () => {
  it("does not claim work while disarmed or disconnected", async () => {
    const { scheduler, store } = makeHarness(async () => ({ status: "succeeded", message: "ok" }));
    scheduler.start();
    expect(scheduler.setArmed(true)).toBe(false);
    await scheduler.tick();
    expect(store.claimDueSchedules).not.toHaveBeenCalled();
    scheduler.updateRuntime({ connected: true, streamActive: false, recordingActive: false });
    expect(scheduler.setArmed(true)).toBe(true);
    scheduler.updateRuntime({ connected: false, streamActive: false, recordingActive: false });
    await scheduler.tick();
    expect(store.claimDueSchedules).not.toHaveBeenCalled();
    scheduler.stop();
  });

  it("pauses due work durably and resumes only after an explicit re-arm", async () => {
    const { scheduler, store } = makeHarness(async () => ({ status: "succeeded", message: "ok" }));
    scheduler.start();
    scheduler.updateRuntime({ connected: true, streamActive: false, recordingActive: false });
    expect(scheduler.setArmed(true)).toBe(true);
    const paused = scheduler.setPaused(true);
    expect(paused).toMatchObject({ paused: true, armed: true, nextDueAt: "2026-11-29T11:00:00.000Z" });
    await scheduler.tick();
    expect(store.claimDueSchedules).not.toHaveBeenCalled();
    const resumed = scheduler.setPaused(false);
    expect(resumed).toMatchObject({ paused: false, armed: true });
    await scheduler.tick();
    expect(store.claimDueSchedules).toHaveBeenCalledTimes(1);
    scheduler.stop();
  });

  it("restores a persisted pause on startup and rejects invalid pause values", () => {
    const { scheduler, store } = makeHarness(async () => ({ status: "succeeded" }));
    store.getSchedulerControl.mockReturnValue({ paused: true, updatedAt: "2026-11-29T09:00:00.000Z" });
    // A newly created scheduler reads the persisted pause before it can be armed.
    const second = new BackgroundAutomationScheduler({
      store, dispatch: async () => ({ status: "succeeded" }),
      setIntervalFn: () => ({ unref: vi.fn() }), clearIntervalFn: vi.fn(),
      setTimeoutFn: () => ({}), clearTimeoutFn: vi.fn(),
    });
    second.start();
    second.updateRuntime({ connected: true, streamActive: false, recordingActive: false });
    expect(second.setArmed(true)).toBe(false);
    expect(second.getStatus()).toMatchObject({ paused: true, armed: false, pauseUpdatedAt: "2026-11-29T09:00:00.000Z" });
    expect(() => second.setPaused("yes" as unknown as boolean)).toThrow(/boolean/i);
    second.stop();
    scheduler.stop();
  });

  it("claims and executes a due action once, persisting executing then success", async () => {
    const { scheduler, store, calls } = makeHarness(async () => ({ status: "succeeded", message: "Scene changed" }));
    scheduler.start();
    scheduler.updateRuntime({ connected: true, streamActive: false, recordingActive: false });
    scheduler.setArmed(true);
    const outcomes = await scheduler.tick();
    expect(outcomes).toEqual([{ executionId: "run-1", status: "succeeded" }]);
    expect(store.claimDueSchedules).toHaveBeenCalledTimes(1);
    expect(calls.map((call) => call.method)).toEqual(["claim", "executing", "complete"]);
    expect(calls[2]?.args).toEqual(["run-1", "succeeded", "Scene changed", "2026-11-29T10:00:00.000Z"]);
    scheduler.stop();
  });

  it("never retries a failed or uncertain OBS action and marks it needs-review", async () => {
    const { scheduler, store } = makeHarness(async () => { throw new Error("OBS response lost"); });
    scheduler.start();
    scheduler.updateRuntime({ connected: true, streamActive: false, recordingActive: false });
    scheduler.setArmed(true);
    const outcomes = await scheduler.tick();
    expect(outcomes).toEqual([{ executionId: "run-1", status: "needs-review" }]);
    expect(store.completeClaim).toHaveBeenCalledWith("run-1", "needs-review", "OBS response lost", "2026-11-29T10:00:00.000Z");
    expect(store.claimDueSchedules).toHaveBeenCalledTimes(1);
    scheduler.stop();
  });

  it("disarms automatically when OBS disconnects", () => {
    const { scheduler } = makeHarness(async () => ({ status: "succeeded" }));
    scheduler.start();
    scheduler.updateRuntime({ connected: true, streamActive: false, recordingActive: false });
    expect(scheduler.setArmed(true)).toBe(true);
    expect(scheduler.updateRuntime({ connected: false, streamActive: false, recordingActive: false }).armed).toBe(false);
    scheduler.stop();
  });
});
