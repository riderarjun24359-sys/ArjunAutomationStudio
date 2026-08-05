import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";

describe("EventBus", () => {
  it("publishes typed events to subscribers", () => {
    const bus = createEventBus();
    const handler = vi.fn();
    bus.subscribe("kernel.booted", handler);
    bus.publish("kernel.booted", { version: "0.1.0" });
    expect(handler).toHaveBeenCalledWith({ version: "0.1.0" });
  });

  it("supports unsubscribe and subscribeAll", () => {
    const bus = createEventBus();
    const typed = vi.fn();
    const all = vi.fn();
    const unsub = bus.subscribe("config.changed", typed);
    bus.subscribeAll(all);
    bus.publish("config.changed", { key: "a" });
    unsub();
    bus.publish("config.changed", { key: "b" });
    expect(typed).toHaveBeenCalledTimes(1);
    expect(all).toHaveBeenCalledTimes(2);
  });

  it("clears listeners", () => {
    const bus = createEventBus();
    bus.subscribe("kernel.shutdown", vi.fn());
    expect(bus.listenerCount("kernel.shutdown")).toBe(1);
    bus.clear();
    expect(bus.listenerCount()).toBe(0);
  });
});
