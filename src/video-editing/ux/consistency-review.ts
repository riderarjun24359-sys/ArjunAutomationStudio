import {
  VIDEO_EDITING_COMMAND_IDS,
  VIDEO_EDITING_PANEL_IDS,
  VIDEO_EDITING_SERVICE_IDS,
} from "../types.js";

export interface ConsistencyFinding {
  readonly id: string;
  readonly ok: boolean;
  readonly area: "command" | "panel" | "service" | "event" | "naming";
  readonly message: string;
}

export interface ConsistencyReport {
  readonly ok: boolean;
  readonly findings: readonly ConsistencyFinding[];
  readonly checkedAt: Date;
}

const EXPECTED_EVENT_PREFIX = "video-editing.";

const KNOWN_EVENTS = [
  "video-editing.booted",
  "video-editing.shutdown",
  "video-editing.session.opened",
  "video-editing.session.closed",
  "video-editing.playhead.changed",
  "video-editing.selection.changed",
  "video-editing.zoom.changed",
  "video-editing.clip.placed",
  "video-editing.autosaved",
  "video-editing.dirty.changed",
  "video-editing.recovery.checkpoint",
  "video-editing.recovery.restored",
  "video-editing.proxy.ready",
  "video-editing.cache.job",
  "video-editing.cache.put",
  "video-editing.cache.evicted",
  "video-editing.asset.load",
  "video-editing.edit.error",
  "video-editing.log",
  "video-editing.crash.captured",
  "video-editing.feedback.submitted",
  "video-editing.autosave.failed",
] as const;

/**
 * UX consistency review — command naming, panel IDs, event names, service IDs.
 */
export interface UxConsistencyReview {
  review(): ConsistencyReport;
  expectedCommandIds(): readonly string[];
  expectedPanelIds(): readonly string[];
  expectedServiceIds(): readonly string[];
  expectedEvents(): readonly string[];
}

export function createUxConsistencyReview(): UxConsistencyReview {
  return {
    expectedCommandIds() {
      return Object.freeze(Object.values(VIDEO_EDITING_COMMAND_IDS));
    },
    expectedPanelIds() {
      return Object.freeze(Object.values(VIDEO_EDITING_PANEL_IDS));
    },
    expectedServiceIds() {
      return Object.freeze(Object.values(VIDEO_EDITING_SERVICE_IDS));
    },
    expectedEvents() {
      return Object.freeze([...KNOWN_EVENTS]);
    },

    review() {
      const findings: ConsistencyFinding[] = [];
      const checkedAt = new Date();
      let n = 0;

      function check(
        area: ConsistencyFinding["area"],
        ok: boolean,
        message: string,
      ): void {
        findings.push(
          Object.freeze({
            id: `ux-${++n}`,
            ok,
            area,
            message,
          }),
        );
      }

      for (const id of Object.values(VIDEO_EDITING_COMMAND_IDS)) {
        check(
          "command",
          id.startsWith("video-editing."),
          `command id prefix: ${id}`,
        );
        check(
          "naming",
          !id.includes("_") && id === id.toLowerCase(),
          `command id kebab-case: ${id}`,
        );
      }

      for (const id of Object.values(VIDEO_EDITING_PANEL_IDS)) {
        check(
          "panel",
          id.startsWith("panel."),
          `panel id prefix: ${id}`,
        );
      }

      for (const id of Object.values(VIDEO_EDITING_SERVICE_IDS)) {
        check(
          "service",
          id.startsWith("video-editing."),
          `service id prefix: ${id}`,
        );
      }

      for (const ev of KNOWN_EVENTS) {
        check(
          "event",
          ev.startsWith(EXPECTED_EVENT_PREFIX),
          `event name prefix: ${ev}`,
        );
      }

      // Duplicate detection
      const cmds = Object.values(VIDEO_EDITING_COMMAND_IDS);
      check(
        "command",
        new Set(cmds).size === cmds.length,
        "command ids unique",
      );
      const panels = Object.values(VIDEO_EDITING_PANEL_IDS);
      check(
        "panel",
        new Set(panels).size === panels.length,
        "panel ids unique",
      );

      const ok = findings.every((f) => f.ok);
      return Object.freeze({
        ok,
        findings: Object.freeze(findings),
        checkedAt,
      });
    },
  };
}
