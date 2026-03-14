// ===============================================
// BioPunk IMS -- Create Agent API Key CLI
// Usage: npx tsx scripts/create-agent-key.ts <agent-name> [permissions...]
// Example: npx tsx scripts/create-agent-key.ts "elliot-agent" read write order
// Output: API key printed to stdout, hash stored in DB
// ===============================================

import { initDb, generateId } from '../src/api/db.js';
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const VALID_PERMISSIONS = ['read', 'write', 'order', 'webhook'];

function printUsage() {
  console.error(`
Usage: npx tsx scripts/create-agent-key.ts <agent-name> [permissions...]

Arguments:
  agent-name    Unique identifier for the agent (e.g. "elliot-agent")
  permissions   Space-separated list of permissions (default: read)
                Valid: ${VALID_PERMISSIONS.join(', ')}

Examples:
  npx tsx scripts/create-agent-key.ts "elliot-agent" read write order webhook
  npx tsx scripts/create-agent-key.ts "readonly-bot" read
  npx tsx scripts/create-agent-key.ts "order-agent" read order
`);
}

// Parse CLI args
const args = process.argv.slice(2);
if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
  printUsage();
  process.exit(args.length === 0 ? 1 : 0);
}

const agentName = args[0].trim();
if (!agentName) {
  console.error('Error: agent-name cannot be empty');
  printUsage();
  process.exit(1);
}

const rawPermissions = args.slice(1);
const permissions = rawPermissions.length > 0 ? rawPermissions : ['read'];

// Validate permissions
const invalid = permissions.filter(p => !VALID_PERMISSIONS.includes(p));
if (invalid.length > 0) {
  console.error(`Error: Invalid permissions: ${invalid.join(', ')}`);
  console.error(`Valid permissions: ${VALID_PERMISSIONS.join(', ')}`);
  process.exit(1);
}

// Initialize database
const db = initDb();

// Run agent schema + migrations
const agentSchemaPath = resolve(__dirname, '../src/db/agent-schema.sql');
const agentSchema = readFileSync(agentSchemaPath, 'utf-8');
db.exec(agentSchema);

const migrationPath = resolve(__dirname, '../src/db/migrations/001_agent_tables.sql');
const migration = readFileSync(migrationPath, 'utf-8');
db.exec(migration);

// Check if this agent already has a key
const existing = db.prepare(
  'SELECT id, agent_id, name FROM agent_keys WHERE agent_id = ? AND is_active = 1',
).get(agentName) as { id: string; agent_id: string; name: string } | undefined;

if (existing) {
  console.log(`\nNote: Agent "${agentName}" already has an active key.`);
  console.log('Deactivating old key and generating a new one...\n');
  db.prepare('UPDATE agent_keys SET is_active = 0 WHERE agent_id = ?').run(agentName);
}

// Generate new API key
const rawKey = `bpk_${randomBytes(24).toString('hex')}`;
const keyHash = createHash('sha256').update(rawKey).digest('hex');
const id = generateId();
const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
const displayName = `${agentName} (created ${now})`;

db.prepare(`
  INSERT INTO agent_keys (id, agent_id, key_hash, name, permissions, is_active, created_at)
  VALUES (?, ?, ?, ?, ?, 1, ?)
`).run(id, agentName, keyHash, displayName, JSON.stringify(permissions), now);

db.close();

// Output
console.log(`
BioPunk IMS — Agent API Key Created
=====================================
Agent:       ${agentName}
Key ID:      ${id}
Permissions: ${permissions.join(', ')}
Created:     ${now}

API Key (save this — it will not be shown again):

  ${rawKey}

Usage:
  curl -X POST http://localhost:3210/api/agent/query \\
    -H "Authorization: Bearer ${rawKey}" \\
    -H "Content-Type: application/json" \\
    -d '{"query": "low stock"}'

  curl http://localhost:3210/api/agent/status \\
    -H "Authorization: Bearer ${rawKey}"
`);
