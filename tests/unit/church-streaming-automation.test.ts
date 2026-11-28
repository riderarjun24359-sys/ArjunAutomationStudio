import { describe, expect, it } from "vitest";
import {
  canExecuteAutomation,
  getDueAutomations,
  retryDelayMs,
  validateAutomation,
  type ScheduledAutomation,
} from "../../apps/church-streaming/src/automation/automation-engine";

const due: ScheduledAutomation = {
  id: "welcome-scene",
  title: "Switch to welcome",
  runAt: "2026-11-29T09:00:00.000Z",
  action: { type: "switch-scene", sceneName: "Welcome" },
  enabled: true,
  requiresApproval: false,
};

describe("local autonomous service scheduler", () => {
  it("only returns due items when explicitly armed and OBS is connected", () => {
    const runtime = { armed: true, isConnected: true, streamActive: false, recordingActive: false, now: new Date("2026-11-29T09:01:00.000Z") };
    expect(getDueAutomations([due], runtime, new Set())).toEqual([due]);
    expect(getDueAutomations([due], { ...runtime, armed: false }, new Set())).toEqual([]);
    expect(getDueAutomations([due], { ...runtime, isConnected: false }, new Set())).toEqual([]);
    expect(getDueAutomations([due], runtime, new Set([due.id]))).toEqual([]);
  });

  it("requires operator approval for every scheduled stream start", () => {
    const item: ScheduledAutomation = { ...due, action: { type: "start-stream" }, requiresApproval: false };
    expect(validateAutomation(item)).toMatch(/operator approval/i);
    expect(canExecuteAutomation({ ...item, requiresApproval: true }, {
      armed: true, isConnected: true, streamActive: false, recordingActive: false,
    })).toMatchObject({ allowed: false, reason: "Operator approval is required before going live." });
  });

  it("blocks duplicate start and invalid stop actions", () => {
    const base = { armed: true, isConnected: true, streamActive: true, recordingActive: true };
    expect(canExecuteAutomation({ ...due, action: { type: "start-recording" } }, base).allowed).toBe(false);
    expect(canExecuteAutomation({ ...due, action: { type: "stop-stream" } }, { ...base, streamActive: false }).allowed).toBe(false);
  });

  it("validates scene selection and uses bounded exponential retry delays", () => {
    expect(validateAutomation({ ...due, action: { type: "switch-scene", sceneName: " " } })).toMatch(/scene/i);
    expect([0, 1, 2, 3, 99].map(retryDelayMs)).toEqual([1000, 2000, 4000, 8000, 60000]);
  });
});
