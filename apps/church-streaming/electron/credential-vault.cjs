const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const SECRET_KEYS = new Set([
  "obs.password",
  "openlp.password",
  "youtube.stream-key",
  "facebook.stream-key",
]);
const MAX_SECRET_LENGTH = 8192;
const MAX_STORE_BYTES = 65536;

class CredentialVault {
  constructor(filePath, safeStorage, platform = process.platform) {
    this.filePath = filePath;
    this.safeStorage = safeStorage;
    this.platform = platform;
  }

  assertSecureStorage() {
    if (!this.safeStorage || typeof this.safeStorage.isEncryptionAvailable !== "function"
      || !this.safeStorage.isEncryptionAvailable()) {
      throw new Error("OS credential encryption is unavailable. Secrets were not saved.");
    }
    if (this.platform === "linux") {
      const backend = this.safeStorage.getSelectedStorageBackend?.();
      if (!backend || backend === "basic_text" || backend === "unknown") {
        throw new Error("A secure Linux Secret Service or KWallet backend is required. Secrets were not saved.");
      }
    }
  }

  validateKey(key) {
    if (typeof key !== "string" || !SECRET_KEYS.has(key)) {
      throw new Error("Unsupported credential name.");
    }
  }

  readEncryptedStore() {
    if (!fs.existsSync(this.filePath)) return {};
    const stat = fs.lstatSync(this.filePath);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > MAX_STORE_BYTES) {
      throw new Error("Credential vault file is invalid or exceeds its size limit.");
    }
    let parsed;
    try { parsed = JSON.parse(fs.readFileSync(this.filePath, "utf8")); }
    catch { throw new Error("Credential vault is unreadable. Existing secrets were not changed."); }
    if (!parsed || parsed.version !== 1 || !parsed.secrets || typeof parsed.secrets !== "object" || Array.isArray(parsed.secrets)) {
      throw new Error("Credential vault format is unsupported. Existing secrets were not changed.");
    }
    const entries = {};
    for (const [key, value] of Object.entries(parsed.secrets)) {
      this.validateKey(key);
      if (typeof value !== "string" || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) {
        throw new Error("Credential vault contains an invalid encrypted entry.");
      }
      entries[key] = value;
    }
    return entries;
  }

  writeEncryptedStore(secrets) {
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true, mode: 0o700 });
    const temporaryPath = `${this.filePath}.${crypto.randomUUID()}.tmp`;
    const payload = JSON.stringify({ version: 1, secrets });
    if (Buffer.byteLength(payload, "utf8") > MAX_STORE_BYTES) throw new Error("Credential vault size limit reached.");
    try {
      fs.writeFileSync(temporaryPath, payload, { encoding: "utf8", flag: "wx", mode: 0o600 });
      fs.renameSync(temporaryPath, this.filePath);
      if (this.platform !== "win32") fs.chmodSync(this.filePath, 0o600);
    } finally {
      try { if (fs.existsSync(temporaryPath)) fs.unlinkSync(temporaryPath); } catch { /* best-effort temp cleanup */ }
    }
  }

  saveSecret(key, value) {
    this.validateKey(key);
    if (typeof value !== "string" || value.length < 1 || value.length > MAX_SECRET_LENGTH || value.includes("\0")) {
      throw new Error("Credential value must contain 1 to 8192 valid characters.");
    }
    this.assertSecureStorage();
    const secrets = this.readEncryptedStore();
    secrets[key] = this.safeStorage.encryptString(value).toString("base64");
    this.writeEncryptedStore(secrets);
    return { saved: true };
  }

  getSecret(key) {
    this.validateKey(key);
    this.assertSecureStorage();
    const encrypted = this.readEncryptedStore()[key];
    if (!encrypted) return null;
    try { return this.safeStorage.decryptString(Buffer.from(encrypted, "base64")); }
    catch { throw new Error("This credential cannot be decrypted with the current OS account."); }
  }

  deleteSecret(key) {
    this.validateKey(key);
    this.assertSecureStorage();
    const secrets = this.readEncryptedStore();
    if (!Object.prototype.hasOwnProperty.call(secrets, key)) return false;
    delete secrets[key];
    if (Object.keys(secrets).length) this.writeEncryptedStore(secrets);
    else if (fs.existsSync(this.filePath)) fs.unlinkSync(this.filePath);
    return true;
  }
}

module.exports = { CredentialVault, SECRET_KEYS };
