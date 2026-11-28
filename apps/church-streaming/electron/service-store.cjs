const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const ACTIONS = new Set(["switch-scene", "start-recording", "stop-recording", "start-stream", "stop-stream"]);
const STATUSES = new Set(["completed", "skipped", "failed"]);

function validateSchedule(item) {
  if (!item || typeof item !== "object") throw new Error("Schedule must be an object.");
  if (typeof item.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(item.id)) throw new Error("Invalid schedule ID.");
  if (typeof item.title !== "string" || !item.title.trim() || item.title.length > 160) throw new Error("Schedule title is required and must be under 160 characters.");
  if (typeof item.runAt !== "string" || !Number.isFinite(Date.parse(item.runAt))) throw new Error("Invalid schedule date.");
  if (typeof item.enabled !== "boolean") throw new Error("Schedule enabled state must be boolean.");
  if (!item.action || !ACTIONS.has(item.action.type)) throw new Error("Unsupported automation action.");
  if (item.action.type === "switch-scene" && (typeof item.action.sceneName !== "string" || !item.action.sceneName.trim() || item.action.sceneName.length > 160)) throw new Error("Invalid OBS scene name.");
  if (item.action.type === "start-stream" && item.requiresApproval !== true) throw new Error("Live start must require operator approval.");
  return item;
}

class ChurchServiceStore {
  constructor(databasePath) {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
    this.db = new DatabaseSync(databasePath);
    this.db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000;");
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        applied_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS scheduled_automations (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        run_at TEXT NOT NULL,
        action_json TEXT NOT NULL,
        enabled INTEGER NOT NULL CHECK (enabled IN (0,1)),
        requires_approval INTEGER NOT NULL CHECK (requires_approval IN (0,1)),
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_scheduled_automations_due
        ON scheduled_automations(enabled, run_at);
      CREATE TABLE IF NOT EXISTS automation_executions (
        id TEXT PRIMARY KEY,
        status TEXT NOT NULL CHECK (status IN ('completed','skipped','failed')),
        message TEXT NOT NULL,
        executed_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_automation_executions_time
        ON automation_executions(executed_at DESC);
    `);
    this.db.prepare("INSERT OR IGNORE INTO schema_migrations(version, applied_at) VALUES(1, ?)").run(new Date().toISOString());
  }

  listSchedules() {
    return this.db.prepare("SELECT id, title, run_at, action_json, enabled, requires_approval FROM scheduled_automations ORDER BY run_at ASC")
      .all().map((row) => ({
        id: row.id, title: row.title, runAt: row.run_at,
        action: JSON.parse(row.action_json), enabled: row.enabled === 1,
        requiresApproval: row.requires_approval === 1,
      }));
  }

  saveSchedule(raw) {
    const item = validateSchedule(raw);
    this.db.prepare(`INSERT INTO scheduled_automations(id,title,run_at,action_json,enabled,requires_approval,updated_at)
      VALUES(?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET title=excluded.title, run_at=excluded.run_at,
      action_json=excluded.action_json, enabled=excluded.enabled,
      requires_approval=excluded.requires_approval, updated_at=excluded.updated_at`)
      .run(item.id, item.title.trim(), new Date(item.runAt).toISOString(), JSON.stringify(item.action),
        item.enabled ? 1 : 0, item.requiresApproval ? 1 : 0, new Date().toISOString());
    return this.listSchedules().find((entry) => entry.id === item.id);
  }

  deleteSchedule(id) {
    if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) throw new Error("Invalid schedule ID.");
    return Number(this.db.prepare("DELETE FROM scheduled_automations WHERE id = ?").run(id).changes) > 0;
  }

  appendExecution(raw) {
    if (!raw || typeof raw !== "object" || typeof raw.id !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(raw.id)) throw new Error("Invalid execution ID.");
    if (!STATUSES.has(raw.status) || typeof raw.message !== "string" || raw.message.length > 1000) throw new Error("Invalid execution record.");
    const executedAt = typeof raw.executedAt === "string" && Number.isFinite(Date.parse(raw.executedAt)) ? new Date(raw.executedAt).toISOString() : new Date().toISOString();
    this.db.prepare("INSERT INTO automation_executions(id,status,message,executed_at) VALUES(?,?,?,?)")
      .run(raw.id + "-" + Date.now().toString(36), raw.status, raw.message, executedAt);
    this.db.exec("DELETE FROM automation_executions WHERE rowid IN (SELECT rowid FROM automation_executions ORDER BY executed_at DESC LIMIT -1 OFFSET 500)");
    return this.listExecutions();
  }

  listExecutions() {
    return this.db.prepare("SELECT id,status,message,executed_at FROM automation_executions ORDER BY executed_at DESC LIMIT 100")
      .all().map((row) => ({ id: row.id, status: row.status, message: row.message, executedAt: row.executed_at }));
  }

  close() { this.db.close(); }
}

module.exports = { ChurchServiceStore, validateSchedule };
