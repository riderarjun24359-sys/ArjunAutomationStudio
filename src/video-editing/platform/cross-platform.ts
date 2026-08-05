import { normalizeChord } from "../../workspace/keyboard-shortcut-engine/keyboard-shortcut-engine.js";

export type PlatformFamily = "win32" | "posix" | "unknown";

/**
 * Cross-platform normalization helpers for paths, time, and shortcuts.
 */
export interface CrossPlatformHelpers {
  platformFamily(platform?: NodeJS.Platform): PlatformFamily;
  normalizePath(path: string, platform?: NodeJS.Platform): string;
  joinPath(
    parts: readonly string[],
    platform?: NodeJS.Platform,
  ): string;
  /** Normalize ISO / epoch timestamps to UTC ms. */
  normalizeTimeMs(input: Date | string | number): number;
  /** Format ms as invariant UTC ISO string. */
  formatTimeUtc(ms: number): string;
  /** Normalize shortcut chords (delegates to workspace engine). */
  normalizeShortcut(chord: string): string;
  /** Primary modifier label for UI hints. */
  primaryModifierLabel(platform?: NodeJS.Platform): "Ctrl" | "Cmd";
  /** Expand Ctrl/Cmd aliases for the active platform. */
  expandShortcutForPlatform(
    chord: string,
    platform?: NodeJS.Platform,
  ): string;
}

export function createCrossPlatformHelpers(): CrossPlatformHelpers {
  function family(platform: NodeJS.Platform = process.platform): PlatformFamily {
    if (platform === "win32") {
      return "win32";
    }
    if (
      platform === "linux" ||
      platform === "darwin" ||
      platform === "freebsd" ||
      platform === "openbsd" ||
      platform === "aix" ||
      platform === "sunos"
    ) {
      return "posix";
    }
    return "unknown";
  }

  return {
    platformFamily(platform) {
      return family(platform);
    },

    normalizePath(path, platform = process.platform) {
      const f = family(platform);
      let p = path.replace(/\\/g, "/");
      // Collapse duplicate separators
      p = p.replace(/\/{2,}/g, "/");
      if (f === "win32") {
        // Drive letter normalize
        p = p.replace(/^([a-zA-Z]):/, (_, d: string) => `${d.toUpperCase()}:`);
        return p.replace(/\//g, "\\");
      }
      // posix: strip windows drive if present for logical tests
      p = p.replace(/^[A-Za-z]:/, "");
      if (!p.startsWith("/") && p.length > 0 && !p.startsWith(".")) {
        // keep relative as-is
      }
      return p;
    },

    joinPath(parts, platform = process.platform) {
      const sep = family(platform) === "win32" ? "\\" : "/";
      const joined = parts
        .filter((p) => p.length > 0)
        .map((p) => p.replace(/^[\\/]+|[\\/]+$/g, ""))
        .join(sep);
      const abs = parts[0]?.startsWith("/") || /^[A-Za-z]:/.test(parts[0] ?? "");
      if (abs && family(platform) === "posix" && !joined.startsWith("/")) {
        return `/${joined.replace(/\\/g, "/")}`;
      }
      return this.normalizePath(joined, platform);
    },

    normalizeTimeMs(input) {
      if (typeof input === "number") {
        return input;
      }
      if (input instanceof Date) {
        return input.getTime();
      }
      const ms = Date.parse(input);
      if (Number.isNaN(ms)) {
        throw new Error(`Invalid time: ${input}`);
      }
      return ms;
    },

    formatTimeUtc(ms) {
      return new Date(ms).toISOString();
    },

    normalizeShortcut(chord) {
      return normalizeChord(chord);
    },

    primaryModifierLabel(platform = process.platform) {
      return platform === "darwin" ? "Cmd" : "Ctrl";
    },

    expandShortcutForPlatform(chord, platform = process.platform) {
      const primary = this.primaryModifierLabel(platform).toLowerCase();
      const replaced = chord
        .replace(/\bcmdorctrl\b/gi, primary === "cmd" ? "meta" : "ctrl")
        .replace(/\bcmd\b/gi, "meta")
        .replace(/\bcommand\b/gi, "meta");
      return normalizeChord(replaced);
    },
  };
}
