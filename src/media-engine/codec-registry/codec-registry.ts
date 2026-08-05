import type { CodecRecord, MediaKind } from "../types.js";

export interface RegisterCodecInput {
  readonly id: string;
  readonly name: string;
  readonly mediaKinds: readonly MediaKind[];
  readonly containerFormatIds?: readonly string[];
}

export interface CodecRegistry {
  register(input: RegisterCodecInput): CodecRecord;
  get(id: string): CodecRecord | undefined;
  list(filter?: {
    mediaKind?: MediaKind;
    formatId?: string;
  }): readonly CodecRecord[];
  has(id: string): boolean;
  size(): number;
  clear(): void;
  seedDefaults(): void;
}

const DEFAULT_CODECS: RegisterCodecInput[] = [
  {
    id: "codec-h264",
    name: "H.264 / AVC",
    mediaKinds: ["video"],
    containerFormatIds: ["fmt-mp4", "fmt-mov", "fmt-mkv"],
  },
  {
    id: "codec-h265",
    name: "H.265 / HEVC",
    mediaKinds: ["video"],
    containerFormatIds: ["fmt-mp4", "fmt-mov", "fmt-mkv"],
  },
  {
    id: "codec-prores",
    name: "Apple ProRes",
    mediaKinds: ["video"],
    containerFormatIds: ["fmt-mov"],
  },
  {
    id: "codec-pcm",
    name: "PCM",
    mediaKinds: ["audio"],
    containerFormatIds: ["fmt-wav"],
  },
  {
    id: "codec-aac",
    name: "AAC",
    mediaKinds: ["audio"],
    containerFormatIds: ["fmt-mp4", "fmt-aac", "fmt-mov"],
  },
  {
    id: "codec-mp3",
    name: "MP3",
    mediaKinds: ["audio"],
    containerFormatIds: ["fmt-mp3"],
  },
  {
    id: "codec-png",
    name: "PNG",
    mediaKinds: ["image"],
    containerFormatIds: ["fmt-png"],
  },
  {
    id: "codec-jpeg",
    name: "JPEG",
    mediaKinds: ["image"],
    containerFormatIds: ["fmt-jpeg"],
  },
];

/**
 * Codec Registry — data-driven catalog of known codecs (no native bindings).
 */
export function createCodecRegistry(): CodecRegistry {
  const codecs = new Map<string, CodecRecord>();

  return {
    register(input) {
      if (codecs.has(input.id)) {
        throw new Error(`Codec already registered: ${input.id}`);
      }
      const record: CodecRecord = Object.freeze({
        id: input.id,
        name: input.name,
        mediaKinds: Object.freeze([...input.mediaKinds]),
        containerFormatIds: Object.freeze([
          ...(input.containerFormatIds ?? []),
        ]),
      });
      codecs.set(record.id, record);
      return record;
    },

    get(id) {
      return codecs.get(id);
    },

    list(filter) {
      let items = [...codecs.values()];
      if (filter?.mediaKind) {
        items = items.filter((c) => c.mediaKinds.includes(filter.mediaKind!));
      }
      if (filter?.formatId) {
        items = items.filter((c) =>
          c.containerFormatIds.includes(filter.formatId!),
        );
      }
      return Object.freeze(items);
    },

    has(id) {
      return codecs.has(id);
    },

    size() {
      return codecs.size;
    },

    clear() {
      codecs.clear();
    },

    seedDefaults() {
      for (const input of DEFAULT_CODECS) {
        if (!codecs.has(input.id)) {
          this.register(input);
        }
      }
    },
  };
}
