import type { ResolutionProfile } from "../types.js";

export interface RegisterResolutionInput {
  readonly id: string;
  readonly name: string;
  readonly width: number;
  readonly height: number;
  readonly label?: string;
}

export interface ResolutionManager {
  register(input: RegisterResolutionInput): ResolutionProfile;
  get(id: string): ResolutionProfile | undefined;
  list(): readonly ResolutionProfile[];
  has(id: string): boolean;
  normalize(width: number, height: number): {
    width: number;
    height: number;
    nearest?: ResolutionProfile;
  };
  compare(
    a: { width: number; height: number },
    b: { width: number; height: number },
  ): -1 | 0 | 1;
  matchesProfile(
    width: number,
    height: number,
    profileId: string,
    tolerance?: number,
  ): boolean;
  size(): number;
  clear(): void;
  seedDefaults(): void;
}

const DEFAULT_PROFILES: RegisterResolutionInput[] = [
  { id: "res-480p", name: "480p", width: 854, height: 480, label: "SD" },
  { id: "res-720p", name: "720p", width: 1280, height: 720, label: "HD" },
  { id: "res-1080p", name: "1080p", width: 1920, height: 1080, label: "FHD" },
  { id: "res-1440p", name: "1440p", width: 2560, height: 1440, label: "QHD" },
  { id: "res-4k", name: "4K UHD", width: 3840, height: 2160, label: "UHD" },
  {
    id: "res-proxy-540",
    name: "Proxy 540p",
    width: 960,
    height: 540,
    label: "Proxy",
  },
];

function pixelCount(width: number, height: number): number {
  return width * height;
}

/**
 * Resolution Manager — normalize/compare resolution profiles (logical only).
 */
export function createResolutionManager(): ResolutionManager {
  const profiles = new Map<string, ResolutionProfile>();

  return {
    register(input) {
      if (profiles.has(input.id)) {
        throw new Error(`Resolution profile already registered: ${input.id}`);
      }
      if (input.width <= 0 || input.height <= 0) {
        throw new Error("Resolution width/height must be positive");
      }
      const record: ResolutionProfile = Object.freeze({
        id: input.id,
        name: input.name,
        width: input.width,
        height: input.height,
        ...(input.label !== undefined ? { label: input.label } : {}),
      });
      profiles.set(record.id, record);
      return record;
    },

    get(id) {
      return profiles.get(id);
    },

    list() {
      return Object.freeze([...profiles.values()]);
    },

    has(id) {
      return profiles.has(id);
    },

    normalize(width, height) {
      const w = Math.max(1, Math.round(width));
      const h = Math.max(1, Math.round(height));
      let nearest: ResolutionProfile | undefined;
      let bestDist = Number.POSITIVE_INFINITY;
      for (const profile of profiles.values()) {
        const dist =
          Math.abs(profile.width - w) + Math.abs(profile.height - h);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = profile;
        }
      }
      return {
        width: w,
        height: h,
        ...(nearest !== undefined ? { nearest } : {}),
      };
    },

    compare(a, b) {
      const pa = pixelCount(a.width, a.height);
      const pb = pixelCount(b.width, b.height);
      if (pa < pb) return -1;
      if (pa > pb) return 1;
      return 0;
    },

    matchesProfile(width, height, profileId, tolerance = 0) {
      const profile = profiles.get(profileId);
      if (!profile) {
        return false;
      }
      return (
        Math.abs(profile.width - width) <= tolerance &&
        Math.abs(profile.height - height) <= tolerance
      );
    },

    size() {
      return profiles.size;
    },

    clear() {
      profiles.clear();
    },

    seedDefaults() {
      for (const input of DEFAULT_PROFILES) {
        if (!profiles.has(input.id)) {
          this.register(input);
        }
      }
    },
  };
}
