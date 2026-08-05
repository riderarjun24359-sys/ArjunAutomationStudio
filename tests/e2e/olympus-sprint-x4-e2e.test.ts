import { describe, expect, it } from "vitest";
import { createProjectOlympus } from "../../src/olympus/index.js";

describe("Olympus e2e — no duplicate registries", () => {
  it("search/nav/commands share shell registries", async () => {
    const olympus = createProjectOlympus();
    olympus.boot();

    const foreignDuplicates = olympus.commands.detectDuplicateIds([
      "olympus.help",
      "not-a-real-command",
    ]);
    expect(foreignDuplicates).toEqual(["olympus.help"]);

    await olympus.commands.execute("olympus.help");

    const hits = olympus.search.search({
      text: "help",
      kinds: ["command", "navigation"],
    });
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((h) => h.source.length > 0)).toBe(true);

    expect(olympus.unificationIdentity().duplicateSurfaces).toEqual([]);
  });
});
