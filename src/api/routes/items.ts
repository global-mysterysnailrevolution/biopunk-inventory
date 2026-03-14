// ═══════════════════════════════════════════════
// BioPunk IMS — Items Routes
// CRUD + FTS5 search + checkout/return
// ═══════════════════════════════════════════════

import { type FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getDb, generateId } from '../db.js';
import { createAuditEntry } from '../middleware/audit.js';

// ── Zod Schemas ─────────────────────────────────

const CreateItemSchema = z.object({
  name: z.string().min(1),
  cas_number: z.string().nullable().optional(),
  catalog_number: z.string().nullable().optional(),
  vendor: z.string().nullable().optional(),
  manufacturer: z.string().nullable().optional(),
  category_id: z.string().nullable().optional(),
  subcategory_id: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  quantity: z.number().default(0),
  unit: z.string().default('each'),
  min_quantity: z.number().nullable().optional(),
  max_quantity: z.number().nullable().optional(),
  location_id: z.string().nullable().optional(),
  grid_position: z.string().nullable().optional(),
  container_type: z.string().nullable().optional(),
  container_size: z.string().nullable().optional(),
  lot_number: z.string().nullable().optional(),
  batch_number: z.string().nullable().optional(),
  date_received: z.string().nullable().optional(),
  date_opened: z.string().nullable().optional(),
  expiration_date: z.string().nullable().optional(),
  shelf_life_days: z.number().nullable().optional(),
  owner_type: z.enum(['common', 'team', 'individual']).default('common'),
  owner_id: z.string().nullable().optional(),
  storage_temp_min: z.number().nullable().optional(),
  storage_temp_max: z.number().nullable().optional(),
  storage_conditions: z.string().nullable().optional(),
  physical_state: z.enum(['solid', 'liquid', 'gas', 'mixture']).nullable().optional(),
  molecular_weight: z.number().nullable().optional(),
  molecular_formula: z.string().nullable().optional(),
  density: z.number().nullable().optional(),
  ghs_pictograms: z.array(z.string()).default([]),
  ghs_signal_word: z.string().nullable().optional(),
  ghs_hazard_statements: z.array(z.string()).default([]),
  nfpa_health: z.number().min(0).max(4).nullable().optional(),
  nfpa_flammability: z.number().min(0).max(4).nullable().optional(),
  nfpa_instability: z.number().min(0).max(4).nullable().optional(),
  nfpa_special: z.string().nullable().optional(),
  dea_schedule: z.string().nullable().optional(),
  is_ehs: z.boolean().default(false),
  is_tri_reportable: z.boolean().default(false),
  is_tsca_listed: z.boolean().default(false),
  is_cfats_coi: z.boolean().default(false),
  cwc_schedule: z.string().nullable().optional(),
  is_select_agent: z.boolean().default(false),
  is_radioactive: z.boolean().default(false),
  isotope: z.string().nullable().optional(),
  activity_amount: z.number().nullable().optional(),
  activity_unit: z.string().nullable().optional(),
  half_life: z.string().nullable().optional(),
  rcra_waste_codes: z.array(z.string()).default([]),
  dot_shipping_name: z.string().nullable().optional(),
  dot_un_number: z.string().nullable().optional(),
  dot_hazard_class: z.string().nullable().optional(),
  dot_packing_group: z.string().nullable().optional(),
  status: z.enum(['active', 'depleted', 'expired', 'quarantined', 'disposed']).default('active'),
  tags: z.array(z.string()).default([]),
  custom_fields: z.record(z.unknown()).default({}),
  created_by: z.string(),
  user_name: z.string().optional().default('System'),
});

const UpdateItemSchema = CreateItemSchema.partial().extend({
  updated_by: z.string(),
  user_name: z.string().optional().default('System'),
  reason: z.string().optional(),
});

const CheckoutSchema = z.object({
  user_id: z.string(),
  user_name: z.string().default('System'),
  quantity: z.number().positive(),
  notes: z.string().optional(),
});

