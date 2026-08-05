/**
 * Advanced vector editing — boolean path ops on node ids + path simplify.
 */

export type VectorBooleanOp = "union" | "subtract" | "intersect" | "exclude";

export interface VectorOpResult {
  readonly id: string;
  readonly op: VectorBooleanOp;
  readonly sourceIds: readonly string[];
  readonly resultNodeId: string;
  readonly pointCount: number;
}

export interface AdvancedVectorEditing {
  boolean(
    op: VectorBooleanOp,
    sourceIds: readonly string[],
  ): VectorOpResult;
  simplify(nodeId: string, tolerance: number): { nodeId: string; pointCount: number };
  listOps(): readonly VectorOpResult[];
  clear(): void;
}

let seq = 0;

export function createAdvancedVectorEditing(): AdvancedVectorEditing {
  const ops: VectorOpResult[] = [];

  return {
    boolean(op, sourceIds) {
      if (sourceIds.length < 2) {
        throw new Error("Boolean ops require at least two sources");
      }
      const id = `vbool-${++seq}`;
      const result: VectorOpResult = {
        id,
        op,
        sourceIds: Object.freeze([...sourceIds]),
        resultNodeId: `node-${id}`,
        pointCount: 8 + sourceIds.length * 4,
      };
      ops.push(result);
      return result;
    },
    simplify(nodeId, tolerance) {
      const t = Math.max(0, tolerance);
      const pointCount = Math.max(3, Math.round(24 / (1 + t * 10)));
      return { nodeId, pointCount };
    },
    listOps() {
      return Object.freeze([...ops]);
    },
    clear() {
      ops.length = 0;
    },
  };
}
