import type { DesignDocument } from "../document-model/document-model.js";
import type { Vec2 } from "../types.js";

export interface SmartGuide {
  readonly orientation: "horizontal" | "vertical";
  readonly position: number;
  readonly sourceNodeId: string;
  readonly kind: "edge" | "center";
}

export interface SmartGuidesService {
  setEnabled(enabled: boolean): void;
  isEnabled(): boolean;
  setTolerance(px: number): void;
  propose(moving: {
    x: number;
    y: number;
    width: number;
    height: number;
    excludeIds?: readonly string[];
  }): readonly SmartGuide[];
  snapSuggestion(
    moving: {
      x: number;
      y: number;
      width: number;
      height: number;
      excludeIds?: readonly string[];
    },
  ): Vec2;
}

export function createSmartGuidesService(deps: {
  document: DesignDocument;
}): SmartGuidesService {
  const { document } = deps;
  let enabled = true;
  let tolerance = 4;

  return {
    setEnabled(v) {
      enabled = v;
    },
    isEnabled() {
      return enabled;
    },
    setTolerance(px) {
      tolerance = Math.max(0, px);
    },
    propose(moving) {
      if (!enabled) {
        return Object.freeze([]);
      }
      const exclude = new Set(moving.excludeIds ?? []);
      const guides: SmartGuide[] = [];
      const pad = Math.max(tolerance * 8, 64);
      const nearMinX = moving.x - pad;
      const nearMaxX = moving.x + moving.width + pad;
      const nearMinY = moving.y - pad;
      const nearMaxY = moving.y + moving.height + pad;
      for (const n of document.listNodes()) {
        if (exclude.has(n.id) || (n.kind === "group" && n.parentId === null)) {
          continue;
        }
        // Spatial cull — skip distant nodes for large documents
        if (
          n.x + n.width < nearMinX ||
          n.x > nearMaxX ||
          n.y + n.height < nearMinY ||
          n.y > nearMaxY
        ) {
          continue;
        }
        const edges = [
          { orientation: "vertical" as const, position: n.x, kind: "edge" as const },
          {
            orientation: "vertical" as const,
            position: n.x + n.width / 2,
            kind: "center" as const,
          },
          {
            orientation: "vertical" as const,
            position: n.x + n.width,
            kind: "edge" as const,
          },
          {
            orientation: "horizontal" as const,
            position: n.y,
            kind: "edge" as const,
          },
          {
            orientation: "horizontal" as const,
            position: n.y + n.height / 2,
            kind: "center" as const,
          },
          {
            orientation: "horizontal" as const,
            position: n.y + n.height,
            kind: "edge" as const,
          },
        ];
        const movingEdges = [
          moving.x,
          moving.x + moving.width / 2,
          moving.x + moving.width,
          moving.y,
          moving.y + moving.height / 2,
          moving.y + moving.height,
        ];
        for (const g of edges) {
          const candidates =
            g.orientation === "vertical"
              ? movingEdges.slice(0, 3)
              : movingEdges.slice(3);
          if (candidates.some((c) => Math.abs(c - g.position) <= tolerance)) {
            guides.push(
              Object.freeze({
                orientation: g.orientation,
                position: g.position,
                sourceNodeId: n.id,
                kind: g.kind,
              }),
            );
          }
        }
      }
      return Object.freeze(guides);
    },

    snapSuggestion(moving) {
      const guides = this.propose(moving);
      let x = moving.x;
      let y = moving.y;
      for (const g of guides) {
        if (g.orientation === "vertical") {
          const targets = [
            g.position,
            g.position - moving.width / 2,
            g.position - moving.width,
          ];
          let best = x;
          let bestDist = Infinity;
          for (const t of targets) {
            const d = Math.abs(t - moving.x);
            if (d < bestDist && d <= tolerance) {
              bestDist = d;
              best = t;
            }
          }
          x = best;
        } else {
          const targets = [
            g.position,
            g.position - moving.height / 2,
            g.position - moving.height,
          ];
          let best = y;
          let bestDist = Infinity;
          for (const t of targets) {
            const d = Math.abs(t - moving.y);
            if (d < bestDist && d <= tolerance) {
              bestDist = d;
              best = t;
            }
          }
          y = best;
        }
      }
      return Object.freeze({ x, y });
    },
  };
}
