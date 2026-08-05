import type { StepHandler } from "./step-context.js";

/** Step 4 — Organize Assets via folders, tags, versions. */
export const handleOrganizeAssets: StepHandler = (ctx, deps) => {
  const { foundation } = deps;
  const projectId = ctx.projectId ?? ctx.input.projectId;

  if (ctx.assetIds.length === 0) {
    return { kind: "failed", error: "No assets to organize" };
  }

  const folderId = `${projectId}-media`;
  if (!foundation.folders.has(folderId)) {
    foundation.folders.create({
      id: folderId,
      projectId,
      name: ctx.input.organizeFolderName ?? "Media",
    });
  }
  ctx.folderId = folderId;

  const tags = ctx.input.tags ?? ["imported", "workflow"];
  const versionIds: string[] = [];

  for (const assetId of ctx.assetIds) {
    foundation.assets.update(assetId, { folderId });
    for (const tag of tags) {
      foundation.tags.add(assetId, tag);
    }
    const version = foundation.versions.record({
      assetId,
      label: "organized",
      note: "Organized by creator e2e workflow",
      ...(ctx.input.ownerId !== undefined
        ? { createdBy: ctx.input.ownerId }
        : {}),
    });
    versionIds.push(version.id);
  }

  return {
    kind: "ok",
    output: { folderId, versionIds, tags: [...tags] },
  };
};
