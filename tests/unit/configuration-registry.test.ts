import { describe, expect, it } from "vitest";
import { createConfigurationRegistry } from "../../src/kernel/configuration-registry/configuration-registry.js";

describe("ConfigurationRegistry", () => {
  it("gets defaults and overrides", () => {
    const config = createConfigurationRegistry();
    config.define({
      key: "kernel.name",
      description: "name",
      defaultValue: "default",
    });
    expect(config.get<string>("kernel.name")).toBe("default");
    config.set("kernel.name", "custom");
    expect(config.getState("kernel.name")?.overridden).toBe(true);
    expect(config.get<string>("kernel.name")).toBe("custom");
    config.clearOverride("kernel.name");
    expect(config.get<string>("kernel.name")).toBe("default");
  });

  it("lists defined keys", () => {
    const config = createConfigurationRegistry();
    config.define({ key: "a", description: "a", defaultValue: 1 });
    config.define({ key: "b", description: "b", defaultValue: true });
    expect(config.list()).toHaveLength(2);
  });
});
