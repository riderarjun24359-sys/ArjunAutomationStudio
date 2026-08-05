/**
 * Shared allow-list for src/ top-level entries.
 * Boundary tests import this once so ALLOWED_TOP_LEVEL cannot drift.
 */
export const ALLOWED_SRC_TOP_LEVEL = Object.freeze(
  new Set([
    "README.md",
    "index.ts",
    "kernel",
    "workspace",
    "project-asset-foundation",
    "media-engine",
    "collaboration",
    "creator-workflow",
    "creator-e2e-workflow",
    "video-editing",
    "audio-editing",
    "design-editing",
    "unified-creative-project",
    "creator-economy",
    "studio-intelligence",
    "creator-experience",
    "olympus",
    "phoenix",
    "v1-production",
  ]),
);
