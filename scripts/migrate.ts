// ===============================================
// BioPunk IMS -- Database Migration Runner
// Runs all SQL migration files from src/db/migrations/
// Usage: npm run db:migrate
// ===============================================

import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = resolve(__dirname, '../data/biopunk.db');
const SCHEMA_PATH = resolve(__dirname, '../src/db/schema.sql');
const AGENT_SCHEMA_PATH = resolve(__dirname, '../src/db/agent-schema.sql');
const MIGRATIONS_DIR = resolve(__dirname, '../src/db/migrations');

// Ensure data directory exists
const dataDir = dirname(DB_PATH);
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Run base schema
console.log('[migrate] Running base schema...');
const schema = readFileSync(SCHEMA_PATH, 'utf-8');
db.exec(schema);

// Run agent schema
if (existsSync(AGENT_SCHEMA_PATH)) {
  console.log('[migrate] Running agent schema...');
  const agentSchema = readFileSync(AGENT_SCHEMA_PATH, 'utf-8');
  db.exec(agentSchema);
}

// Create migrations tracking table
db.exec(`
  CREATE TABLE IF NOT EXISTS schema_migrations (
    filename TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

// Find and run pending migrations
if (!existsSync(MIGRATIONS_DIR)) {
  console.log('[migrate] No migrations directory found. Skipping.');
  db.close();
  process.exit(0);
}

const migrationFiles = readdirSync(MIGRATIONS_DIR)
  .filter(f => f.endsWith('.sql'))
  .sort(); // lexicographic sort — 001_, 002_, etc.

let applied = 0;
let skipped = 0;

for (const filename of migrationFiles) {
  const already = db.prepare(
    'SELECT filename FROM schema_migrations WHERE filename = ?',
  ).get(filename);

  if (already) {
    console.log(`[migrate] Skipping ${filename} (already applied)`);
    skipped++;
    continue;
  }

  const filePath = resolve(MIGRATIONS_DIR, filename);
  const sql = readFileSync(filePath, 'utf-8');

  console.log(`[migrate] Applying ${filename}...`);
  try {
    db.exec(sql);
    db.prepare('INSERT INTO schema_migrations (filename) VALUES (?)').run(filename);
    console.log(`[migrate] Applied ${filename} OK`);
    applied++;
  } catch (err) {
    console.error(`[migrate] FAILED: ${filename}`);
    console.error((err as Error).message);
    db.close();
    process.exit(1);
  }
}

db.close();

console.log(`\n[migrate] Done. Applied: ${applied}, Skipped: ${skipped}`);
