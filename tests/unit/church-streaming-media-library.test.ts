import { afterEach, describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);
const { MediaLibrary } = require("../../apps/church-streaming/electron/media-library.cjs") as {
  MediaLibrary: new (root: string) => {
    list: () => Array<Record<string, unknown>>;
    importFile: (source: string, metadata?: Record<string, unknown>) => Promise<Record<string, unknown>>;
    update: (id: string, metadata: Record<string, unknown>) => Record<string, unknown>;
    remove: (id: string) => boolean;
  };
};
const directories: string[] = [];
function setup() {
  const root = mkdtempSync(path.join(tmpdir(), "church-media-library-"));
  directories.push(root);
  const sourceDir = path.join(root, "source");
  mkdirSync(sourceDir);
  return { library: new MediaLibrary(path.join(root, "app-data")), sourceDir };
}
afterEach(() => { for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true }); });

describe("local worship media library", () => {
  it("copies media into app storage and persists metadata, tags and checksum", async () => {
    const { library, sourceDir } = setup();
    const source = path.join(sourceDir, "worship-song.mp3");
    writeFileSync(source, Buffer.from("audio-content"));
    const item = await library.importFile(source, { category: "Worship songs", tags: ["Telugu", "Sunday"], license: "CC BY 4.0", attribution: "Church choir" });
    expect(item).toMatchObject({ name: "worship-song", category: "Worship songs", tags: ["Telugu", "Sunday"], license: "CC BY 4.0", attribution: "Church choir", extension: ".mp3" });
    expect(String(item.checksum)).toMatch(/^[a-f0-9]{64}$/);
    expect(library.list()).toHaveLength(1);
    expect(readFileSync(path.join(path.dirname(source), "..", "app-data", "media", `${item.id}.mp3`))).toEqual(Buffer.from("audio-content"));
  });

  it("detects duplicate content without creating a second stored copy", async () => {
    const { library, sourceDir } = setup();
    const first = path.join(sourceDir, "first.wav");
    const second = path.join(sourceDir, "second.wav");
    writeFileSync(first, "same audio"); writeFileSync(second, "same audio");
    const [imported, duplicate] = await Promise.all([library.importFile(first), library.importFile(second)]);
    expect(duplicate.duplicate).toBe(true);
    expect(duplicate.id).toBe(imported.id);
    expect(library.list()).toHaveLength(1);
  });

  it("updates metadata and removes the managed local copy", async () => {
    const { library, sourceDir } = setup();
    const source = path.join(sourceDir, "slides.pdf");
    writeFileSync(source, "pdf");
    const item = await library.importFile(source);
    expect(library.update(String(item.id), { name: "Sunday slides", tags: ["Bible", "Sunday"] })).toMatchObject({ name: "Sunday slides", tags: ["Bible", "Sunday"] });
    expect(library.remove(String(item.id))).toBe(true);
    expect(library.list()).toEqual([]);
  });

  it("rejects unsupported extensions, empty files and invalid metadata", async () => {
    const { library, sourceDir } = setup();
    const executable = path.join(sourceDir, "payload.exe");
    const empty = path.join(sourceDir, "empty.mp3");
    const valid = path.join(sourceDir, "song.mp3");
    writeFileSync(executable, "no"); writeFileSync(empty, ""); writeFileSync(valid, "ok");
    await expect(library.importFile(executable)).rejects.toThrow(/file type/i);
    await expect(library.importFile(empty)).rejects.toThrow(/empty/i);
    await expect(library.importFile(valid, { license: "x".repeat(161) })).rejects.toThrow(/license/i);
    expect(library.list()).toHaveLength(0);
  });
});
