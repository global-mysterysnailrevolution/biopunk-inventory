// ===============================================
// BioPunk IMS -- Agent-to-Agent Communication Routes
// Natural language query interface for external agents
// ===============================================

import { type FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getDb, generateId } from '../db.js';
import { createAuditEntry } from '../middleware/audit.js';
import { agentAuthHook } from '../middleware/agent-auth.js';
import { randomBytes } from 'node:crypto';

// -- Zod Schemas ----------------------------------------

const QuerySchema = z.object({
  query: z.string().min(1),
  context: z.record(z.any()).optional(),
});

const HandshakeSchema = z.object({
  agent_name: z.string().min(1),
  agent_type: z.string().min(1),
  capabilities: z.array(z.string()).default([]),
});

const WebhookSchema = z.object({
  url: z.string().url(),
  events: z.array(z.string()).min(1),
  agent_name: z.string().min(1),
});

const VALID_WEBHOOK_EVENTS = [
  'low_stock', 'expiring', 'compliance_alert', 'order_update', 'new_item',
];

// -- Route Registration ----------------------------------

export async function agentRoutes(app: FastifyInstance) {
  // Apply auth hook to all agent routes
  app.addHook('preHandler', agentAuthHook);

  // POST /api/agent/handshake -- initial connection (no auth required)
  app.post('/api/agent/handshake', async (request, reply) => {
    const db = getDb();
    const result = HandshakeSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const data = result.data;
    const id = generateId();
    const apiKey = `bpk_${randomBytes(24).toString('hex')}`;
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    db.prepare(`
      INSERT INTO agent_sessions (id, agent_name, agent_type, capabilities, api_key, is_active, created_at, last_seen)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?)
    `).run(id, data.agent_name, data.agent_type, JSON.stringify(data.capabilities), apiKey, now, now);

    return reply.status(201).send({
      session_id: id,
      agent_name: data.agent_name,
      api_key: apiKey,
      endpoints: [
        'POST /api/agent/query',
        'POST /api/agent/webhook',
        'GET  /api/agent/status',
      ],
      welcome: `Welcome to BioPunk IMS, ${data.agent_name}. You can query inventory, check compliance, manage orders, and register for event notifications.`,
    });
  });

  // POST /api/agent/query -- natural language inventory queries
  app.post('/api/agent/query', async (request, reply) => {
    const db = getDb();
    const result = QuerySchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const { query, context } = result.data;
    const agentId = (request as any).agentId as string;
    const agentName = (request as any).agentName as string;
    const q = query.toLowerCase().trim();

    // Log inbound message
    const messageId = generateId();
    if (agentId !== 'master') {
      try {
        db.prepare(`
          INSERT INTO agent_messages (id, session_id, direction, query, timestamp)
          VALUES (?, ?, 'inbound', ?, datetime('now'))
        `).run(messageId, agentId, query);
      } catch {
        // Non-critical: don't fail the query if message logging fails
      }
    }

    // Parse and execute query
    const response = parseAndExecuteQuery(db, q, query, context);

    // Log outbound response
    if (agentId !== 'master') {
      try {
        db.prepare(`
          INSERT INTO agent_messages (id, session_id, direction, response, timestamp)
          VALUES (?, ?, 'outbound', ?, datetime('now'))
        `).run(generateId(), agentId, JSON.stringify(response));
      } catch {
        // Non-critical
      }
    }

    return response;
  });

  // POST /api/agent/webhook -- register event webhooks
  app.post('/api/agent/webhook', async (request, reply) => {
    const db = getDb();
    const result = WebhookSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const data = result.data;
    const agentId = (request as any).agentId as string;

    // Validate event names
    const invalidEvents = data.events.filter(e => !VALID_WEBHOOK_EVENTS.includes(e));
    if (invalidEvents.length > 0) {
      return reply.status(400).send({
        error: 'Invalid event types',
        invalid: invalidEvents,
        valid_events: VALID_WEBHOOK_EVENTS,
      });
    }

    // Find agent session for this key (use agentId from auth)
    let sessionId = agentId;
    if (agentId === 'master') {
      // For master key, look up or create a session for the agent_name
      const existing = db.prepare(
        'SELECT id FROM agent_sessions WHERE agent_name = ? AND is_active = 1',
      ).get(data.agent_name) as { id: string } | undefined;

      if (existing) {
        sessionId = existing.id;
      } else {
        return reply.status(400).send({
          error: 'No session found for agent. Use /api/agent/handshake first, or provide a valid agent_name.',
        });
      }
    }

    const id = generateId();
    db.prepare(`
      INSERT INTO webhooks (id, agent_session_id, url, events, is_active, created_at)
      VALUES (?, ?, ?, ?, 1, datetime('now'))
    `).run(id, sessionId, data.url, JSON.stringify(data.events));

    return reply.status(201).send({
      webhook_id: id,
      url: data.url,
      events: data.events,
      message: `Webhook registered. You will receive POST requests at ${data.url} for events: ${data.events.join(', ')}.`,
    });
  });

  // GET /api/agent/status -- system health check
  app.get('/api/agent/status', async () => {
    const db = getDb();

    const totalItems = (db.prepare(
      "SELECT COUNT(*) as c FROM items WHERE status != 'disposed'",
    ).get() as { c: number }).c;

    // Count active alerts: low stock + expiring soon
    const lowStock = (db.prepare(`
      SELECT COUNT(*) as c FROM items
      WHERE status = 'active' AND min_quantity IS NOT NULL AND quantity <= min_quantity
    `).get() as { c: number }).c;

    const expiringSoon = (db.prepare(`
      SELECT COUNT(*) as c FROM items
      WHERE status = 'active' AND expiration_date IS NOT NULL
        AND expiration_date <= date('now', '+30 days') AND expiration_date > date('now')
    `).get() as { c: number }).c;

    const expired = (db.prepare(`
      SELECT COUNT(*) as c FROM items
      WHERE status = 'active' AND expiration_date IS NOT NULL AND expiration_date <= date('now')
    `).get() as { c: number }).c;

    const activeAlerts = lowStock + expiringSoon + expired;

    // Compliance score (simplified version of compliance route logic)
    const activeCount = (db.prepare("SELECT COUNT(*) as c FROM items WHERE status = 'active'").get() as { c: number }).c;
    let complianceScore = 100;
    if (activeCount > 0) {
      const withSds = (db.prepare(`
        SELECT COUNT(*) as c FROM items
        WHERE status = 'active' AND (sds_file_id IS NOT NULL OR ghs_pictograms != '[]')
      `).get() as { c: number }).c;
      const withLocation = (db.prepare(`
        SELECT COUNT(*) as c FROM items WHERE status = 'active' AND location_id IS NOT NULL
      `).get() as { c: number }).c;
      const notExpired = (db.prepare(`
        SELECT COUNT(*) as c FROM items
        WHERE status = 'active' AND (expiration_date IS NULL OR expiration_date > date('now'))
      `).get() as { c: number }).c;

      complianceScore = Math.round(
        (withSds / activeCount) * 30 +
        (withLocation / activeCount) * 30 +
        (notExpired / activeCount) * 40,
      );
    }

    const lastUpdated = (db.prepare(
      'SELECT MAX(updated_at) as ts FROM items',
    ).get() as { ts: string | null }).ts ?? new Date().toISOString();

    return {
      total_items: totalItems,
      active_alerts: activeAlerts,
      compliance_score: complianceScore,
      last_updated: lastUpdated,
      breakdown: {
        low_stock: lowStock,
        expiring_soon: expiringSoon,
        expired,
      },
    };
  });
}

