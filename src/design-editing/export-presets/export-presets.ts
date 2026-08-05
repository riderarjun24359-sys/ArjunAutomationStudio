import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { ExportQueue } from "../../project-asset-foundation/export-queue/export-queue.js";
import type { QueueJob } from "../../project-asset-foundation/types.js";
import type { DesignDocument } from "../document-model/document-model.js";
import type { ExportFormat, ExportPreset } from "../types.js";

export interface ExportArtifact {
  readonly format: ExportFormat;
  readonly contentType: string;
  /** Real SVG string when format is svg; stub markers for raster/PDF. */
  readonly body: string;
  readonly beta: boolean;
}

export interface ExportPresetsRegistry {
  list(): readonly ExportPreset[];
  get(id: string): ExportPreset | undefined;
  register(preset: ExportPreset): ExportPreset;
  serializeSvg(documentId?: string): string;
  buildArtifact(format: ExportFormat, scale?: number): ExportArtifact;
  enqueueExport(input: {
    presetId: string;
    projectId: string;
    documentId: string;
    jobId?: string;
  }): { job: QueueJob; preset: ExportPreset; artifact: ExportArtifact };
  enqueueBatch(input: {
    presetIds: readonly string[];
    projectId: string;
    documentId: string;
  }): readonly { job: QueueJob; preset: ExportPreset }[];
}

const BUILTIN: readonly ExportPreset[] = Object.freeze([
  Object.freeze({
    id: "png-2x",
    name: "PNG @2x",
    format: "png" as const,
    scale: 2,
    includeArtboards: true,
  }),
  Object.freeze({
    id: "jpg-web",
    name: "JPG Web",
    format: "jpg" as const,
    scale: 1,
    quality: 0.85,
  }),
  Object.freeze({
    id: "svg-vector",
    name: "SVG Vector",
    format: "svg" as const,
    scale: 1,
  }),
  Object.freeze({
    id: "pdf-print",
    name: "PDF Print",
    format: "pdf" as const,
    scale: 1,
    includeArtboards: true,
  }),
]);

function hex(c: { r: number; g: number; b: number; a: number }): string {
  const ch = (n: number) =>
    Math.round(Math.min(1, Math.max(0, n)) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${ch(c.r)}${ch(c.g)}${ch(c.b)}`;
}

export function createExportPresetsRegistry(deps: {
  events: EventBus;
  exportQueue: ExportQueue;
  document: DesignDocument;
  sessionId: () => string;
}): ExportPresetsRegistry {
  const { events, exportQueue, document, sessionId } = deps;
  const presets = new Map<string, ExportPreset>(
    BUILTIN.map((p) => [p.id, p]),
  );

  function serializeSvg(): string {
    const snap = document.exportSnapshot();
    const artboard = snap.artboards[0];
    const w = artboard?.width ?? 1920;
    const h = artboard?.height ?? 1080;
    const parts: string[] = [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`,
    ];
    for (const n of snap.nodes) {
      if (n.id.endsWith("-root") || n.kind === "group") {
        continue;
      }
      if (n.kind === "rect" || n.kind === "component-instance") {
        const fill =
          n.fill && n.fill.type === "solid" ? hex(n.fill.color) : "#cccccc";
        parts.push(
          `<rect id="${n.id}" x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" fill="${fill}" opacity="${n.opacity}"/>`,
        );
      } else if (n.kind === "ellipse") {
        parts.push(
          `<ellipse id="${n.id}" cx="${n.x + n.width / 2}" cy="${n.y + n.height / 2}" rx="${n.width / 2}" ry="${n.height / 2}" fill="#aac"/>`,
        );
      } else if (n.kind === "path" || n.kind === "polygon" || n.kind === "line") {
        const d = (n.points ?? [])
          .map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`)
          .join(" ");
        const close = n.closed ? " Z" : "";
        parts.push(
          `<path id="${n.id}" d="${d}${close}" fill="none" stroke="#222" stroke-width="${n.stroke?.width ?? 1}"/>`,
        );
      } else if (n.kind === "text") {
        parts.push(
          `<text id="${n.id}" x="${n.x}" y="${n.y + (n.fontSize ?? 24)}" font-size="${n.fontSize ?? 24}" font-family="${n.fontFamily ?? "sans-serif"}">${escapeXml(n.text ?? "")}</text>`,
        );
      }
    }
    parts.push(`</svg>`);
    return parts.join("\n");
  }

  function buildArtifact(format: ExportFormat, scale = 1): ExportArtifact {
    if (format === "svg") {
      return Object.freeze({
        format,
        contentType: "image/svg+xml",
        body: serializeSvg(),
        beta: false,
      });
    }
    // Raster/PDF: stub serializers with valid lifecycle markers (documented beta)
    const snap = document.exportSnapshot();
    return Object.freeze({
      format,
      contentType:
        format === "png"
          ? "image/png"
          : format === "jpg"
            ? "image/jpeg"
            : "application/pdf",
      body: `stub://${format}?document=${snap.documentId}&scale=${scale}&nodes=${snap.nodes.length}`,
      beta: true,
    });
  }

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
      events.publish("design-editing.export-preset.registered", {
        sessionId: sessionId(),
        presetId: frozen.id,
      });
      return frozen;
    },

    serializeSvg() {
      return serializeSvg();
    },

    buildArtifact,

    enqueueExport(input) {
      const preset = presets.get(input.presetId);
      if (!preset) {
        throw new Error(`Unknown export preset: ${input.presetId}`);
      }
      const artifact = buildArtifact(preset.format, preset.scale);
      const targetRef = `design://${preset.format}/${input.documentId}?scale=${preset.scale}`;
      const job = exportQueue.enqueue({
        ...(input.jobId !== undefined ? { id: input.jobId } : {}),
        projectId: input.projectId,
        assetId: `design-document-${input.documentId}`,
        targetRef,
      });
      events.publish("design-editing.export.enqueued", {
        sessionId: sessionId(),
        jobId: job.id,
        presetId: preset.id,
        format: preset.format,
      });
      return { job, preset, artifact };
    },

    enqueueBatch(input) {
      return Object.freeze(
        input.presetIds.map((presetId, i) => {
          const { job, preset } = this.enqueueExport({
            presetId,
            projectId: input.projectId,
            documentId: input.documentId,
            jobId: `batch-${input.documentId}-${i}-${presetId}`,
          });
          return { job, preset };
        }),
      );
    },
  };
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
