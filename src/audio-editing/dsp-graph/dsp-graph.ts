import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { UndoRedoStack } from "../undo-redo/undo-redo.js";

/** DSP parameter graph node — reference stub, not a pro DSP library. */
export type EffectKind =
  | "equalizer"
  | "compressor"
  | "limiter"
  | "noise-reduction"
  | "normalization";

export interface EffectParams {
  readonly [key: string]: number | boolean | string;
}

export interface EffectNode {
  readonly id: string;
  readonly kind: EffectKind;
  readonly enabled: boolean;
  readonly params: EffectParams;
}

export interface EffectProcessResult {
  readonly gainDbDelta: number;
  readonly peakLinearOut: number;
  readonly metadata: Readonly<Record<string, number>>;
}

export interface EffectsGraph {
  list(targetId: string): readonly EffectNode[];
  add(
    targetId: string,
    kind: EffectKind,
    params?: EffectParams,
    id?: string,
  ): EffectNode;
  update(targetId: string, effectId: string, patch: Partial<{
    enabled: boolean;
    params: EffectParams;
  }>): EffectNode;
  remove(targetId: string, effectId: string): void;
  /**
   * Deterministic process stub: transforms gain/peak metadata for tests.
   * NOT a full professional DSP library.
   */
  process(
    targetId: string,
    peakLinearIn: number,
    gainDbIn?: number,
  ): EffectProcessResult;
  equalizer(targetId: string, bands?: EffectParams): EffectNode;
  compressor(targetId: string, params?: EffectParams): EffectNode;
  limiter(targetId: string, params?: EffectParams): EffectNode;
  noiseReduction(targetId: string, params?: EffectParams): EffectNode;
  normalize(targetId: string, targetDb?: number): EffectProcessResult;
}

let effectSeq = 0;

const DEFAULTS: Record<EffectKind, EffectParams> = {
  equalizer: Object.freeze({ lowDb: 0, midDb: 0, highDb: 0 }),
  compressor: Object.freeze({
    thresholdDb: -18,
    ratio: 3,
    attackMs: 10,
    releaseMs: 100,
  }),
  limiter: Object.freeze({ ceilingDb: -0.1, releaseMs: 50 }),
  "noise-reduction": Object.freeze({ amount: 0.35, floorDb: -40 }),
  normalization: Object.freeze({ targetDb: -1 }),
};

function freezeNode(n: EffectNode): EffectNode {
  return Object.freeze({
    ...n,
    params: Object.freeze({ ...n.params }),
  });
}

