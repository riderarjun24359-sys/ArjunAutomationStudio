import { CEX_MODULE_IDS, type LoadingStateSpec } from "../types.js";

export interface LoadingExperience {
  readonly moduleId: typeof CEX_MODULE_IDS.loadingExperience;
  start(context: string, message?: string): LoadingStateSpec;
  update(id: string, progress: number): LoadingStateSpec | undefined;
  complete(id: string): LoadingStateSpec | undefined;
  active(): readonly LoadingStateSpec[];
}

export function createLoadingExperience(): LoadingExperience {
  const byId = new Map<string, LoadingStateSpec>();
  let seq = 0;

  return {
    moduleId: CEX_MODULE_IDS.loadingExperience,
    start(context, message = "Working…") {
      seq += 1;
      const spec: LoadingStateSpec = {
        id: `load-${seq}`,
        context,
        message,
        determinate: false,
      };
      byId.set(spec.id, spec);
      return spec;
    },
    update(id, progress) {
      const cur = byId.get(id);
      if (!cur) return undefined;
      const next: LoadingStateSpec = {
        ...cur,
        determinate: true,
        progress: Math.max(0, Math.min(100, progress)),
        message:
          progress >= 100 ? "Almost done…" : cur.message,
      };
      byId.set(id, next);
      return next;
    },
    complete(id) {
      const cur = byId.get(id);
      if (!cur) return undefined;
      byId.delete(id);
      return {
        ...cur,
        determinate: true,
        progress: 100,
        message: "Done",
      };
    },
    active() {
      return Object.freeze([...byId.values()]);
    },
  };
}
