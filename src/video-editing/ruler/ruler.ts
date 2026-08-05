import type { RulerTick } from "../types.js";

/**
 * Timeline ruler — major/minor ticks based on zoom level.
 */
export interface TimelineRuler {
  ticks(viewStartMs: number, viewEndMs: number, pixelsPerSecond: number): readonly RulerTick[];
  formatTime(timeMs: number): string;
  majorIntervalMs(pixelsPerSecond: number): number;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function createTimelineRuler(): TimelineRuler {
  function majorIntervalMs(pixelsPerSecond: number): number {
    if (pixelsPerSecond >= 200) {
      return 250;
    }
    if (pixelsPerSecond >= 80) {
      return 500;
    }
    if (pixelsPerSecond >= 40) {
      return 1000;
    }
    if (pixelsPerSecond >= 20) {
      return 2000;
    }
    if (pixelsPerSecond >= 10) {
      return 5000;
    }
    return 10_000;
  }

  function formatTime(timeMs: number): string {
    const totalSec = Math.floor(Math.max(0, timeMs) / 1000);
    const ms = Math.floor(Math.max(0, timeMs) % 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) {
      return `${h}:${pad2(m)}:${pad2(s)}.${String(ms).padStart(3, "0")}`;
    }
    return `${pad2(m)}:${pad2(s)}.${String(ms).padStart(3, "0")}`;
  }

  return {
    majorIntervalMs,
    formatTime,
    ticks(viewStartMs, viewEndMs, pixelsPerSecond) {
      const major = majorIntervalMs(pixelsPerSecond);
      const minor = major / 4;
      const start = Math.floor(viewStartMs / minor) * minor;
      const ticks: RulerTick[] = [];
      for (let t = start; t <= viewEndMs + minor; t += minor) {
        if (t < 0) {
          continue;
        }
        const isMajor = Math.abs(t % major) < 1e-6 || Math.abs((t % major) - major) < 1e-6;
        ticks.push(
          Object.freeze({
            timeMs: t,
            major: isMajor,
            label: isMajor ? formatTime(t) : "",
          }),
        );
      }
      return Object.freeze(ticks);
    },
  };
}
