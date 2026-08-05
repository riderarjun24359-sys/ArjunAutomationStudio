/**
 * Design tokens — typed token sets for brand kits and components.
 */

export type DesignTokenType = "color" | "space" | "radius" | "type" | "shadow";

export interface DesignToken {
  readonly id: string;
  readonly name: string;
  readonly type: DesignTokenType;
  readonly value: string;
  readonly description?: string;
}

export interface DesignTokenSet {
  readonly id: string;
  readonly name: string;
  readonly tokens: readonly DesignToken[];
}

export interface DesignTokenService {
  createSet(input: { id?: string; name: string }): DesignTokenSet;
  addToken(
    setId: string,
    token: Omit<DesignToken, "id"> & { id?: string },
  ): DesignToken;
  resolve(setId: string, name: string): DesignToken | undefined;
  getSet(id: string): DesignTokenSet | undefined;
  listSets(): readonly DesignTokenSet[];
  clear(): void;
}

let sSeq = 0;
let tSeq = 0;

export function createDesignTokenService(): DesignTokenService {
  const sets = new Map<string, DesignTokenSet>();

  function require(id: string): DesignTokenSet {
    const s = sets.get(id);
    if (!s) throw new Error(`Unknown token set: ${id}`);
    return s;
  }

  return {
    createSet(input) {
      const id = input.id ?? `tokset-${++sSeq}`;
      const set: DesignTokenSet = { id, name: input.name, tokens: [] };
      sets.set(id, set);
      return set;
    },
    addToken(setId, token) {
      const set = require(setId);
      const id = token.id ?? `tok-${++tSeq}`;
      const full: DesignToken = {
        id,
        name: token.name,
        type: token.type,
        value: token.value,
        ...(token.description !== undefined
          ? { description: token.description }
          : {}),
      };
      const next: DesignTokenSet = {
        ...set,
        tokens: Object.freeze([...set.tokens.filter((t) => t.name !== full.name), full]),
      };
      sets.set(setId, next);
      return full;
    },
    resolve(setId, name) {
      return require(setId).tokens.find((t) => t.name === name);
    },
    getSet(id) {
      return sets.get(id);
    },
    listSets() {
      return Object.freeze([...sets.values()]);
    },
    clear() {
      sets.clear();
    },
  };
}
