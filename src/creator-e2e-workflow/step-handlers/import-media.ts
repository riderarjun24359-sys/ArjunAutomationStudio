import type { AssetKind } from "../../project-asset-foundation/types.js";
import type { StepHandler } from "./step-context.js";

function toAssetKind(
  kind: "video" | "audio" | "image" | "generic" | undefined,
): AssetKind {
  if (kind === "video" || kind === "audio" || kind === "image") return kind;
  return "generic";
}

/** Step 2 — Import Media via Import Queue + Asset/Media registries. */
export const handleImportMedia: StepHandler = (ctx, deps) => {
  const { foundation, mediaEngine } = deps;
  const projectId = ctx.projectId ?? ctx.input.projectId;

  if (!foundation.projects.has(projectId)) {
    return { kind: "failed", error: `Project not found: ${projectId}` };
  }

  if (ctx.input.media.length === 0) {
    return { kind: "failed", error: "At least one media import is required" };
  }

  const importJobIds: string[] = [];
  const assetIds: string[] = [];
  const mediaIds: string[] = [];

  for (const spec of ctx.input.media) {
    const job = foundation.importQueue.enqueue({
      projectId,
      assetId: spec.assetId,
      ...(spec.sourceRef !== undefined ? { sourceRef: spec.sourceRef } : {}),
    });
    foundation.importQueue.start(job.id);

    const asset = foundation.assets.register({
      id: spec.assetId,
      projectId,
      name: spec.name,
      kind: toAssetKind(spec.kind),
    });

    const media = mediaEngine.media.register({
      id: spec.mediaId,
      assetId: asset.id,
      kind: spec.kind === "generic" ? "unknown" : (spec.kind ?? "unknown"),
      ...(spec.formatId !== undefined ? { formatId: spec.formatId } : {}),
      ...(spec.codecId !== undefined ? { codecId: spec.codecId } : {}),
      descriptor: {
        uri: spec.uri,
        ...(spec.width !== undefined ? { width: spec.width } : {}),
        ...(spec.height !== undefined ? { height: spec.height } : {}),
      },
    });

    foundation.importQueue.complete(job.id);
    importJobIds.push(job.id);
    assetIds.push(asset.id);
    mediaIds.push(media.id);
  }

  ctx.assetIds = assetIds;
  ctx.mediaIds = mediaIds;
  ctx.importJobIds = importJobIds;

  return {
    kind: "ok",
    output: {
      assetIds,
      mediaIds,
      importJobIds,
    },
  };
};
