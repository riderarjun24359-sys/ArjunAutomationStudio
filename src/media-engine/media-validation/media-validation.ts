import type { CodecRegistry } from "../codec-registry/codec-registry.js";
import type { FormatRegistry } from "../format-registry/format-registry.js";
import type { MediaRegistry } from "../media-registry/media-registry.js";
import type { ResolutionManager } from "../resolution-manager/resolution-manager.js";
import type { ValidationIssue, ValidationResult } from "../types.js";

export interface MediaValidationOptions {
  readonly requireFormat?: boolean;
  readonly requireCodec?: boolean;
  readonly minWidth?: number;
  readonly minHeight?: number;
  readonly allowedFormatIds?: readonly string[];
  readonly allowedCodecIds?: readonly string[];
}

export interface MediaValidation {
  validate(
    mediaId: string,
    options?: MediaValidationOptions,
  ): ValidationResult;
}

export interface MediaValidationDeps {
  mediaRegistry: MediaRegistry;
  formats: FormatRegistry;
  codecs: CodecRegistry;
  resolutions: ResolutionManager;
}

/**
 * Media Validation — format/codec/resolution checks against registries.
 */
export function createMediaValidation(
  deps: MediaValidationDeps,
): MediaValidation {
  const { mediaRegistry, formats, codecs, resolutions } = deps;

  return {
    validate(mediaId, options = {}) {
      const media = mediaRegistry.get(mediaId);
      const checkedAt = new Date();
      if (!media) {
        return Object.freeze({
          mediaId,
          ok: false,
          issues: Object.freeze([
            {
              code: "media.not_found",
              message: `Media not found: ${mediaId}`,
              severity: "error" as const,
            },
          ]),
          checkedAt,
        });
      }

      const issues: ValidationIssue[] = [];
      const requireFormat = options.requireFormat !== false;
      const requireCodec = options.requireCodec === true;

      if (!media.descriptor.uri) {
        issues.push({
          code: "media.uri_missing",
          message: "Media descriptor URI is required",
          severity: "error",
        });
      }

      if (requireFormat) {
        if (!media.formatId) {
          issues.push({
            code: "media.format_missing",
            message: "Format ID is required",
            severity: "error",
          });
        } else if (!formats.has(media.formatId)) {
          issues.push({
            code: "media.format_unknown",
            message: `Unknown format: ${media.formatId}`,
            severity: "error",
          });
        } else {
          const format = formats.get(media.formatId)!;
          if (!format.mediaKinds.includes(media.kind) && media.kind !== "unknown") {
            issues.push({
              code: "media.format_kind_mismatch",
              message: `Format ${media.formatId} does not support kind ${media.kind}`,
              severity: "error",
            });
          }
        }
      }

      if (media.formatId && options.allowedFormatIds) {
        if (!options.allowedFormatIds.includes(media.formatId)) {
          issues.push({
            code: "media.format_not_allowed",
            message: `Format ${media.formatId} is not in the allowed set`,
            severity: "error",
          });
        }
      }

      if (requireCodec || media.codecId) {
        if (!media.codecId) {
          if (requireCodec) {
            issues.push({
              code: "media.codec_missing",
              message: "Codec ID is required",
              severity: "error",
            });
          }
        } else if (!codecs.has(media.codecId)) {
          issues.push({
            code: "media.codec_unknown",
            message: `Unknown codec: ${media.codecId}`,
            severity: "error",
          });
        } else {
          const codec = codecs.get(media.codecId)!;
          if (
            !codec.mediaKinds.includes(media.kind) &&
            media.kind !== "unknown"
          ) {
            issues.push({
              code: "media.codec_kind_mismatch",
              message: `Codec ${media.codecId} does not support kind ${media.kind}`,
              severity: "error",
            });
          }
          if (
            media.formatId &&
            codec.containerFormatIds.length > 0 &&
            !codec.containerFormatIds.includes(media.formatId)
          ) {
            issues.push({
              code: "media.codec_format_mismatch",
              message: `Codec ${media.codecId} is not valid for format ${media.formatId}`,
              severity: "warning",
            });
          }
        }
      }

      if (media.codecId && options.allowedCodecIds) {
        if (!options.allowedCodecIds.includes(media.codecId)) {
          issues.push({
            code: "media.codec_not_allowed",
            message: `Codec ${media.codecId} is not in the allowed set`,
            severity: "error",
          });
        }
      }

      const width = media.descriptor.width;
      const height = media.descriptor.height;
      if (width !== undefined && height !== undefined) {
        if (width <= 0 || height <= 0) {
          issues.push({
            code: "media.resolution_invalid",
            message: "Width and height must be positive",
            severity: "error",
          });
        } else {
          resolutions.normalize(width, height);
          if (
            options.minWidth !== undefined &&
            width < options.minWidth
          ) {
            issues.push({
              code: "media.resolution_too_small",
              message: `Width ${width} is below minimum ${options.minWidth}`,
              severity: "warning",
            });
          }
          if (
            options.minHeight !== undefined &&
            height < options.minHeight
          ) {
            issues.push({
              code: "media.resolution_too_small",
              message: `Height ${height} is below minimum ${options.minHeight}`,
              severity: "warning",
            });
          }
        }
      } else if (media.kind === "video" || media.kind === "image") {
        issues.push({
          code: "media.resolution_missing",
          message: "Width/height recommended for video/image media",
          severity: "warning",
        });
      }

      const hasErrors = issues.some((i) => i.severity === "error");
      return Object.freeze({
        mediaId,
        ok: !hasErrors,
        issues: Object.freeze(issues),
        checkedAt,
      });
    },
  };
}
