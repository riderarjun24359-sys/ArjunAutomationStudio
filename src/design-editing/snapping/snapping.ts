import type { Vec2 } from "../types.js";
import type { SmartGuidesService } from "../smart-guides/smart-guides.js";

export interface SnappingService {
  setEnabled(enabled: boolean): void;
  isEnabled(): boolean;
  setGridSize(size: number): void;
  getGridSize(): number;
  snapPoint(point: Vec2): Vec2;
  snapRect(rect: {
    x: number;
    y: number;
    width: number;
    height: number;
    excludeIds?: readonly string[];
  }): Vec2;
}

export function createSnappingService(deps: {
  smartGuides: SmartGuidesService;
}): SnappingService {
  const { smartGuides } = deps;
  let enabled = true;
  let gridSize = 8;

  return {
    setEnabled(v) {
      enabled = v;
    },
    isEnabled() {
      return enabled;
    },
    setGridSize(size) {
      gridSize = Math.max(1, size);
    },
    getGridSize() {
      return gridSize;
    },
    snapPoint(point) {
      if (!enabled) {
        return point;
      }
      return Object.freeze({
        x: Math.round(point.x / gridSize) * gridSize,
        y: Math.round(point.y / gridSize) * gridSize,
      });
    },
    snapRect(rect) {
      if (!enabled) {
        return Object.freeze({ x: rect.x, y: rect.y });
      }
      const grid = this.snapPoint({ x: rect.x, y: rect.y });
      const guide = smartGuides.snapSuggestion(rect);
      // Prefer guide when it differs meaningfully from original
      const useGuide =
        Math.abs(guide.x - rect.x) < Math.abs(grid.x - rect.x) ||
        Math.abs(guide.y - rect.y) < Math.abs(grid.y - rect.y);
      return useGuide ? guide : grid;
    },
  };
}
