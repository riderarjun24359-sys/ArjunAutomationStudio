import type { EventBus } from "../../kernel/event-bus/event-bus.js";

export interface RecordingChunk {
  readonly index: number;
  readonly startMs: number;
  readonly durationMs: number;
  /** Stub PCM peak samples (0..1) — no native mic I/O */
  readonly peaks: readonly number[];
}

export interface RecordingSession {
  readonly id: string;
  readonly trackId: string;
  readonly deviceId: string;
  readonly startedAt: Date;
  readonly sampleRateHz: number;
  readonly status: "armed" | "recording" | "stopped";
  readonly chunks: readonly RecordingChunk[];
  readonly durationMs: number;
}

export interface RecordingEngine {
  /** Stub device list — no native audio I/O required */
  listDevices(): readonly { id: string; name: string }[];
  arm(trackId: string, deviceId?: string): RecordingSession;
  start(sessionId: string): RecordingSession;
  /** Append a logical buffer chunk (stub mic capture). */
  appendChunk(
    sessionId: string,
    peaks: readonly number[],
    durationMs: number,
  ): RecordingSession;
  stop(sessionId: string): RecordingSession;
  get(sessionId: string): RecordingSession | undefined;
  list(): readonly RecordingSession[];
  clear(): void;
}

/**
 * Logical recording session capture — buffer/chunks as data.
 * Mic device is stubbed; no native audio I/O.
 */
export function createRecordingEngine(deps: {
  events: EventBus;
  sessionId: () => string;
}): RecordingEngine {
  const { events, sessionId } = deps;
  const sessions = new Map<string, RecordingSession>();
  let seq = 0;

  const devices = Object.freeze([
    Object.freeze({ id: "stub-mic-1", name: "Stub Microphone 1" }),
    Object.freeze({ id: "stub-mic-2", name: "Stub Microphone 2" }),
  ]);

  function freeze(s: RecordingSession): RecordingSession {
    return Object.freeze({
      ...s,
      chunks: Object.freeze([...s.chunks]),
    });
  }

  return {
    listDevices() {
      return devices;
    },

    arm(trackId, deviceId = "stub-mic-1") {
      if (!devices.some((d) => d.id === deviceId)) {
        throw new Error(`Unknown recording device: ${deviceId}`);
      }
      const id = `rec-${++seq}`;
      const session = freeze({
        id,
        trackId,
        deviceId,
        startedAt: new Date(),
        sampleRateHz: 48_000,
        status: "armed",
        chunks: [],
        durationMs: 0,
      });
      sessions.set(id, session);
      events.publish("audio-editing.recording.armed", {
        sessionId: sessionId(),
        recordingId: id,
        trackId,
        deviceId,
      });
      return session;
    },

    start(recordingId) {
      const current = sessions.get(recordingId);
      if (!current) {
        throw new Error(`Recording session not found: ${recordingId}`);
      }
      if (current.status === "recording") {
        return current;
      }
      const next = freeze({
        ...current,
        status: "recording",
        startedAt: new Date(),
      });
      sessions.set(recordingId, next);
      events.publish("audio-editing.recording.started", {
        sessionId: sessionId(),
        recordingId,
      });
      return next;
    },

    appendChunk(recordingId, peaks, durationMs) {
      const current = sessions.get(recordingId);
      if (!current) {
        throw new Error(`Recording session not found: ${recordingId}`);
      }
      if (current.status !== "recording") {
        throw new Error(`Recording is not active: ${recordingId}`);
      }
      if (durationMs <= 0) {
        throw new Error("Chunk duration must be > 0");
      }
      const chunk: RecordingChunk = Object.freeze({
        index: current.chunks.length,
        startMs: current.durationMs,
        durationMs,
        peaks: Object.freeze([...peaks]),
      });
      const next = freeze({
        ...current,
        chunks: [...current.chunks, chunk],
        durationMs: current.durationMs + durationMs,
      });
      sessions.set(recordingId, next);
      events.publish("audio-editing.recording.chunk", {
        sessionId: sessionId(),
        recordingId,
        chunkIndex: chunk.index,
        durationMs: next.durationMs,
      });
      return next;
    },

    stop(recordingId) {
      const current = sessions.get(recordingId);
      if (!current) {
        throw new Error(`Recording session not found: ${recordingId}`);
      }
      const next = freeze({ ...current, status: "stopped" });
      sessions.set(recordingId, next);
      events.publish("audio-editing.recording.stopped", {
        sessionId: sessionId(),
        recordingId,
        durationMs: next.durationMs,
        chunkCount: next.chunks.length,
      });
      return next;
    },

    get(recordingId) {
      return sessions.get(recordingId);
    },

    list() {
      return Object.freeze([...sessions.values()]);
    },

    clear() {
      sessions.clear();
    },
  };
}
