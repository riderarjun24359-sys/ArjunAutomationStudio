const fs = require("node:fs");
const path = require("node:path");
const { createHash, randomUUID } = require("node:crypto");

const ALLOWED_EXTENSIONS = new Set([
  ".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg",
  ".mp4", ".mov", ".mkv", ".webm",
  ".png", ".jpg", ".jpeg", ".webp", ".gif",
  ".pdf", ".ppt", ".pptx",
]);
const MAX_FILE_BYTES = 2 * 1024 * 1024 * 1024;
const MAX_ITEMS = 10000;

function safeText(value, max, label) {
  if (typeof value !== "string" || value.length > max) throw new Error(`Invalid ${label}.`);
  return value.trim();
}

class MediaLibrary {
  constructor(rootDirectory) {
    this.root = path.resolve(rootDirectory);
    this.mediaDirectory = path.join(this.root, "media");
    this.manifestPath = path.join(this.root, "library.json");
    fs.mkdirSync(this.mediaDirectory, { recursive: true });
    this.items = this.readManifest();
    this.importQueue = Promise.resolve();
  }

  readManifest() {
    if (!fs.existsSync(this.manifestPath)) return [];
    const parsed = JSON.parse(fs.readFileSync(this.manifestPath, "utf8"));
    if (!Array.isArray(parsed) || parsed.length > MAX_ITEMS) throw new Error("Media library manifest is invalid.");
    return parsed;
  }

  persist() {
    const temporary = this.manifestPath + ".tmp";
    fs.writeFileSync(temporary, JSON.stringify(this.items, null, 2), { mode: 0o600 });
    fs.renameSync(temporary, this.manifestPath);
  }

  list() {
    return this.items.map(({ id, name, category, tags, license, attribution, size, checksum, extension, importedAt }) => ({
      id, name, category, tags, license, attribution, size, checksum, extension, importedAt,
    }));
  }

  importFile(sourcePath, metadata = {}) {
    const operation = () => this.importFileUnlocked(sourcePath, metadata);
    const result = this.importQueue.then(operation, operation);
    this.importQueue = result.then(() => undefined, () => undefined);
    return result;
  }

  async importFileUnlocked(sourcePath, metadata = {}) {
    const source = path.resolve(sourcePath);
    const sourceStat = fs.statSync(source);
    if (!sourceStat.isFile() || sourceStat.size <= 0 || sourceStat.size > MAX_FILE_BYTES) throw new Error("File is empty or exceeds the 2 GB limit.");
    const extension = path.extname(source).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(extension)) throw new Error("This file type is not supported by the media library.");
    if (this.items.length >= MAX_ITEMS) throw new Error("Media library item limit reached.");
    const id = randomUUID();
    const stagingPath = path.join(this.mediaDirectory, id + ".part");
    const destination = path.join(this.mediaDirectory, id + extension);
    try {
      await fs.promises.copyFile(source, stagingPath, fs.constants.COPYFILE_EXCL);
      const storedStat = await fs.promises.stat(stagingPath);
      if (storedStat.size <= 0 || storedStat.size > MAX_FILE_BYTES) throw new Error("Copied media is empty or exceeds the 2 GB limit.");
      const hash = createHash("sha256");
      for await (const chunk of fs.createReadStream(stagingPath)) hash.update(chunk);
      const checksum = hash.digest("hex");
      const duplicate = this.items.find((item) => item.checksum === checksum);
      if (duplicate) {
        await fs.promises.rm(stagingPath, { force: true });
        return { ...this.publicItem(duplicate), duplicate: true };
      }
      const name = safeText(metadata.name ?? path.basename(source, extension), 160, "media name");
      const category = safeText(metadata.category ?? "uncategorized", 40, "category");
      const tags = Array.isArray(metadata.tags) ? [...new Set(metadata.tags.map((tag) => safeText(tag, 40, "tag")).filter(Boolean))].slice(0, 30) : [];
      const license = safeText(metadata.license ?? "unknown", 160, "license");
      const attribution = safeText(metadata.attribution ?? "", 500, "attribution");
      await fs.promises.rename(stagingPath, destination);
      const item = { id, name, category, tags, license, attribution, size: storedStat.size, checksum, extension, storedName: id + extension, importedAt: new Date().toISOString() };
      this.items.push(item);
      try { this.persist(); } catch (error) { this.items.pop(); throw error; }
      return { ...this.publicItem(item), duplicate: false };
    } catch (error) {
      await fs.promises.rm(stagingPath, { force: true }).catch(() => undefined);
      await fs.promises.rm(destination, { force: true }).catch(() => undefined);
      throw error;
    }
  }

  publicItem(item) {
    const { id, name, category, tags, license, attribution, size, checksum, extension, importedAt } = item;
    return { id, name, category, tags, license, attribution, size, checksum, extension, importedAt };
  }

  update(id, metadata) {
    const item = this.items.find((entry) => entry.id === id);
    if (!item) throw new Error("Media item not found.");
    if (metadata.name !== undefined) item.name = safeText(metadata.name, 160, "media name");
    if (metadata.category !== undefined) item.category = safeText(metadata.category, 40, "category");
    if (metadata.license !== undefined) item.license = safeText(metadata.license, 160, "license");
    if (metadata.attribution !== undefined) item.attribution = safeText(metadata.attribution, 500, "attribution");
    if (metadata.tags !== undefined) {
      if (!Array.isArray(metadata.tags)) throw new Error("Tags must be an array.");
      item.tags = [...new Set(metadata.tags.map((tag) => safeText(tag, 40, "tag")).filter(Boolean))].slice(0, 30);
    }
    this.persist();
    return this.publicItem(item);
  }

  resolvePath(id) {
    const item = this.items.find((entry) => entry.id === id);
    if (!item) throw new Error("Media item not found.");
    const filePath = path.resolve(this.mediaDirectory, item.storedName);
    if (path.dirname(filePath) !== this.mediaDirectory) throw new Error("Invalid media storage path.");
    return filePath;
  }

  remove(id) {
    const filePath = this.resolvePath(id);
    const index = this.items.findIndex((entry) => entry.id === id);
    fs.rmSync(filePath, { force: true });
    this.items.splice(index, 1);
    this.persist();
    return true;
  }

  close() {}
}

module.exports = { MediaLibrary, ALLOWED_EXTENSIONS, MAX_FILE_BYTES };
