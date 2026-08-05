import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { CollaborationFoundation } from "../../collaboration/collaboration-foundation.js";
import type { MediaEngine } from "../../media-engine/media-engine.js";
import type { ProjectAssetFoundation } from "../../project-asset-foundation/foundation.js";
import type { DeliverablePackageDescriptor } from "../types.js";

export interface GeneratePackageInput {
  readonly id?: string;
  readonly projectId: string;
  readonly runId: string;
  readonly mediaIds: readonly string[];
  readonly reviewSessionId?: string;
  readonly approvalId?: string;
  readonly validationResults: Readonly<
    Record<string, { ok: boolean; issues: readonly string[] }>
  >;
  readonly ready: boolean;
}

export interface DeliverablePackageStore {
  generate(input: GeneratePackageInput): DeliverablePackageDescriptor;
  get(id: string): DeliverablePackageDescriptor | undefined;
  list(filter?: { projectId?: string }): readonly DeliverablePackageDescriptor[];
  clear(): void;
}

/**
 * Deliverable Package generator — logical manifest only (no zip / ffmpeg).
 */
export function createDeliverablePackageStore(deps: {
  events: EventBus;
  foundation: ProjectAssetFoundation;
  mediaEngine: MediaEngine;
  collaboration: CollaborationFoundation;
}): DeliverablePackageStore {
  const { events, foundation, mediaEngine, collaboration } = deps;
  const packages = new Map<string, DeliverablePackageDescriptor>();
  let seq = 0;

  return {
    generate(input) {
      if (!foundation.projects.has(input.projectId)) {
        throw new Error(`Project not found: ${input.projectId}`);
      }

      const assets = foundation.assets
        .list({ projectId: input.projectId, status: "active" })
        .map((a) => {
          const latest = foundation.versions.latest(a.id);
          return Object.freeze({
            assetId: a.id,
            name: a.name,
            kind: a.kind,
            ...(latest !== undefined
              ? { versionId: latest.id, revision: latest.revision }
              : {}),
          });
        });

      const media = input.mediaIds.map((mediaId) => {
        const m = mediaEngine.media.get(mediaId);
        if (!m) {
          throw new Error(`Media not found: ${mediaId}`);
        }
        const validation = input.validationResults[mediaId];
        return Object.freeze({
          mediaId: m.id,
          assetId: m.assetId,
          ...(m.formatId !== undefined ? { formatId: m.formatId } : {}),
          ...(m.codecId !== undefined ? { codecId: m.codecId } : {}),
          validationOk: validation?.ok ?? false,
        });
      });

      let approvalState: string | undefined;
      if (input.approvalId !== undefined) {
        approvalState = collaboration.approvals.get(input.approvalId)?.state;
      }

      const id = input.id ?? `pkg_${++seq}`;
      if (packages.has(id)) {
        throw new Error(`Package already exists: ${id}`);
      }

      const descriptor: DeliverablePackageDescriptor = Object.freeze({
        id,
        projectId: input.projectId,
        runId: input.runId,
        createdAt: new Date(),
        assets: Object.freeze(assets),
        media: Object.freeze(media),
        review: Object.freeze({
          ...(input.reviewSessionId !== undefined
            ? { sessionId: input.reviewSessionId }
            : {}),
          ...(input.approvalId !== undefined
            ? { approvalId: input.approvalId }
            : {}),
          ...(approvalState !== undefined ? { approvalState } : {}),
          ready: input.ready,
        }),
        manifestVersion: "1.0.0",
      });

      packages.set(id, descriptor);
      events.publish("creator-e2e.package.generated", {
        packageId: id,
        projectId: input.projectId,
        runId: input.runId,
        assetCount: assets.length,
        mediaCount: media.length,
      });
      return descriptor;
    },

    get(id) {
      return packages.get(id);
    },

    list(filter) {
      let items = [...packages.values()];
      if (filter?.projectId) {
        items = items.filter((p) => p.projectId === filter.projectId);
      }
      return Object.freeze(items);
    },

    clear() {
      packages.clear();
    },
  };
}
