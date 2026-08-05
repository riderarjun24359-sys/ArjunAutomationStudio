import { CEX_MODULE_IDS, type ProgressIndicatorSpec } from "../types.js";

export interface ProgressIndicators {
  readonly moduleId: typeof CEX_MODULE_IDS.progressIndicators;
  create(label: string, total: number, unit?: string): ProgressIndicatorSpec;
  set(id: string, current: number): ProgressIndicatorSpec | undefined;
  percent(id: string): number;
  list(): readonly ProgressIndicatorSpec[];
}

export function createProgressIndicators(): ProgressIndicators {
  const byId = new Map<string, ProgressIndicatorSpec>();
  let seq = 0;

  return {
    moduleId: CEX_MODULE_IDS.progressIndicators,
    create(label, total, unit = "items") {
      seq += 1;
      const spec: ProgressIndicatorSpec = {
        id: `prog-${seq}`,
        label,
        current: 0,
        total: Math.max(0, total),
        unit,
      };
      byId.set(spec.id, spec);
      return spec;
    },
    set(id, current) {
      const cur = byId.get(id);
      if (!cur) return undefined;
      const next = {
        ...cur,
        current: Math.max(0, Math.min(cur.total, current)),
      };
      byId.set(id, next);
      return next;
    },
    percent(id) {
      const cur = byId.get(id);
      if (!cur || cur.total === 0) return 0;
      return Math.round((cur.current / cur.total) * 100);
    },
    list() {
      return Object.freeze([...byId.values()]);
    },
  };
}
