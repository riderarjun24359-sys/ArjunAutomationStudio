import { describe, expect, it, vi } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { createSystemTray } = require("../../apps/church-streaming/electron/tray.cjs") as {
  createSystemTray: (dependencies: Record<string, unknown>) => {
    showWindow: () => void;
    isQuitting: () => boolean;
    setQuitting: (value: boolean) => void;
    handleWindowClose: (event: { preventDefault: () => void }, window: Record<string, unknown>) => void;
  };
};

function createHarness(platform = "win32", hasWindow = true) {
  const handlers: Record<string, (...args: unknown[]) => void> = {};
  const window = {
    isDestroyed: vi.fn(() => false),
    isMinimized: vi.fn(() => false),
    isVisible: vi.fn(() => false),
    restore: vi.fn(),
    show: vi.fn(),
    hide: vi.fn(),
    focus: vi.fn(),
  };
  const tray = {
    setToolTip: vi.fn(),
    setContextMenu: vi.fn(),
    on: vi.fn((event: string, handler: (...args: unknown[]) => void) => { handlers[event] = handler; }),
    destroy: vi.fn(),
  };
  const icon = { setTemplateImage: vi.fn() };
  const nativeImage = { createFromBuffer: vi.fn(() => icon) };
  const menu = { buildFromTemplate: vi.fn((items: unknown[]) => items) };
  const app = { quit: vi.fn() };
  const controller = createSystemTray({
    app, Menu: menu, Tray: vi.fn(function (this: unknown) { return tray; }),
    nativeImage, getWindow: () => hasWindow ? window : null, platform,
  });
  return { controller, handlers, window, tray, icon, nativeImage, menu, app };
}

describe("Church Streaming OS system tray lifecycle", () => {
  it("creates a tray menu and restores the main window from a tray click", () => {
    const h = createHarness();
    expect(h.tray.setToolTip).toHaveBeenCalledWith("Arjun Church Streaming OS");
    h.handlers.click?.();
    expect(h.window.show).toHaveBeenCalledOnce();
    expect(h.window.focus).toHaveBeenCalledOnce();
    const items = h.tray.setContextMenu.mock.calls[0]?.[0] as Array<{ label?: string; click?: () => void }>;
    expect(items[0]?.label).toMatch(/Open/);
    expect(items[2]?.label).toBe("Quit");
    items[2]?.click?.();
    expect(h.app.quit).toHaveBeenCalledOnce();
  });

  it("restores minimized windows and handles the Windows double-click event", () => {
    const h = createHarness("win32");
    h.window.isMinimized.mockReturnValue(true);
    h.handlers["double-click"]?.();
    expect(h.window.restore).toHaveBeenCalledOnce();
    expect(h.window.focus).toHaveBeenCalledOnce();
  });

  it("hides on close without quitting and allows a real close after quit is requested", () => {
    const h = createHarness();
    const event = { preventDefault: vi.fn() };
    h.controller.handleWindowClose(event, h.window);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(h.window.hide).toHaveBeenCalledOnce();
    h.controller.setQuitting(true);
    expect(h.controller.isQuitting()).toBe(true);
    h.controller.handleWindowClose(event, h.window);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(h.tray.destroy).toHaveBeenCalledOnce();
  });

  it("uses a macOS template image and does not install Windows double-click handling", () => {
    const h = createHarness("darwin");
    expect(h.icon.setTemplateImage).toHaveBeenCalledWith(true);
    expect(h.handlers["double-click"]).toBeUndefined();
  });

  it("safely ignores tray activation when the window no longer exists", () => {
    const h = createHarness("win32", false);
    h.handlers.click?.();
    expect(h.window.show).not.toHaveBeenCalled();
    expect(h.window.focus).not.toHaveBeenCalled();
  });
});
