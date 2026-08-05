import { describe, expect, it } from "vitest";
import { createStudioKernel } from "../../src/kernel/studio-kernel.js";
import { createStudioShell } from "../../src/workspace/studio-shell.js";

describe("StudioShell", () => {
  it("can attach to an already-booted kernel", () => {
    const kernel = createStudioKernel();
    kernel.boot();
    const shell = createStudioShell({ kernel });
    shell.boot();
    expect(shell.kernel).toBe(kernel);
    expect(shell.windows.get("main")?.open).toBe(true);
    expect(shell.theme.getActiveId()).toBe("studio-light");
  });

  it("rejects double boot", () => {
    const shell = createStudioShell();
    shell.boot();
    expect(() => shell.boot()).toThrow(/already booted/);
  });
});
