import Database from "better-sqlite3";
import { ensureDataDir } from "../config/load.js";
import { dbPath } from "../config/paths.js";
import type { TaskRow, TaskStatus } from "../types.js";

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;
  ensureDataDir();
  db = new Database(dbPath());
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS processed_messages (
      message_id TEXT PRIMARY KEY,
      processed_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      message_id TEXT NOT NULL,
      project_id TEXT,
      status TEXT NOT NULL,
      analysis_json TEXT,
      mr_url TEXT,
      error TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  return db;
}

export function isProcessed(messageId: string): boolean {
  const row = getDb()
    .prepare("SELECT 1 FROM processed_messages WHERE message_id = ?")
    .get(messageId);
  return !!row;
}

export function markProcessed(messageId: string): void {
  getDb()
    .prepare(
      "INSERT OR IGNORE INTO processed_messages (message_id, processed_at) VALUES (?, ?)",
    )
    .run(messageId, new Date().toISOString());
}

export function createTask(id: string, messageId: string): void {
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO tasks (id, message_id, project_id, status, analysis_json, mr_url, error, created_at, updated_at)
       VALUES (?, ?, NULL, 'pending', NULL, NULL, NULL, ?, ?)`,
    )
    .run(id, messageId, now, now);
}

export function updateTask(
  id: string,
  patch: {
    project_id?: string | null;
    status?: TaskStatus;
    analysis_json?: string | null;
    mr_url?: string | null;
    error?: string | null;
  },
): void {
  const fields: string[] = [];
  const values: unknown[] = [];
  for (const [k, v] of Object.entries(patch)) {
    if (v !== undefined) {
      fields.push(`${k} = ?`);
      values.push(v);
    }
  }
  fields.push("updated_at = ?");
  values.push(new Date().toISOString());
  values.push(id);
  getDb()
    .prepare(`UPDATE tasks SET ${fields.join(", ")} WHERE id = ?`)
    .run(...values);
}

export function getTask(id: string): TaskRow | undefined {
  return getDb().prepare("SELECT * FROM tasks WHERE id = ?").get(id) as
    | TaskRow
    | undefined;
}

export function listTasks(limit = 20): TaskRow[] {
  return getDb()
    .prepare("SELECT * FROM tasks ORDER BY created_at DESC LIMIT ?")
    .all(limit) as TaskRow[];
}

export function countTasks(): number {
  const row = getDb().prepare("SELECT COUNT(*) AS c FROM tasks").get() as {
    c: number;
  };
  return row.c;
}

export function countProcessedMessages(): number {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS c FROM processed_messages")
    .get() as { c: number };
  return row.c;
}

export function countTasksByStatus(): Record<string, number> {
  const rows = getDb()
    .prepare("SELECT status, COUNT(*) AS c FROM tasks GROUP BY status")
    .all() as { status: string; c: number }[];
  const out: Record<string, number> = {};
  for (const r of rows) out[r.status] = r.c;
  return out;
}

/** 今天（UTC 日界，与 ISO 存库一致按本地日切）创建的任务 */
export function listTasksSince(iso: string, limit = 200): TaskRow[] {
  return getDb()
    .prepare(
      "SELECT * FROM tasks WHERE created_at >= ? ORDER BY created_at DESC LIMIT ?",
    )
    .all(iso, limit) as TaskRow[];
}
