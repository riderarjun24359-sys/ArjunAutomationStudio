/**
 * Advanced color workflow — grade nodes, look LUTs, shot matching (headless).
 */

export type ColorSpaceId = "rec709" | "rec2020" | "aces-cg" | "srgb";

export interface ColorWheelValues {
  readonly lift: readonly [number, number, number];
  readonly gamma: readonly [number, number, number];
  readonly gain: readonly [number, number, number];
  readonly offset: readonly [number, number, number];
}

export interface ColorNode {
  readonly id: string;
  readonly name: string;
  readonly enabled: boolean;
  readonly wheels: ColorWheelValues;
  readonly saturation: number;
  readonly temperature: number;
  readonly tint: number;
  readonly lutId?: string;
}

export interface LutLook {
  readonly id: string;
  readonly name: string;
  readonly inputSpace: ColorSpaceId;
  readonly outputSpace: ColorSpaceId;
}

export interface ColorWorkflow {
  addNode(input: { id?: string; name: string }): ColorNode;
  updateNode(id: string, patch: Partial<Omit<ColorNode, "id">>): ColorNode;
  removeNode(id: string): boolean;
  getNode(id: string): ColorNode | undefined;
  listNodes(): readonly ColorNode[];
  registerLut(lut: LutLook): void;
  listLuts(): readonly LutLook[];
  setWorkingSpace(space: ColorSpaceId): void;
  workingSpace(): ColorSpaceId;
  /** Deterministic shot-match: copy wheels from source → target */
  matchShot(sourceNodeId: string, targetNodeId: string): ColorNode;
  clear(): void;
}

const DEFAULT_WHEELS: ColorWheelValues = {
  lift: [0, 0, 0],
  gamma: [0, 0, 0],
  gain: [0, 0, 0],
  offset: [0, 0, 0],
};

let seq = 0;

export function createColorWorkflow(): ColorWorkflow {
  const nodes = new Map<string, ColorNode>();
  const luts = new Map<string, LutLook>();
  let space: ColorSpaceId = "rec709";

  function require(id: string): ColorNode {
    const n = nodes.get(id);
    if (!n) throw new Error(`Unknown color node: ${id}`);
    return n;
  }

  return {
    addNode(input) {
      const id = input.id ?? `color-node-${++seq}`;
      const node: ColorNode = {
        id,
        name: input.name,
        enabled: true,
        wheels: DEFAULT_WHEELS,
        saturation: 1,
        temperature: 0,
        tint: 0,
      };
      nodes.set(id, node);
      return node;
    },
    updateNode(id, patch) {
      const cur = require(id);
      const next: ColorNode = {
        ...cur,
        ...patch,
        id: cur.id,
        wheels: patch.wheels ?? cur.wheels,
      };
      nodes.set(id, next);
      return next;
    },
    removeNode(id) {
      return nodes.delete(id);
    },
    getNode(id) {
      return nodes.get(id);
    },
    listNodes() {
      return Object.freeze([...nodes.values()]);
    },
    registerLut(lut) {
      luts.set(lut.id, lut);
    },
    listLuts() {
      return Object.freeze([...luts.values()]);
    },
    setWorkingSpace(s) {
      space = s;
    },
    workingSpace: () => space,
    matchShot(sourceNodeId, targetNodeId) {
      const src = require(sourceNodeId);
      return this.updateNode(targetNodeId, {
        wheels: src.wheels,
        saturation: src.saturation,
        temperature: src.temperature,
        tint: src.tint,
        ...(src.lutId !== undefined ? { lutId: src.lutId } : {}),
      });
    },
    clear() {
      nodes.clear();
      luts.clear();
      space = "rec709";
    },
  };
}
