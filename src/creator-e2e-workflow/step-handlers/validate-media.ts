import type { StepHandler } from "./step-context.js";

/** Step 3 — Validate Media via Media Engine validation. */
export const handleValidateMedia: StepHandler = (ctx, deps) => {
  const { mediaEngine } = deps;

  if (ctx.mediaIds.length === 0) {
    return { kind: "failed", error: "No media to validate" };
  }

  let allOk = true;
  for (const mediaId of ctx.mediaIds) {
    const result = mediaEngine.validation.validate(mediaId, {
      requireFormat: true,
    });
    ctx.validationResults[mediaId] = {
      ok: result.ok,
      issues: result.issues.map((i) => `${i.code}: ${i.message}`),
    };
    if (!result.ok) allOk = false;
  }

  ctx.validationOk = allOk;

  if (!allOk) {
    const reason = "One or more media items failed validation";
    if (ctx.input.blockOnValidationFailure !== false) {
      return { kind: "blocked", reason };
    }
    return { kind: "failed", error: reason };
  }

  return {
    kind: "ok",
    output: {
      validationOk: true,
      mediaCount: ctx.mediaIds.length,
    },
  };
};
