// ═══════════════════════════════════════════════
// BioPunk IMS — Audit Middleware
// Immutable audit log entries with SHA-256 signatures
// ═══════════════════════════════════════════════

import { createHash } from 'node:crypto';
import type Database from 'better-sqlite3';
import { generateId } from '../db.js';

export interface AuditParams {
  entity_type: string;
  entity_id: string;
  action: string;
  field_name?: string | null;
  old_value?: string | null;
  new_value?: string | null;
  reason?: string | null;
  user_id: string;
  user_name: string;
  ip_address?: string | null;
}

/** Create an immutable audit log entry with SHA-256 signature. */
export function createAuditEntry(db: Database.Database, params: AuditParams): string {
  const id = generateId();
  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);

  // Build signature from entry data
  const signatureData = [
    id,
    params.entity_type,
    params.entity_id,
    params.action,
    params.field_name ?? '',
    params.old_value ?? '',
    params.new_value ?? '',
    params.reason ?? '',
    params.user_id,
    params.user_name,
    timestamp,
  ].join('|');

  const signature_hash = createHash('sha256').update(signatureData).digest('hex');

  const stmt = db.prepare(`
    INSERT INTO audit_log (id, entity_type, entity_id, action, field_name, old_value, new_value, reason, user_id, user_name, ip_address, signature_hash, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    params.entity_type,
    params.entity_id,
    params.action,
    params.field_name ?? null,
    params.old_value ?? null,
    params.new_value ?? null,
    params.reason ?? null,
    params.user_id,
    params.user_name,
    params.ip_address ?? null,
    signature_hash,
    timestamp,
  );

  return id;
}
