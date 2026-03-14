// ===============================================
// BioPunk IMS -- Agent API Key Authentication
// Supports two auth methods (in priority order):
//   1. Authorization: Bearer <api-key>  (agent_keys table, SHA-256 hash)
//   2. X-Agent-Key: <api-key>           (agent_sessions table, raw key)
// ===============================================

import { type FastifyRequest, type FastifyReply } from 'fastify';
import { createHash } from 'node:crypto';
import { getDb } from '../db.js';

const MASTER_KEY = process.env.BIOPUNK_AGENT_KEY ?? 'bpk_dev_key';

export interface AgentAuthInfo {
  agentId: string;
  agentName: string;
  permissions: string[];
}

/**
 * Fastify preHandler hook for agent route authentication.
 *
 * Auth priority:
 *   1. Authorization: Bearer <key>  → checked against agent_keys (SHA-256 hash comparison)
 *   2. X-Agent-Key: <key>           → checked against agent_sessions (raw key)
 *   3. Master key (env var)         → full access, agentId = 'master'
 *
 * The /handshake endpoint is exempt (it creates the session key).
 */
export async function agentAuthHook(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  // Skip auth for handshake endpoint
  if (request.url.endsWith('/agent/handshake')) {
    return;
  }

  const db = getDb();

  // ── Method 1: Authorization: Bearer <key> ──────────────
  const authHeader = request.headers['authorization'] as string | undefined;
  if (authHeader?.startsWith('Bearer ')) {
    const rawKey = authHeader.slice(7).trim();

    // Master key check
    if (rawKey === MASTER_KEY) {
      (request as any).agentId = 'master';
      (request as any).agentName = 'master';
      (request as any).agentPermissions = ['read', 'write', 'order', 'webhook'];
      return;
    }

    // Hash and look up in agent_keys
    const keyHash = createHash('sha256').update(rawKey).digest('hex');
    const agentKey = db.prepare(
      'SELECT id, agent_id, name, permissions FROM agent_keys WHERE key_hash = ? AND is_active = 1',
    ).get(keyHash) as { id: string; agent_id: string; name: string; permissions: string } | undefined;

    if (agentKey) {
      let permissions: string[] = ['read'];
      try {
        permissions = JSON.parse(agentKey.permissions);
      } catch {
        // fallback to read-only
      }
      (request as any).agentId = agentKey.agent_id;
      (request as any).agentName = agentKey.name;
      (request as any).agentPermissions = permissions;
      return;
    }

    // Bearer key not found
    reply.status(401).send({
      error: 'Invalid API key',
      message: 'The provided Bearer token is invalid or has been deactivated.',
    });
    return;
  }

  // ── Method 2: X-Agent-Key: <key> ───────────────────────
  const apiKey = request.headers['x-agent-key'] as string | undefined;

  if (!apiKey) {
    reply.status(401).send({
      error: 'Missing API key',
      message: 'Provide your API key via "Authorization: Bearer <key>" header, or "X-Agent-Key: <key>" header. Use POST /api/agent/handshake to obtain a session key.',
    });
    return;
  }

  // Master key check
  if (apiKey === MASTER_KEY) {
    (request as any).agentId = 'master';
    (request as any).agentName = 'master';
    (request as any).agentPermissions = ['read', 'write', 'order', 'webhook'];
    return;
  }

  // Check agent_sessions table (raw key, legacy method)
  const session = db.prepare(
    'SELECT id, agent_name FROM agent_sessions WHERE api_key = ? AND is_active = 1',
  ).get(apiKey) as { id: string; agent_name: string } | undefined;

  if (!session) {
    reply.status(401).send({
      error: 'Invalid API key',
      message: 'The provided API key is invalid or has been deactivated.',
    });
    return;
  }

  // Update last_seen
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  db.prepare('UPDATE agent_sessions SET last_seen = ? WHERE id = ?').run(now, session.id);

  // Attach agent info to request
  (request as any).agentId = session.id;
  (request as any).agentName = session.agent_name;
  (request as any).agentPermissions = ['read', 'write', 'order', 'webhook'];
}
