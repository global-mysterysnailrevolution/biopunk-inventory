-- ===============================================
-- BioPunk IMS -- Migration 001: Agent Tables
-- Adds agent_keys table for Bearer token auth
-- and extends webhooks table with agent_id column
-- ===============================================

-- Agent API keys (Bearer token auth)
-- key_hash stores SHA-256(api_key) so the raw key is never stored
CREATE TABLE IF NOT EXISTS agent_keys (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL UNIQUE,
  key_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  permissions TEXT NOT NULL DEFAULT '["read"]', -- JSON array
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_agent_keys_hash ON agent_keys(key_hash);
CREATE INDEX IF NOT EXISTS idx_agent_keys_agent_id ON agent_keys(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_keys_active ON agent_keys(is_active);

-- Seed: elliot-agent with full permissions
-- API key: bpk_test_elliot_2026
-- SHA-256('bpk_test_elliot_2026') = c3859acddcabd2689568867561dc823e8b8d2924a38d99e723ce54e51263cbee
INSERT OR IGNORE INTO agent_keys (id, agent_id, key_hash, name, permissions, is_active)
VALUES (
  'ak_elliot_seed_001',
  'elliot-agent',
  'c3859acddcabd2689568867561dc823e8b8d2924a38d99e723ce54e51263cbee',
  'Elliot Agent (Development)',
  '["read","write","order","webhook"]',
  1
);
