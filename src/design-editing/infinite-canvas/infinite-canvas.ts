import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { CameraState, Vec2 } from "../types.js";

export interface InfiniteCanvas {
  getCamera(): CameraState;
  setCamera(camera: Partial<CameraState>): CameraState;
  pan(dx: number, dy: number): CameraState;
  zoomAt(factor: number, screenPoint?: Vec2): CameraState;
  fitToRect(rect: {
    x: number;
    y: number;
    width: number;
    height: number;
  }, viewport: { width: number; height: number }): CameraState;
  screenToWorld(screen: Vec2): Vec2;
  worldToScreen(world: Vec2): Vec2;
  reset(): CameraState;
}

const MIN_ZOOM = 0.05;
const MAX_ZOOM = 64;

export function createInfiniteCanvas(deps: {
  events: EventBus;
  sessionId: () => string;
}): InfiniteCanvas {
  const { events, sessionId } = deps;
  let camera: CameraState = Object.freeze({ x: 0, y: 0, zoom: 1 });

  function publish(): void {
    events.publish("design-editing.canvas.camera", {
      sessionId: sessionId(),
      x: camera.x,
      y: camera.y,
      zoom: camera.zoom,
    });
  }

  function clampZoom(z: number): number {
    return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));
  }

  return {
    getCamera() {
      return camera;
    },

    setCamera(partial) {
      camera = Object.freeze({
        x: partial.x ?? camera.x,
        y: partial.y ?? camera.y,
        zoom: clampZoom(partial.zoom ?? camera.zoom),
      });
      publish();
      return camera;
    },

    pan(dx, dy) {
      return this.setCamera({
        x: camera.x + dx / camera.zoom,
        y: camera.y + dy / camera.zoom,
      });
    },

    zoomAt(factor, screenPoint) {
      const nextZoom = clampZoom(camera.zoom * factor);
      if (screenPoint) {
        const worldBefore = this.screenToWorld(screenPoint);
        camera = Object.freeze({
          x: worldBefore.x - screenPoint.x / nextZoom,
          y: worldBefore.y - screenPoint.y / nextZoom,
          zoom: nextZoom,
        });
        publish();
        return camera;
      }
      return this.setCamera({ zoom: nextZoom });
    },

    fitToRect(rect, viewport) {
      const zx = viewport.width / Math.max(1, rect.width);
      const zy = viewport.height / Math.max(1, rect.height);
      const zoom = clampZoom(Math.min(zx, zy) * 0.9);
      camera = Object.freeze({
        x: rect.x - (viewport.width / zoom - rect.width) / 2,
        y: rect.y - (viewport.height / zoom - rect.height) / 2,
        zoom,
      });
      publish();
      return camera;
    },

    screenToWorld(screen) {
      return Object.freeze({
        x: camera.x + screen.x / camera.zoom,
        y: camera.y + screen.y / camera.zoom,
      });
    },

    worldToScreen(world) {
      return Object.freeze({
        x: (world.x - camera.x) * camera.zoom,
        y: (world.y - camera.y) * camera.zoom,
      });
    },

    reset() {
      camera = Object.freeze({ x: 0, y: 0, zoom: 1 });
      publish();
      return camera;
    },
  };
}