// -- Query Parser & Executor -----------------------------

function parseAndExecuteQuery(
  db: ReturnType<typeof getDb>,
  q: string,
  originalQuery: string,
  context?: Record<string, any>,
): { answer: string; data: any; suggestions?: string[] } {

  // help
  if (q === 'help' || q === '?') {
    return {
      answer: 'Here are the commands I understand:',
      data: {
        commands: [
          { command: 'search <term>', description: 'Search items by name, CAS, vendor, etc.' },
          { command: 'find <term>', description: 'Same as search' },
          { command: 'stock / inventory / count', description: 'Show total counts by status' },
          { command: 'low stock / low', description: 'Show items below par level' },
          { command: 'expiring / expires', description: 'Show items expiring within 30 days' },
          { command: 'locate <item> / where is <item>', description: 'Find an item with its full location path' },
          { command: 'compliance / score', description: 'Show compliance score and gaps' },
          { command: 'order <item>', description: 'Create a purchase request' },
          { command: 'add <item>', description: 'Add a new item to inventory' },
          { command: 'waste', description: 'Show active waste streams' },
          { command: 'controlled', description: 'Show controlled substance balances' },
          { command: 'help', description: 'Show this help text' },
        ],
      },
    };
  }

  // search / find
  if (q.startsWith('search ') || q.startsWith('find ')) {
    const term = originalQuery.replace(/^(search|find)\s+/i, '').trim();
    return executeSearch(db, term);
  }

  // stock / inventory / count
  if (q === 'stock' || q === 'inventory' || q === 'count' || q.startsWith('stock') || q.includes('inventory count') || q.includes('item count')) {
    return executeStockCount(db);
  }

  // low stock
  if (q.includes('low stock') || q === 'low' || q.includes('below par') || q.includes('reorder')) {
    return executeLowStock(db);
  }

  // expiring
  if (q.includes('expir') || q.includes('expires') || q.includes('expiring')) {
    return executeExpiring(db);
  }

  // locate / where is
  if (q.startsWith('locate ') || q.startsWith('where is ') || q.startsWith('where\'s ')) {
    const term = originalQuery.replace(/^(locate|where is|where's)\s+/i, '').trim();
    return executeLocate(db, term);
  }

  // compliance / score
  if (q.includes('compliance') || q === 'score' || q.includes('compliance score')) {
    return executeCompliance(db);
  }

  // order
  if (q.startsWith('order ')) {
    const itemName = originalQuery.replace(/^order\s+/i, '').trim();
    return executeOrder(db, itemName, context);
  }

  // add
  if (q.startsWith('add ')) {
    const itemDetails = originalQuery.replace(/^add\s+/i, '').trim();
    return executeAdd(db, itemDetails, context);
  }

  // waste
  if (q.includes('waste')) {
    return executeWaste(db);
  }

  // controlled
  if (q.includes('controlled') || q.includes('dea') || q.includes('schedule')) {
    return executeControlled(db);
  }

  // Default: try FTS search on the full query
  const searchResult = executeSearch(db, originalQuery);
  if (searchResult.data.items && searchResult.data.items.length > 0) {
    return searchResult;
  }

  // No results: return help
  return {
    answer: `I didn't find anything matching "${originalQuery}". Here are some things you can ask:`,
    data: null,
    suggestions: [
      'search ethanol',
      'low stock',
      'expiring',
      'compliance',
      'stock',
      'help',
    ],
  };
}

// -- Query Executors -------------------------------------

function executeSearch(db: ReturnType<typeof getDb>, term: string) {
  const ftsQuery = term.replace(/['"]/g, '').split(/\s+/).map(w => `"${w}"*`).join(' ');

  let items: any[] = [];
  try {
    items = db.prepare(`
      SELECT i.id, i.name, i.cas_number, i.quantity, i.unit, i.status, i.vendor,
             l.name as location_name
      FROM items i
      LEFT JOIN locations l ON l.id = i.location_id
      WHERE i.rowid IN (SELECT rowid FROM items_fts WHERE items_fts MATCH ?)
      ORDER BY i.name
      LIMIT 20
    `).all(ftsQuery);
  } catch {
    // FTS query failed, try LIKE fallback
    items = db.prepare(`
      SELECT i.id, i.name, i.cas_number, i.quantity, i.unit, i.status, i.vendor,
             l.name as location_name
      FROM items i
      LEFT JOIN locations l ON l.id = i.location_id
      WHERE i.name LIKE ? OR i.cas_number LIKE ? OR i.vendor LIKE ? OR i.description LIKE ?
      ORDER BY i.name
      LIMIT 20
    `).all(`%${term}%`, `%${term}%`, `%${term}%`, `%${term}%`);
  }

  if (items.length === 0) {
    return {
      answer: `No items found matching "${term}".`,
      data: { items: [], count: 0 },
      suggestions: ['Try a different search term', 'stock', 'help'],
    };
  }

  return {
    answer: `Found ${items.length} item${items.length !== 1 ? 's' : ''} matching "${term}".`,
    data: { items, count: items.length },
  };
}

function executeStockCount(db: ReturnType<typeof getDb>) {
  const counts = db.prepare(`
    SELECT status, COUNT(*) as count
    FROM items
    GROUP BY status
  `).all() as Array<{ status: string; count: number }>;

  const total = counts.reduce((sum, r) => sum + r.count, 0);
  const byStatus: Record<string, number> = {};
  for (const row of counts) {
    byStatus[row.status] = row.count;
  }

  return {
    answer: `Inventory has ${total} total items across ${counts.length} statuses.`,
    data: { total, by_status: byStatus },
  };
}

function executeLowStock(db: ReturnType<typeof getDb>) {
  const items = db.prepare(`
    SELECT i.id, i.name, i.quantity, i.unit, i.min_quantity, i.vendor,
           l.name as location_name
    FROM items i
    LEFT JOIN locations l ON l.id = i.location_id
    WHERE i.status = 'active' AND i.min_quantity IS NOT NULL AND i.quantity <= i.min_quantity
    ORDER BY (i.quantity / i.min_quantity) ASC
  `).all();

  if (items.length === 0) {
    return {
      answer: 'All items are above their par levels. No low stock alerts.',
      data: { items: [], count: 0 },
    };
  }

  return {
    answer: `${items.length} item${items.length !== 1 ? 's are' : ' is'} below par level and may need reordering.`,
    data: { items, count: items.length },
    suggestions: items.slice(0, 3).map((i: any) => `order ${i.name}`),
  };
}

function executeExpiring(db: ReturnType<typeof getDb>) {
  const items = db.prepare(`
    SELECT i.id, i.name, i.expiration_date, i.quantity, i.unit, i.status,
           l.name as location_name,
           CAST(julianday(i.expiration_date) - julianday('now') AS INTEGER) as days_until_expiry
    FROM items i
    LEFT JOIN locations l ON l.id = i.location_id
    WHERE i.status = 'active' AND i.expiration_date IS NOT NULL
      AND i.expiration_date <= date('now', '+30 days')
    ORDER BY i.expiration_date ASC
  `).all();

  const expired = items.filter((i: any) => i.days_until_expiry <= 0);
  const expiringSoon = items.filter((i: any) => i.days_until_expiry > 0);

  if (items.length === 0) {
    return {
      answer: 'No items are expiring within the next 30 days.',
      data: { items: [], expired_count: 0, expiring_soon_count: 0 },
    };
  }

  return {
    answer: `${expired.length} item${expired.length !== 1 ? 's' : ''} expired, ${expiringSoon.length} expiring within 30 days.`,
    data: {
      items,
      expired_count: expired.length,
      expiring_soon_count: expiringSoon.length,
    },
    suggestions: expired.length > 0 ? ['Review expired items for disposal'] : undefined,
  };
}

function executeLocate(db: ReturnType<typeof getDb>, term: string) {
  // Try exact name match first, then FTS
  let item = db.prepare(`
    SELECT i.*, l.name as location_name
    FROM items i
    LEFT JOIN locations l ON l.id = i.location_id
    WHERE LOWER(i.name) LIKE ?
    LIMIT 1
  `).get(`%${term.toLowerCase()}%`) as Record<string, any> | undefined;

  if (!item) {
    // Try FTS
    const ftsQuery = term.replace(/['"]/g, '').split(/\s+/).map(w => `"${w}"*`).join(' ');
    try {
      item = db.prepare(`
        SELECT i.*, l.name as location_name
        FROM items i
        LEFT JOIN locations l ON l.id = i.location_id
        WHERE i.rowid IN (SELECT rowid FROM items_fts WHERE items_fts MATCH ?)
        LIMIT 1
      `).get(ftsQuery) as Record<string, any> | undefined;
    } catch {
      // FTS failed
    }
  }

  if (!item) {
    return {
      answer: `Could not find an item matching "${term}".`,
      data: null,
      suggestions: [`search ${term}`, 'help'],
    };
  }

  // Build location path
  let locationPath = 'No location assigned';
  if (item.location_id) {
    const pathRows = db.prepare(`
      WITH RECURSIVE loc_path AS (
        SELECT id, name, parent_id FROM locations WHERE id = ?
        UNION ALL
        SELECT l.id, l.name, l.parent_id FROM locations l
        JOIN loc_path lp ON l.id = lp.parent_id
      )
      SELECT name FROM loc_path
    `).all(item.location_id) as Array<{ name: string }>;

    locationPath = pathRows.reverse().map(r => r.name).join(' > ');
  }

  return {
    answer: `${item.name} is located at: ${locationPath}`,
    data: {
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      status: item.status,
      location_path: locationPath,
      location_name: item.location_name,
      grid_position: item.grid_position,
    },
  };
}

function executeCompliance(db: ReturnType<typeof getDb>) {
  const activeCount = (db.prepare("SELECT COUNT(*) as c FROM items WHERE status = 'active'").get() as { c: number }).c;

  if (activeCount === 0) {
    return {
      answer: 'No active items in inventory. Compliance score: 100%.',
      data: { score: 100, breakdown: {}, gaps: [] },
    };
  }

  const withSds = (db.prepare(`
    SELECT COUNT(*) as c FROM items
    WHERE status = 'active' AND (sds_file_id IS NOT NULL OR ghs_pictograms != '[]')
  `).get() as { c: number }).c;
  const sdsScore = Math.round((withSds / activeCount) * 100);

  const withLocation = (db.prepare(`
    SELECT COUNT(*) as c FROM items WHERE status = 'active' AND location_id IS NOT NULL
  `).get() as { c: number }).c;
  const locationScore = Math.round((withLocation / activeCount) * 100);

  const notExpired = (db.prepare(`
    SELECT COUNT(*) as c FROM items
    WHERE status = 'active' AND (expiration_date IS NULL OR expiration_date > date('now'))
  `).get() as { c: number }).c;
  const expirationScore = Math.round((notExpired / activeCount) * 100);

  const withCategory = (db.prepare(`
    SELECT COUNT(*) as c FROM items WHERE status = 'active' AND category_id IS NOT NULL
  `).get() as { c: number }).c;
  const labelingScore = Math.round((withCategory / activeCount) * 100);

  const overall = Math.round(
    sdsScore * 0.30 + locationScore * 0.20 + expirationScore * 0.20 + labelingScore * 0.15 + 100 * 0.15,
  );

  const gaps: string[] = [];
  if (sdsScore < 80) gaps.push(`SDS/GHS data missing for ${activeCount - withSds} items`);
  if (locationScore < 80) gaps.push(`${activeCount - withLocation} items have no assigned location`);
  if (expirationScore < 100) gaps.push(`${activeCount - notExpired} items are expired`);
  if (labelingScore < 80) gaps.push(`${activeCount - withCategory} items lack category labels`);

  return {
    answer: `Compliance score: ${overall}%. ${gaps.length > 0 ? `${gaps.length} gap${gaps.length !== 1 ? 's' : ''} found.` : 'Looking good!'}`,
    data: {
      score: overall,
      breakdown: {
        sds_completeness: sdsScore,
        location_assignment: locationScore,
        expiration_tracking: expirationScore,
        labeling: labelingScore,
      },
      gaps,
    },
    suggestions: gaps.length > 0 ? ['Review compliance gaps', 'search items without SDS'] : undefined,
  };
}

function executeOrder(
  db: ReturnType<typeof getDb>,
  itemName: string,
  context?: Record<string, any>,
) {
  const id = generateId();
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const quantity = context?.quantity ?? 1;
  const unit = context?.unit ?? 'each';
  const requestedBy = context?.user_id ?? 'agent-system';
  const vendor = context?.vendor ?? null;

  // Check if item already exists to link it
  const existingItem = db.prepare(
    'SELECT id, name, vendor, catalog_number FROM items WHERE LOWER(name) LIKE ? LIMIT 1',
  ).get(`%${itemName.toLowerCase()}%`) as Record<string, any> | undefined;

  db.prepare(`
    INSERT INTO orders (id, item_id, item_name, requested_by, quantity, unit, vendor, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'requested', ?, ?)
  `).run(
    id,
    existingItem?.id ?? null,
    existingItem?.name ?? itemName,
    requestedBy,
    quantity,
    unit,
    vendor ?? existingItem?.vendor ?? null,
    now,
    now,
  );

  createAuditEntry(db, {
    entity_type: 'order',
    entity_id: id,
    action: 'create',
    new_value: existingItem?.name ?? itemName,
    user_id: requestedBy,
    user_name: 'Agent',
  });

  return {
    answer: `Purchase request created for ${quantity} ${unit} of "${existingItem?.name ?? itemName}".`,
    data: {
      order_id: id,
      item_name: existingItem?.name ?? itemName,
      quantity,
      unit,
      status: 'requested',
      linked_item_id: existingItem?.id ?? null,
    },
    suggestions: ['Check order status', 'stock'],
  };
}

function executeAdd(
  db: ReturnType<typeof getDb>,
  itemDetails: string,
  context?: Record<string, any>,
) {
  const id = generateId();
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

  // Parse basic details from the string or context
  const name = context?.name ?? itemDetails;
  const quantity = context?.quantity ?? 1;
  const unit = context?.unit ?? 'each';
  const locationId = context?.location_id ?? null;
  const casNumber = context?.cas_number ?? null;
  const vendor = context?.vendor ?? null;
  const createdBy = context?.user_id ?? 'agent-system';

  db.prepare(`
    INSERT INTO items (
      id, name, cas_number, vendor, quantity, unit, location_id,
      status, owner_type, created_by, updated_by, created_at, updated_at,
      ghs_pictograms, ghs_hazard_statements, rcra_waste_codes, tags, custom_fields
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'active', 'common', ?, ?, ?, ?,
      '[]', '[]', '[]', '[]', '{}')
  `).run(id, name, casNumber, vendor, quantity, unit, locationId, createdBy, createdBy, now, now);

  createAuditEntry(db, {
    entity_type: 'item',
    entity_id: id,
    action: 'create',
    new_value: name,
    user_id: createdBy,
    user_name: 'Agent',
  });

  return {
    answer: `Added "${name}" to inventory (${quantity} ${unit}).`,
    data: {
      item_id: id,
      name,
      quantity,
      unit,
      status: 'active',
    },
    suggestions: [`locate ${name}`, `search ${name}`],
  };
}

function executeWaste(db: ReturnType<typeof getDb>) {
  const streams = db.prepare(`
    SELECT ws.id, ws.waste_code, ws.waste_description, ws.quantity, ws.unit,
           ws.status, ws.accumulation_start, ws.container_type,
           i.name as item_name, l.name as location_name,
           CAST(julianday('now') - julianday(ws.accumulation_start) AS INTEGER) as days_accumulating
    FROM waste_streams ws
    LEFT JOIN items i ON i.id = ws.item_id
    LEFT JOIN locations l ON l.id = ws.container_location_id
    WHERE ws.status IN ('accumulating', 'manifested')
    ORDER BY ws.accumulation_start ASC
  `).all() as any[];

  const overdue = streams.filter(s => s.status === 'accumulating' && s.days_accumulating > 90);

  if (streams.length === 0) {
    return {
      answer: 'No active waste streams.',
      data: { streams: [], count: 0, overdue_count: 0 },
    };
  }

  return {
    answer: `${streams.length} active waste stream${streams.length !== 1 ? 's' : ''}. ${overdue.length > 0 ? `WARNING: ${overdue.length} overdue (>90 days).` : 'None overdue.'}`,
    data: {
      streams,
      count: streams.length,
      overdue_count: overdue.length,
    },
    suggestions: overdue.length > 0 ? ['Review overdue waste streams immediately'] : undefined,
  };
}

function executeControlled(db: ReturnType<typeof getDb>) {
  // Get current balances for controlled substances
  const items = db.prepare(`
    SELECT i.id, i.name, i.dea_schedule, i.quantity, i.unit, i.cas_number,
           l.name as location_name
    FROM items i
    LEFT JOIN locations l ON l.id = i.location_id
    WHERE i.dea_schedule IS NOT NULL AND i.status = 'active'
    ORDER BY i.dea_schedule, i.name
  `).all() as any[];

  // Get recent log entries
  const recentEntries = db.prepare(`
    SELECT csl.*, i.name as item_name
    FROM controlled_substance_log csl
    LEFT JOIN items i ON i.id = csl.item_id
    ORDER BY csl.timestamp DESC
    LIMIT 10
  `).all();

  if (items.length === 0) {
    return {
      answer: 'No controlled substances currently in inventory.',
      data: { items: [], count: 0, recent_entries: [] },
    };
  }

  return {
    answer: `${items.length} controlled substance${items.length !== 1 ? 's' : ''} in inventory.`,
    data: {
      items,
      count: items.length,
      recent_entries: recentEntries,
    },
  };
}
