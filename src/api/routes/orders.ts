// ═══════════════════════════════════════════════
// BioPunk IMS — Order Routes
// CRUD + receive (auto-creates inventory item)
// ═══════════════════════════════════════════════

import { type FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getDb, generateId } from '../db.js';
import { createAuditEntry } from '../middleware/audit.js';

// ── Zod Schemas ─────────────────────────────────

const CreateOrderSchema = z.object({
  item_id: z.string().nullable().optional(),
  item_name: z.string().min(1),
  requested_by: z.string(),
  quantity: z.number().positive(),
  unit: z.string(),
  vendor: z.string().nullable().optional(),
  catalog_number: z.string().nullable().optional(),
  unit_price: z.number().nullable().optional(),
  total_price: z.number().nullable().optional(),
  spend_code_id: z.string().nullable().optional(),
  grant_code: z.string().nullable().optional(),
  project_code: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  user_name: z.string().default('System'),
});

const UpdateOrderSchema = z.object({
  status: z.enum([
    'requested', 'approved', 'rejected', 'ordered', 'confirmed',
    'backordered', 'shipped', 'received', 'cancelled', 'returned',
  ]).optional(),
  approved_by: z.string().nullable().optional(),
  tracking_number: z.string().nullable().optional(),
  estimated_delivery: z.string().nullable().optional(),
  actual_delivery: z.string().nullable().optional(),
  return_reason: z.string().nullable().optional(),
  cancel_reason: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  user_id: z.string().default('system'),
  user_name: z.string().default('System'),
});

