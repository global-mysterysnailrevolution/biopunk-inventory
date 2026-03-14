// ═══════════════════════════════════════════════
// BioPunk IMS — Database Initialization Script
// ═══════════════════════════════════════════════

import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = resolve(__dirname, '../data/biopunk.db');
const SCHEMA_PATH = resolve(__dirname, '../src/db/schema.sql');

// Ensure data directory exists
const dataDir = dirname(DB_PATH);
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
  console.log(`Created data directory: ${dataDir}`);
}

// Read and execute schema
console.log(`Reading schema from: ${SCHEMA_PATH}`);
const schema = readFileSync(SCHEMA_PATH, 'utf-8');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(schema);
db.close();

console.log(`Database initialized successfully at: ${DB_PATH}`);
console.log('All tables and indexes created.');
