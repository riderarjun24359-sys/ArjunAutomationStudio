import type { FormatRecord, MediaKind } from "../types.js";

export interface RegisterFormatInput {
  readonly id: string;
  readonly name: string;
  readonly extensions: readonly string[];
  readonly mediaKinds: readonly MediaKind[];
  readonly mimeTypes?: readonly string[];
}

export interface FormatRegistry {
  register(input: RegisterFormatInput): FormatRecord;
  get(id: string): FormatRecord | undefined;
  list(filter?: { mediaKind?: MediaKind }): readonly FormatRecord[];
  has(id: string): boolean;
  findByExtension(ext: string): FormatRecord | undefined;
  size(): number;
  clear(): void;
  seedDefaults(): void;
}

const DEFAULT_FORMATS: RegisterFormatInput[] = [
  {
    id: "fmt-mp4",
    name: "MP4",
    extensions: ["mp4", "m4v"],
    mediaKinds: ["video"],
    mimeTypes: ["video/mp4"],
  },
  {
    id: "fmt-mov",
    name: "QuickTime MOV",
    extensions: ["mov"],
    mediaKinds: ["video"],
    mimeTypes: ["video/quicktime"],
  },
  {
    id: "fmt-mkv",
    name: "Matroska",
    extensions: ["mkv"],
    mediaKinds: ["video"],
    mimeTypes: ["video/x-matroska"],
  },
  {
    id: "fmt-wav",
    name: "WAV",
    extensions: ["wav"],
    mediaKinds: ["audio"],
    mimeTypes: ["audio/wav"],
  },
  {
    id: "fmt-mp3",
    name: "MP3",
    extensions: ["mp3"],
    mediaKinds: ["audio"],
    mimeTypes: ["audio/mpeg"],
  },
  {
    id: "fmt-aac",
    name: "AAC",
    extensions: ["aac", "m4a"],
    mediaKinds: ["audio"],
    mimeTypes: ["audio/aac", "audio/mp4"],
  },
  {
    id: "fmt-png",
    name: "PNG",
    extensions: ["png"],
    mediaKinds: ["image"],
    mimeTypes: ["image/png"],
  },
  {
    id: "fmt-jpeg",
    name: "JPEG",
    extensions: ["jpg", "jpeg"],
    mediaKinds: ["image"],
    mimeTypes: ["image/jpeg"],
  },
  {
    id: "fmt-exr",
    name: "OpenEXR",
    extensions: ["exr"],
    mediaKinds: ["image"],
    mimeTypes: ["image/x-exr"],
  },
];

/**
 * Format Registry — data-driven catalog of known media containers/formats.
 */
export function createFormatRegistry(): FormatRegistry {
  const formats = new Map<string, FormatRecord>();

  return {
    register(input) {
      if (formats.has(input.id)) {
        throw new Error(`Format already registered: ${input.id}`);
      }
      const record: FormatRecord = Object.freeze({
        id: input.id,
        name: input.name,
        extensions: Object.freeze(
          input.extensions.map((e) => e.toLowerCase().replace(/^\./, "")),
        ),
        mediaKinds: Object.freeze([...input.mediaKinds]),
        mimeTypes: Object.freeze([...(input.mimeTypes ?? [])]),
      });
      formats.set(record.id, record);
      return record;
    },

    get(id) {
      return formats.get(id);
    },

    list(filter) {
      let items = [...formats.values()];
      if (filter?.mediaKind) {
        items = items.filter((f) => f.mediaKinds.includes(filter.mediaKind!));
      }
      return Object.freeze(items);
    },

    has(id) {
      return formats.has(id);
    },

    findByExtension(ext) {
      const normalized = ext.toLowerCase().replace(/^\./, "");
      return [...formats.values()].find((f) =>
        f.extensions.includes(normalized),
      );
    },

    size() {
      return formats.size;
    },

    clear() {
      formats.clear();
    },

    seedDefaults() {
      for (const input of DEFAULT_FORMATS) {
        if (!formats.has(input.id)) {
          this.register(input);
        }
      }
    },
  };
}
