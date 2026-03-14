// ═══════════════════════════════════════════════
// BioPunk IMS — Database Module
// better-sqlite3 + auto-schema initialization
// ═══════════════════════════════════════════════

import Database from 'better-sqlite3';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = resolve(__dirname, '../../data/biopunk.db');
const SCHEMA_PATH = resolve(__dirname, '../db/schema.sql');

let db: Database.Database | null = null;

/** Initialize (or return existing) database connection. */
export function initDb(): Database.Database {
  if (db) return db;

  // Ensure data directory exists
  const dataDir = dirname(DB_PATH);
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }

  db = new Database(DB_PATH);

  // Performance pragmas
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');

  // Run schema
  const schema = readFileSync(SCHEMA_PATH, 'utf-8');
  db.exec(schema);

  return db;
}

/** Get the database instance (throws if not initialized). */
export function getDb(): Database.Database {
  if (!db) {
    return initDb();
  }
  return db;
}

/** Generate a new UUID. */
export function generateId(): string {
  return randomUUID();
}

/** Close the database connection. */
export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}
