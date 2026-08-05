import { describe, expect, it, vi } from "vitest";
import { createEventBus } from "../../src/kernel/event-bus/event-bus.js";
import { createCommandPalette } from "../../src/workspace/command-palette/command-palette.js";
import {
  createKeyboardShortcutEngine,
  normalizeChord,
} from "../../src/workspace/keyboard-shortcut-engine/keyboard-shortcut-engine.js";

describe("KeyboardShortcutEngine", () => {
  it("normalizes chords and invokes commands", async () => {
    expect(normalizeChord("Shift+Ctrl+P")).toBe("ctrl+shift+p");
    const events = createEventBus();
    const commands = createCommandPalette({ events });
    const handler = vi.fn();
    commands.register({
      id: "cmd",
      title: "Cmd",
      handler,
    });
    const shortcuts = createKeyboardShortcutEngine({ commands, events });
    shortcuts.bind({ id: "s1", chord: "Ctrl+K", commandId: "cmd" });
    const binding = await shortcuts.handle({ key: "k", ctrl: true });
    expect(binding?.id).toBe("s1");
    expect(handler).toHaveBeenCalled();
  });
});
