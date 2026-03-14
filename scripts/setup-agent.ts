// ===============================================
// BioPunk IMS -- Agent Setup Script
// Creates an agent session and prints the API key
// Usage: npx tsx scripts/setup-agent.ts
// ===============================================

import { initDb, generateId } from '../src/api/db.js';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize database
const db = initDb();

// Run agent schema
const agentSchemaPath = resolve(__dirname, '../src/db/agent-schema.sql');
const agentSchema = readFileSync(agentSchemaPath, 'utf-8');
db.exec(agentSchema);

// Check if elliot-agent already exists
const existing = db.prepare(
  "SELECT id, api_key FROM agent_sessions WHERE agent_name = 'elliot-agent' AND is_active = 1",
).get() as { id: string; api_key: string } | undefined;

let apiKey: string;
let sessionId: string;

if (existing) {
  apiKey = existing.api_key;
  sessionId = existing.id;
  console.log('(Session already exists, showing existing key)\n');
} else {
  sessionId = generateId();
  apiKey = `bpk_${randomBytes(24).toString('hex')}`;
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  db.prepare(`
    INSERT INTO agent_sessions (id, agent_name, agent_type, capabilities, api_key, is_active, created_at, last_seen)
    VALUES (?, 'elliot-agent', 'inventory-manager', '["query","order","add","webhook"]', ?, 1, ?, ?)
  `).run(sessionId, apiKey, now, now);
}

console.log(`
BioPunk IMS Agent Setup
========================
Agent: elliot-agent
Session: ${sessionId}
API Key: ${apiKey}
Base URL: http://localhost:3210/api/agent

Endpoints:
  POST /api/agent/handshake  -- Register a new agent (no auth required)
  POST /api/agent/query      -- Ask questions about inventory
  POST /api/agent/webhook    -- Register event notifications
  GET  /api/agent/status     -- System health check

Example:
  curl -X POST http://localhost:3210/api/agent/query \\
    -H "X-Agent-Key: ${apiKey}" \\
    -H "Content-Type: application/json" \\
    -d '{"query": "what chemicals are low stock?"}'

  curl -X POST http://localhost:3210/api/agent/query \\
    -H "X-Agent-Key: ${apiKey}" \\
    -H "Content-Type: application/json" \\
    -d '{"query": "search ethanol"}'

  curl http://localhost:3210/api/agent/status \\
    -H "X-Agent-Key: ${apiKey}"
`);

// Close database
db.close();
