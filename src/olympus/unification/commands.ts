import type { CommandPalette } from "../../workspace/command-palette/command-palette.js";

/**
 * 3. Unified Command Palette — identity adapter over shell CommandPalette.
 * Guarantees one command registry across the Studio.
 */
export interface UnifiedCommandPalette {
  readonly underlying: CommandPalette;
  register: CommandPalette["register"];
  unregister: CommandPalette["unregister"];
  get: CommandPalette["get"];
  list: CommandPalette["list"];
  filter: CommandPalette["filter"];
  execute: CommandPalette["execute"];
  isCanonical(palette: CommandPalette): boolean;
  /** Detect duplicate command ids if a foreign list is supplied */
  detectDuplicateIds(
    foreignIds: readonly string[],
  ): readonly string[];
}

export function createUnifiedCommandPalette(
  commands: CommandPalette,
): UnifiedCommandPalette {
  return {
    underlying: commands,
    register: (c) => commands.register(c),
    unregister: (id) => commands.unregister(id),
    get: (id) => commands.get(id),
    list: () => commands.list(),
    filter: (q, limit) => commands.filter(q, limit),
    execute: (id) => commands.execute(id),
    isCanonical: (palette) => palette === commands,
    detectDuplicateIds(foreignIds) {
      const known = new Set(commands.list().map((c) => c.id));
      return Object.freeze(foreignIds.filter((id) => known.has(id)));
    },
  };
}