const ReceiveOrderSchema = z.object({
  user_id: z.string(),
  user_name: z.string().default('System'),
  location_id: z.string().nullable().optional(),
  lot_number: z.string().nullable().optional(),
  expiration_date: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

// ── Route Registration ──────────────────────────

export async function orderRoutes(app: FastifyInstance) {
  // GET /api/orders — list orders
  app.get('/api/orders', async (request) => {
    const db = getDb();
    const { status, requested_by, page = '1', limit = '50' } = request.query as Record<string, string | undefined>;

    const pageNum = Math.max(1, parseInt(page ?? '1', 10));
    const limitNum = Math.min(200, Math.max(1, parseInt(limit ?? '50', 10)));
    const offset = (pageNum - 1) * limitNum;

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (status) {
      conditions.push('o.status = ?');
      params.push(status);
    }
    if (requested_by) {
      conditions.push('o.requested_by = ?');
      params.push(requested_by);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRow = db.prepare(`SELECT COUNT(*) as total FROM orders o ${where}`).get(...params) as { total: number };

    const orders = db.prepare(`
      SELECT o.*, u.name as requester_name
      FROM orders o
      LEFT JOIN users u ON u.id = o.requested_by
      ${where}
      ORDER BY o.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, limitNum, offset);

    return {
      orders,
      total: countRow.total,
      page: pageNum,
      limit: limitNum,
    };
  });

  // POST /api/orders — create order
  app.post('/api/orders', async (request, reply) => {
    const db = getDb();
    const result = CreateOrderSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const data = result.data;
    const id = generateId();
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    db.prepare(`
      INSERT INTO orders (id, item_id, item_name, requested_by, quantity, unit,
        vendor, catalog_number, unit_price, total_price,
        spend_code_id, grant_code, project_code, notes,
        status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'requested', ?, ?)
    `).run(
      id, data.item_id ?? null, data.item_name, data.requested_by,
      data.quantity, data.unit,
      data.vendor ?? null, data.catalog_number ?? null,
      data.unit_price ?? null, data.total_price ?? null,
      data.spend_code_id ?? null, data.grant_code ?? null,
      data.project_code ?? null, data.notes ?? null,
      now, now,
    );

    createAuditEntry(db, {
      entity_type: 'order',
      entity_id: id,
      action: 'create',
      new_value: data.item_name,
      user_id: data.requested_by,
      user_name: data.user_name,
    });

    const created = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    return reply.status(201).send(created);
  });

  // PATCH /api/orders/:id — update order
  app.patch('/api/orders/:id', async (request, reply) => {
    const db = getDb();
    const { id } = request.params as { id: string };

    const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) {
      return reply.status(404).send({ error: 'Order not found' });
    }

    const result = UpdateOrderSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const data = result.data;
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    const setClauses: string[] = ['updated_at = ?'];
    const params: unknown[] = [now];

    const fields = [
      'status', 'approved_by', 'tracking_number', 'estimated_delivery',
      'actual_delivery', 'return_reason', 'cancel_reason', 'notes',
    ];

    for (const field of fields) {
      if (field in data && (data as Record<string, unknown>)[field] !== undefined) {
        setClauses.push(`${field} = ?`);
        params.push((data as Record<string, unknown>)[field] ?? null);

        if (existing[field] !== (data as Record<string, unknown>)[field]) {
          createAuditEntry(db, {
            entity_type: 'order',
            entity_id: id,
            action: 'update',
            field_name: field,
            old_value: existing[field] != null ? String(existing[field]) : null,
            new_value: (data as Record<string, unknown>)[field] != null ? String((data as Record<string, unknown>)[field]) : null,
            user_id: data.user_id,
            user_name: data.user_name,
          });
        }
      }
    }

    params.push(id);
    db.prepare(`UPDATE orders SET ${setClauses.join(', ')} WHERE id = ?`).run(...params);

    // Update spend code spent_amount if status changed to 'received'
    if (data.status === 'received' && existing.spend_code_id && existing.total_price) {
      db.prepare('UPDATE spend_codes SET spent_amount = spent_amount + ? WHERE id = ?')
        .run(existing.total_price, existing.spend_code_id);
    }

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    return updated;
  });

  // POST /api/orders/:id/receive — receive order, auto-create item
  app.post('/api/orders/:id/receive', async (request, reply) => {
    const db = getDb();
    const { id } = request.params as { id: string };

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!order) {
      return reply.status(404).send({ error: 'Order not found' });
    }

    if (order.status === 'received') {
      return reply.status(400).send({ error: 'Order already received' });
    }

    const result = ReceiveOrderSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const data = result.data;
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    // Update order
    db.prepare(`
      UPDATE orders SET status = 'received', actual_delivery = ?, updated_at = ? WHERE id = ?
    `).run(now, now, id);

    // Create inventory item from order
    const itemId = order.item_id as string | null ?? generateId();
    const existingItem = order.item_id ? db.prepare('SELECT id FROM items WHERE id = ?').get(order.item_id) : null;

    if (existingItem) {
      // Add quantity to existing item
      db.prepare('UPDATE items SET quantity = quantity + ?, updated_at = ?, updated_by = ? WHERE id = ?')
        .run(order.quantity, now, data.user_id, order.item_id);
    } else {
      // Create new item
      db.prepare(`
        INSERT INTO items (id, name, quantity, unit, vendor, catalog_number,
          location_id, lot_number, expiration_date, date_received,
          status, created_by, updated_by, created_at, updated_at,
          ghs_pictograms, ghs_hazard_statements, rcra_waste_codes, tags, custom_fields)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?,
          '[]', '[]', '[]', '[]', '{}')
      `).run(
        itemId, order.item_name, order.quantity, order.unit,
        order.vendor ?? null, order.catalog_number ?? null,
        data.location_id ?? null, data.lot_number ?? null,
        data.expiration_date ?? null, now,
        data.user_id, data.user_id, now, now,
      );

      // Link order to new item
      db.prepare('UPDATE orders SET item_id = ? WHERE id = ?').run(itemId, id);
    }

    createAuditEntry(db, {
      entity_type: 'order',
      entity_id: id,
      action: 'receive',
      field_name: 'status',
      old_value: order.status as string,
      new_value: 'received',
      user_id: data.user_id,
      user_name: data.user_name,
    });

    createAuditEntry(db, {
      entity_type: 'item',
      entity_id: existingItem ? (order.item_id as string) : itemId,
      action: 'receive',
      new_value: `Received ${order.quantity} ${order.unit} from order ${id}`,
      user_id: data.user_id,
      user_name: data.user_name,
    });

    // Update spend code
    if (order.spend_code_id && order.total_price) {
      db.prepare('UPDATE spend_codes SET spent_amount = spent_amount + ? WHERE id = ?')
        .run(order.total_price, order.spend_code_id);
    }

    return { success: true, item_id: existingItem ? order.item_id : itemId };
  });
}