export function createEffectsGraph(deps: {
  events: EventBus;
  sessionId: () => string;
  undoRedo: UndoRedoStack;
  markDirty: () => void;
}): EffectsGraph {
  const { events, sessionId, undoRedo, markDirty } = deps;
  const graphs = new Map<string, EffectNode[]>();

  function chain(targetId: string): EffectNode[] {
    return graphs.get(targetId) ?? [];
  }

  function setChain(targetId: string, nodes: EffectNode[]): void {
    graphs.set(targetId, nodes.map(freezeNode));
  }

  function addNode(
    targetId: string,
    kind: EffectKind,
    params?: EffectParams,
    id?: string,
  ): EffectNode {
    const prev = [...chain(targetId)];
    const node = freezeNode({
      id: id ?? `fx-${kind}-${++effectSeq}`,
      kind,
      enabled: true,
      params: Object.freeze({ ...DEFAULTS[kind], ...(params ?? {}) }),
    });
    const next = [...prev, node];
    setChain(targetId, next);
    markDirty();
    undoRedo.pushApplied({
      id: `cmd-fx-add-${node.id}`,
      label: `Add ${kind}`,
      execute: () => {
        setChain(targetId, next);
        markDirty();
      },
      undo: () => {
        setChain(targetId, prev);
        markDirty();
      },
    });
    events.publish("audio-editing.effect.added", {
      sessionId: sessionId(),
      targetId,
      effectId: node.id,
      kind,
    });
    return node;
  }

  function processChain(
    nodes: readonly EffectNode[],
    peakLinearIn: number,
    gainDbIn: number,
  ): EffectProcessResult {
    let peak = Math.max(0, peakLinearIn);
    let gainDb = gainDbIn;
    const metadata: Record<string, number> = {};

    for (const node of nodes) {
      if (!node.enabled) {
        continue;
      }
      switch (node.kind) {
        case "equalizer": {
          const low = Number(node.params.lowDb ?? 0);
          const mid = Number(node.params.midDb ?? 0);
          const high = Number(node.params.highDb ?? 0);
          const eqGain = (low + mid + high) / 3;
          gainDb += eqGain * 0.25;
          peak *= Math.pow(10, (eqGain * 0.25) / 20);
          metadata.eqGainDb = eqGain;
          break;
        }
        case "compressor": {
          const threshold = Number(node.params.thresholdDb ?? -18);
          const ratio = Number(node.params.ratio ?? 3);
          const peakDb = peak <= 1e-9 ? -120 : 20 * Math.log10(peak);
          if (peakDb > threshold) {
            const over = peakDb - threshold;
            const compressed = threshold + over / Math.max(1, ratio);
            const delta = compressed - peakDb;
            gainDb += delta;
            peak *= Math.pow(10, delta / 20);
            metadata.compDeltaDb = delta;
          }
          break;
        }
        case "limiter": {
          const ceiling = Number(node.params.ceilingDb ?? -0.1);
          const ceilingLin = Math.pow(10, ceiling / 20);
          if (peak > ceilingLin) {
            peak = ceilingLin;
            metadata.limited = 1;
          }
          break;
        }
        case "noise-reduction": {
          const amount = Number(node.params.amount ?? 0.35);
          const floorDb = Number(node.params.floorDb ?? -40);
          const floorLin = Math.pow(10, floorDb / 20);
          if (peak < floorLin * 2) {
            peak *= 1 - amount;
            gainDb -= amount * 3;
            metadata.nrApplied = amount;
          }
          break;
        }
        case "normalization": {
          const target = Number(node.params.targetDb ?? -1);
          const peakDb = peak <= 1e-9 ? -120 : 20 * Math.log10(peak);
          const delta = target - peakDb;
          gainDb += delta;
          peak *= Math.pow(10, delta / 20);
          metadata.normDeltaDb = delta;
          break;
        }
      }
    }

    return Object.freeze({
      gainDbDelta: gainDb - gainDbIn,
      peakLinearOut: peak,
      metadata: Object.freeze(metadata),
    });
  }

  return {
    list(targetId) {
      return Object.freeze([...chain(targetId)]);
    },

    add(targetId, kind, params, id) {
      return addNode(targetId, kind, params, id);
    },

    update(targetId, effectId, patch) {
      const prev = [...chain(targetId)];
      const idx = prev.findIndex((n) => n.id === effectId);
      if (idx < 0) {
        throw new Error(`Effect not found: ${effectId}`);
      }
      const cur = prev[idx]!;
      const nextNode = freezeNode({
        ...cur,
        enabled: patch.enabled ?? cur.enabled,
        params: patch.params
          ? Object.freeze({ ...cur.params, ...patch.params })
          : cur.params,
      });
      const next = [...prev];
      next[idx] = nextNode;
      setChain(targetId, next);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-fx-upd-${effectId}-${Date.now()}`,
        label: `Update effect ${effectId}`,
        execute: () => {
          setChain(targetId, next);
          markDirty();
        },
        undo: () => {
          setChain(targetId, prev);
          markDirty();
        },
      });
      return nextNode;
    },

    remove(targetId, effectId) {
      const prev = [...chain(targetId)];
      const next = prev.filter((n) => n.id !== effectId);
      setChain(targetId, next);
      markDirty();
      undoRedo.pushApplied({
        id: `cmd-fx-rm-${effectId}`,
        label: `Remove effect ${effectId}`,
        execute: () => {
          setChain(targetId, next);
          markDirty();
        },
        undo: () => {
          setChain(targetId, prev);
          markDirty();
        },
      });
    },

    process(targetId, peakLinearIn, gainDbIn = 0) {
      const result = processChain(chain(targetId), peakLinearIn, gainDbIn);
      events.publish("audio-editing.effect.processed", {
        sessionId: sessionId(),
        targetId,
        gainDbDelta: result.gainDbDelta,
        peakLinearOut: result.peakLinearOut,
      });
      return result;
    },

    equalizer(targetId, bands) {
      return addNode(targetId, "equalizer", bands);
    },

    compressor(targetId, params) {
      return addNode(targetId, "compressor", params);
    },

    limiter(targetId, params) {
      return addNode(targetId, "limiter", params);
    },

    noiseReduction(targetId, params) {
      return addNode(targetId, "noise-reduction", params);
    },

    normalize(targetId, targetDb = -1) {
      addNode(targetId, "normalization", { targetDb });
      return this.process(targetId, 0.5, 0);
    },
  };
}
