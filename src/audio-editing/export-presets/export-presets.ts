import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ExportQueue } from "../../project-asset-foundation/export-queue/export-queue.js";
import type { QueueJob } from "../../project-asset-foundation/types.js";
import type { ExportPreset } from "../types.js";

export interface ExportPresetsRegistry {
  list(): readonly ExportPreset[];
  get(id: string): ExportPreset | undefined;
  register(preset: ExportPreset): ExportPreset;
  /**
   * Enqueue delivery via project-asset export queue — no real encode.
   * Format is recorded in targetRef for downstream stubs.
   */
  enqueueExport(input: {
    presetId: string;
    projectId: string;
    timelineId: string;
    jobId?: string;
  }): { job: QueueJob; preset: ExportPreset };
}

const BUILTIN: readonly ExportPreset[] = Object.freeze([
  Object.freeze({
    id: "wav-48k-24",
    name: "WAV 48kHz 24-bit",
    format: "wav" as const,
    sampleRateHz: 48_000,
    bitDepth: 24,
    channels: 2 as const,
  }),
  Object.freeze({
    id: "mp3-320",
    name: "MP3 320kbps",
    format: "mp3" as const,
    sampleRateHz: 44_100,
    bitrateKbps: 320,
    channels: 2 as const,
  }),
  Object.freeze({
    id: "aac-256",
    name: "AAC 256kbps",
    format: "aac" as const,
    sampleRateHz: 48_000,
    bitrateKbps: 256,
    channels: 2 as const,
  }),
  Object.freeze({
    id: "wav-podcast-mono",
    name: "Podcast WAV Mono",
    format: "wav" as const,
    sampleRateHz: 44_100,
    bitDepth: 16,
    channels: 1 as const,
  }),
]);

export function createExportPresetsRegistry(deps: {
  events: EventBus;
  exportQueue: ExportQueue;
  sessionId: () => string;
}): ExportPresetsRegistry {
  const { events, exportQueue, sessionId } = deps;
  const presets = new Map<string, ExportPreset>(
    BUILTIN.map((p) => [p.id, p]),
  );

  return {
    list() {
      return Object.freeze([...presets.values()]);
    },

    get(id) {
      return presets.get(id);
    },

    register(preset) {
      if (presets.has(preset.id)) {
        throw new Error(`Export preset already exists: ${preset.id}`);
      }
      const frozen = Object.freeze({ ...preset });
      presets.set(frozen.id, frozen);
      events.publish("audio-editing.export-preset.registered", {
        sessionId: sessionId(),
        presetId: frozen.id,
      });
      return frozen;
    },

    enqueueExport(input) {
      const preset = presets.get(input.presetId);
      if (!preset) {
        throw new Error(`Unknown export preset: ${input.presetId}`);
      }
      const targetRef = `audio://${preset.format}/${input.timelineId}?sr=${preset.sampleRateHz}&ch=${preset.channels}`;
      const job = exportQueue.enqueue({
        ...(input.jobId !== undefined ? { id: input.jobId } : {}),
        projectId: input.projectId,
        assetId: `audio-timeline-${input.timelineId}`,
        targetRef,
      });
      events.publish("audio-editing.export.enqueued", {
        sessionId: sessionId(),
        jobId: job.id,
        presetId: preset.id,
        format: preset.format,
      });
      return { job, preset };
    },
  };
}
