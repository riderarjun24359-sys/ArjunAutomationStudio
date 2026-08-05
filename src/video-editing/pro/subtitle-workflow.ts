/**
 * Subtitle workflow — cues with timing, style, and export formats.
 */

export type SubtitleFormat = "srt" | "vtt" | "ttml";

export interface SubtitleCue {
  readonly id: string;
  readonly startFrame: number;
  readonly endFrame: number;
  readonly text: string;
  readonly styleId?: string;
}

export interface SubtitleStyle {
  readonly id: string;
  readonly name: string;
  readonly fontSize: number;
  readonly align: "left" | "center" | "right";
}

export interface SubtitleWorkflow {
  addCue(input: Omit<SubtitleCue, "id"> & { id?: string }): SubtitleCue;
  updateCue(id: string, patch: Partial<Omit<SubtitleCue, "id">>): SubtitleCue;
  removeCue(id: string): boolean;
  listCues(): readonly SubtitleCue[];
  registerStyle(style: SubtitleStyle): void;
  listStyles(): readonly SubtitleStyle[];
  /** Frames → seconds at fps for SRT-like export body */
  exportText(format: SubtitleFormat, fps: number): string;
  clear(): void;
}

let seq = 0;

function framesToTs(frame: number, fps: number): string {
  const totalMs = Math.round((frame / fps) * 1000);
  const h = Math.floor(totalMs / 3_600_000);
  const m = Math.floor((totalMs % 3_600_000) / 60_000);
  const s = Math.floor((totalMs % 60_000) / 1000);
  const ms = totalMs % 1000;
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
}

export function createSubtitleWorkflow(): SubtitleWorkflow {
  const cues = new Map<string, SubtitleCue>();
  const styles = new Map<string, SubtitleStyle>();

  function require(id: string): SubtitleCue {
    const c = cues.get(id);
    if (!c) throw new Error(`Unknown subtitle cue: ${id}`);
    return c;
  }

  return {
    addCue(input) {
      if (input.endFrame <= input.startFrame) {
        throw new Error("Subtitle endFrame must be after startFrame");
      }
      const id = input.id ?? `sub-${++seq}`;
      const cue: SubtitleCue = {
        id,
        startFrame: input.startFrame,
        endFrame: input.endFrame,
        text: input.text,
        ...(input.styleId !== undefined ? { styleId: input.styleId } : {}),
      };
      cues.set(id, cue);
      return cue;
    },
    updateCue(id, patch) {
      const cur = require(id);
      const next: SubtitleCue = {
        ...cur,
        ...patch,
        id: cur.id,
      };
      if (next.endFrame <= next.startFrame) {
        throw new Error("Subtitle endFrame must be after startFrame");
      }
      cues.set(id, next);
      return next;
    },
    removeCue(id) {
      return cues.delete(id);
    },
    listCues() {
      return Object.freeze(
        [...cues.values()].sort((a, b) => a.startFrame - b.startFrame),
      );
    },
    registerStyle(style) {
      styles.set(style.id, style);
    },
    listStyles() {
      return Object.freeze([...styles.values()]);
    },
    exportText(format, fps) {
      const sorted = this.listCues();
      if (format === "vtt") {
        const body = sorted
          .map(
            (c) =>
              `${framesToTs(c.startFrame, fps).replace(",", ".")} --> ${framesToTs(c.endFrame, fps).replace(",", ".")}\n${c.text}`,
          )
          .join("\n\n");
        return `WEBVTT\n\n${body}`;
      }
      // srt / ttml simplified as SRT body for V1
      return sorted
        .map(
          (c, i) =>
            `${i + 1}\n${framesToTs(c.startFrame, fps)} --> ${framesToTs(c.endFrame, fps)}\n${c.text}`,
        )
        .join("\n\n");
    },
    clear() {
      cues.clear();
      styles.clear();
    },
  };
}
