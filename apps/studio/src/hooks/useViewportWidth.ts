import { useCallback, useSyncExternalStore } from "react";

/** Standard-breakpoint fallback for non-browser render targets. */
const SERVER_WIDTH = 1440;

/**
 * Viewport width rounded to 32px steps so dock-layout resolution re-runs at
 * most once per meaningful change rather than on every resize frame.
 */
export function useViewportWidth(): number {
  const subscribe = useCallback((onStoreChange: () => void) => {
    let frame = 0;
    const handle = (): void => {
      if (frame !== 0) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        onStoreChange();
      });
    };
    window.addEventListener("resize", handle, { passive: true });
    return () => {
      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
      }
      window.removeEventListener("resize", handle);
    };
  }, []);

  const getSnapshot = useCallback(
    () => Math.round(window.innerWidth / 32) * 32,
    [],
  );
  const getServerSnapshot = useCallback(() => SERVER_WIDTH, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