const ReturnSchema = z.object({
  user_id: z.string(),
  user_name: z.string().default('System'),
  quantity: z.number().positive(),
  notes: z.string().optional(),
});

// ── Route Registration ──────────────────────────

export async function itemRoutes(app: FastifyInstance) {
  // GET /api/items — list with search, filter, pagination
  app.get('/api/items', async (request, reply) => {
    const db = getDb();
    const {
      q, status, category_id, location_id, owner_type,
      page = '1', limit = '50',
    } = request.query as Record<string, string | undefined>;

    const pageNum = Math.max(1, parseInt(page ?? '1', 10));
    const limitNum = Math.min(200, Math.max(1, parseInt(limit ?? '50', 10)));
    const offset = (pageNum - 1) * limitNum;

    const conditions: string[] = [];
    const params: unknown[] = [];

    // FTS5 search
    let usesFts = false;
    if (q && q.trim()) {
      usesFts = true;
      // Escape FTS special chars and append wildcard
      const ftsQuery = q.trim().replace(/['"]/g, '').split(/\s+/).map(w => `"${w}"*`).join(' ');
      conditions.push(`i.rowid IN (SELECT rowid FROM items_fts WHERE items_fts MATCH ?)`);
      params.push(ftsQuery);
    }

    if (status) {
      conditions.push('i.status = ?');
      params.push(status);
    }
    if (category_id) {
      conditions.push('(i.category_id = ? OR i.subcategory_id = ?)');
      params.push(category_id, category_id);
    }
    if (location_id) {
      conditions.push('i.location_id = ?');
      params.push(location_id);
    }
    if (owner_type) {
      conditions.push('i.owner_type = ?');
      params.push(owner_type);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Count
    const countRow = db.prepare(`SELECT COUNT(*) as total FROM items i ${where}`).get(...params) as { total: number };

    // Items
    const items = db.prepare(`
      SELECT i.*, l.name as location_name
      FROM items i
      LEFT JOIN locations l ON l.id = i.location_id
      ${where}
      ORDER BY i.updated_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, limitNum, offset);

    return {
      items: items.map(parseItemRow),
      total: countRow.total,
      page: pageNum,
      limit: limitNum,
    };
  });

  // GET /api/items/:id — single item with location path
  app.get('/api/items/:id', async (request, reply) => {
    const db = getDb();
    const { id } = request.params as { id: string };

    const item = db.prepare(`
      SELECT i.*, l.name as location_name
      FROM items i
      LEFT JOIN locations l ON l.id = i.location_id
      WHERE i.id = ?
    `).get(id);

    if (!item) {
      return reply.status(404).send({ error: 'Item not found' });
    }

    // Build location path
    let location_path: string | null = null;
    if ((item as Record<string, unknown>).location_id) {
      const pathRows = db.prepare(`
        WITH RECURSIVE loc_path AS (
          SELECT id, name, parent_id FROM locations WHERE id = ?
          UNION ALL
          SELECT l.id, l.name, l.parent_id FROM locations l
          JOIN loc_path lp ON l.id = lp.parent_id
        )
        SELECT name FROM loc_path
      `).all((item as Record<string, unknown>).location_id) as { name: string }[];

      location_path = pathRows.reverse().map(r => r.name).join(' > ');
    }

    return { ...parseItemRow(item), location_path };
  });

  // POST /api/items — create
  app.post('/api/items', async (request, reply) => {
    const db = getDb();
    const result = CreateItemSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const data = result.data;
    const id = generateId();
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    const stmt = db.prepare(`
      INSERT INTO items (
        id, name, cas_number, catalog_number, vendor, manufacturer,
        category_id, subcategory_id, description, notes,
        quantity, unit, min_quantity, max_quantity,
        location_id, grid_position, container_type, container_size,
        lot_number, batch_number,
        date_received, date_opened, expiration_date, shelf_life_days,
        owner_type, owner_id,
        storage_temp_min, storage_temp_max, storage_conditions, physical_state,
        molecular_weight, molecular_formula, density,
        ghs_pictograms, ghs_signal_word, ghs_hazard_statements,
        nfpa_health, nfpa_flammability, nfpa_instability, nfpa_special,
        dea_schedule, is_ehs, is_tri_reportable, is_tsca_listed, is_cfats_coi,
        cwc_schedule, is_select_agent, is_radioactive,
        isotope, activity_amount, activity_unit, half_life,
        rcra_waste_codes,
        dot_shipping_name, dot_un_number, dot_hazard_class, dot_packing_group,
        status, tags, custom_fields,
        created_by, updated_by, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?,
        ?, ?, ?, ?,
        ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?,
        ?,
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?
      )
    `);

    stmt.run(
      id, data.name, data.cas_number ?? null, data.catalog_number ?? null,
      data.vendor ?? null, data.manufacturer ?? null,
      data.category_id ?? null, data.subcategory_id ?? null,
      data.description ?? null, data.notes ?? null,
      data.quantity, data.unit, data.min_quantity ?? null, data.max_quantity ?? null,
      data.location_id ?? null, data.grid_position ?? null,
      data.container_type ?? null, data.container_size ?? null,
      data.lot_number ?? null, data.batch_number ?? null,
      data.date_received ?? null, data.date_opened ?? null,
      data.expiration_date ?? null, data.shelf_life_days ?? null,
      data.owner_type, data.owner_id ?? null,
      data.storage_temp_min ?? null, data.storage_temp_max ?? null,
      data.storage_conditions ?? null, data.physical_state ?? null,
      data.molecular_weight ?? null, data.molecular_formula ?? null, data.density ?? null,
      JSON.stringify(data.ghs_pictograms), data.ghs_signal_word ?? null,
      JSON.stringify(data.ghs_hazard_statements),
      data.nfpa_health ?? null, data.nfpa_flammability ?? null,
      data.nfpa_instability ?? null, data.nfpa_special ?? null,
      data.dea_schedule ?? null, data.is_ehs ? 1 : 0,
      data.is_tri_reportable ? 1 : 0, data.is_tsca_listed ? 1 : 0,
      data.is_cfats_coi ? 1 : 0, data.cwc_schedule ?? null,
      data.is_select_agent ? 1 : 0, data.is_radioactive ? 1 : 0,
      data.isotope ?? null, data.activity_amount ?? null,
      data.activity_unit ?? null, data.half_life ?? null,
      JSON.stringify(data.rcra_waste_codes),
      data.dot_shipping_name ?? null, data.dot_un_number ?? null,
      data.dot_hazard_class ?? null, data.dot_packing_group ?? null,
      data.status, JSON.stringify(data.tags), JSON.stringify(data.custom_fields),
      data.created_by, data.created_by, now, now,
    );

    // Audit
    createAuditEntry(db, {
      entity_type: 'item',
      entity_id: id,
      action: 'create',
      new_value: data.name,
      user_id: data.created_by,
      user_name: data.user_name ?? 'System',
    });

    const created = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
    return reply.status(201).send(parseItemRow(created));
  });

  // PATCH /api/items/:id — update
  app.patch('/api/items/:id', async (request, reply) => {
    const db = getDb();
    const { id } = request.params as { id: string };

    const existing = db.prepare('SELECT * FROM items WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      return reply.status(404).send({ error: 'Item not found' });
    }

    const result = UpdateItemSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const data = result.data;
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    // Build dynamic SET clause
    const setClauses: string[] = ['updated_at = ?', 'updated_by = ?'];
    const setParams: unknown[] = [now, data.updated_by];

    // Fields that can be updated
    const updatableFields = [
      'name', 'cas_number', 'catalog_number', 'vendor', 'manufacturer',
      'category_id', 'subcategory_id', 'description', 'notes',
      'quantity', 'unit', 'min_quantity', 'max_quantity',
      'location_id', 'grid_position', 'container_type', 'container_size',
      'lot_number', 'batch_number',
      'date_received', 'date_opened', 'expiration_date', 'shelf_life_days',
      'owner_type', 'owner_id',
      'storage_temp_min', 'storage_temp_max', 'storage_conditions', 'physical_state',
      'molecular_weight', 'molecular_formula', 'density',
      'ghs_signal_word',
      'nfpa_health', 'nfpa_flammability', 'nfpa_instability', 'nfpa_special',
      'dea_schedule',
      'cwc_schedule',
      'isotope', 'activity_amount', 'activity_unit', 'half_life',
      'dot_shipping_name', 'dot_un_number', 'dot_hazard_class', 'dot_packing_group',
      'status',
    ];

    const booleanFields = [
      'is_ehs', 'is_tri_reportable', 'is_tsca_listed', 'is_cfats_coi',
      'is_select_agent', 'is_radioactive',
    ];

    const jsonFields = ['ghs_pictograms', 'ghs_hazard_statements', 'rcra_waste_codes', 'tags', 'custom_fields'];

    for (const field of updatableFields) {
      if (field in data && (data as Record<string, unknown>)[field] !== undefined) {
        const newVal = (data as Record<string, unknown>)[field];
        const oldVal = existing[field];
        if (String(newVal ?? '') !== String(oldVal ?? '')) {
          setClauses.push(`${field} = ?`);
          setParams.push(newVal ?? null);
          createAuditEntry(db, {
            entity_type: 'item',
            entity_id: id,
            action: 'update',
            field_name: field,
            old_value: oldVal != null ? String(oldVal) : null,
            new_value: newVal != null ? String(newVal) : null,
            reason: data.reason ?? null,
            user_id: data.updated_by,
            user_name: data.user_name ?? 'System',
          });
        }
      }
    }

    for (const field of booleanFields) {
      if (field in data && (data as Record<string, unknown>)[field] !== undefined) {
        const newVal = (data as Record<string, unknown>)[field] ? 1 : 0;
        const oldVal = existing[field];
        if (newVal !== oldVal) {
          setClauses.push(`${field} = ?`);
          setParams.push(newVal);
          createAuditEntry(db, {
            entity_type: 'item',
            entity_id: id,
            action: 'update',
            field_name: field,
            old_value: oldVal != null ? String(oldVal) : null,
            new_value: String(newVal),
            reason: data.reason ?? null,
            user_id: data.updated_by,
            user_name: data.user_name ?? 'System',
          });
        }
      }
    }

    for (const field of jsonFields) {
      if (field in data && (data as Record<string, unknown>)[field] !== undefined) {
        const newVal = JSON.stringify((data as Record<string, unknown>)[field]);
        const oldVal = existing[field] as string;
        if (newVal !== oldVal) {
          setClauses.push(`${field} = ?`);
          setParams.push(newVal);
          createAuditEntry(db, {
            entity_type: 'item',
            entity_id: id,
            action: 'update',
            field_name: field,
            old_value: oldVal,
            new_value: newVal,
            reason: data.reason ?? null,
            user_id: data.updated_by,
            user_name: data.user_name ?? 'System',
          });
        }
      }
    }

    setParams.push(id);
    db.prepare(`UPDATE items SET ${setClauses.join(', ')} WHERE id = ?`).run(...setParams);

    const updated = db.prepare('SELECT * FROM items WHERE id = ?').get(id);
    return parseItemRow(updated);
  });

  // DELETE /api/items/:id — soft delete
  app.delete('/api/items/:id', async (request, reply) => {
    const db = getDb();
    const { id } = request.params as { id: string };
    const { user_id = 'system', user_name = 'System', reason } = (request.body ?? {}) as Record<string, string>;

    const existing = db.prepare('SELECT * FROM items WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      return reply.status(404).send({ error: 'Item not found' });
    }

    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    db.prepare('UPDATE items SET status = ?, updated_at = ?, updated_by = ? WHERE id = ?')
      .run('disposed', now, user_id, id);

    createAuditEntry(db, {
      entity_type: 'item',
      entity_id: id,
      action: 'dispose',
      field_name: 'status',
      old_value: existing.status as string,
      new_value: 'disposed',
      reason: reason ?? null,
      user_id,
      user_name,
    });

    return { success: true };
  });

  // POST /api/items/:id/checkout
  app.post('/api/items/:id/checkout', async (request, reply) => {
    const db = getDb();
    const { id } = request.params as { id: string };

    const result = CheckoutSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const data = result.data;
    const item = db.prepare('SELECT * FROM items WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!item) {
      return reply.status(404).send({ error: 'Item not found' });
    }

    const currentQty = item.quantity as number;
    if (data.quantity > currentQty) {
      return reply.status(400).send({ error: 'Insufficient quantity', available: currentQty });
    }

    const checkoutId = generateId();
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const newQty = currentQty - data.quantity;

    db.prepare('INSERT INTO checkouts (id, item_id, user_id, quantity, checked_out_at, notes) VALUES (?, ?, ?, ?, ?, ?)')
      .run(checkoutId, id, data.user_id, data.quantity, now, data.notes ?? null);

    db.prepare('UPDATE items SET quantity = ?, updated_at = ?, updated_by = ? WHERE id = ?')
      .run(newQty, now, data.user_id, id);

    createAuditEntry(db, {
      entity_type: 'item',
      entity_id: id,
      action: 'checkout',
      field_name: 'quantity',
      old_value: String(currentQty),
      new_value: String(newQty),
      user_id: data.user_id,
      user_name: data.user_name,
    });

    return { checkout_id: checkoutId, new_quantity: newQty };
  });

  // POST /api/items/:id/return
  app.post('/api/items/:id/return', async (request, reply) => {
    const db = getDb();
    const { id } = request.params as { id: string };

    const result = ReturnSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const data = result.data;
    const item = db.prepare('SELECT * FROM items WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!item) {
      return reply.status(404).send({ error: 'Item not found' });
    }

    const currentQty = item.quantity as number;
    const newQty = currentQty + data.quantity;
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    // Mark latest open checkout as returned
    const openCheckout = db.prepare(
      'SELECT id FROM checkouts WHERE item_id = ? AND user_id = ? AND returned_at IS NULL ORDER BY checked_out_at DESC LIMIT 1'
    ).get(id, data.user_id) as { id: string } | undefined;

    if (openCheckout) {
      db.prepare('UPDATE checkouts SET returned_at = ?, notes = COALESCE(notes, ?) WHERE id = ?')
        .run(now, data.notes ?? null, openCheckout.id);
    }

    db.prepare('UPDATE items SET quantity = ?, updated_at = ?, updated_by = ? WHERE id = ?')
      .run(newQty, now, data.user_id, id);

    createAuditEntry(db, {
      entity_type: 'item',
      entity_id: id,
      action: 'return',
      field_name: 'quantity',
      old_value: String(currentQty),
      new_value: String(newQty),
      user_id: data.user_id,
      user_name: data.user_name,
    });

    return { new_quantity: newQty };
  });
}

// ── Helpers ─────────────────────────────────────

/** Parse SQLite row into typed Item (JSON fields, booleans). */
function parseItemRow(row: unknown): Record<string, unknown> {
  if (!row) return {};
  const r = row as Record<string, unknown>;
  return {
    ...r,
    ghs_pictograms: safeJsonParse(r.ghs_pictograms as string, []),
    ghs_hazard_statements: safeJsonParse(r.ghs_hazard_statements as string, []),
    rcra_waste_codes: safeJsonParse(r.rcra_waste_codes as string, []),
    tags: safeJsonParse(r.tags as string, []),
    custom_fields: safeJsonParse(r.custom_fields as string, {}),
    is_ehs: r.is_ehs === 1,
    is_tri_reportable: r.is_tri_reportable === 1,
    is_tsca_listed: r.is_tsca_listed === 1,
    is_cfats_coi: r.is_cfats_coi === 1,
    is_select_agent: r.is_select_agent === 1,
    is_radioactive: r.is_radioactive === 1,
  };
}

function safeJsonParse(val: string | null | undefined, fallback: unknown): unknown {
  if (!val) return fallback;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}
