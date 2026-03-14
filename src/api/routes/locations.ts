// ═══════════════════════════════════════════════
// BioPunk IMS — Location Routes
// Hierarchical locations with recursive CTEs
// ═══════════════════════════════════════════════

import { type FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getDb, generateId } from '../db.js';

// ── Zod Schemas ─────────────────────────────────

const CreateLocationSchema = z.object({
  name: z.string().min(1),
  parent_id: z.string().nullable().optional(),
  type: z.enum(['building', 'floor', 'room', 'zone', 'unit', 'shelf', 'rack', 'box', 'position']),
  description: z.string().nullable().optional(),
  grid_rows: z.number().nullable().optional(),
  grid_cols: z.number().nullable().optional(),
  temp_min: z.number().nullable().optional(),
  temp_max: z.number().nullable().optional(),
  humidity_min: z.number().nullable().optional(),
  humidity_max: z.number().nullable().optional(),
  compatibility_group: z.string().nullable().optional(),
  ventilation_required: z.boolean().default(false),
  access_restricted: z.boolean().default(false),
  status: z.enum(['active', 'inactive', 'maintenance']).default('active'),
});

const UpdateLocationSchema = CreateLocationSchema.partial();

// ── Route Registration ──────────────────────────

export async function locationRoutes(app: FastifyInstance) {
  // GET /api/locations — tree of all locations
  app.get('/api/locations', async () => {
    const db = getDb();

    const rows = db.prepare(`
      SELECT l.*,
        (SELECT COUNT(*) FROM items i WHERE i.location_id = l.id AND i.status != 'disposed') as item_count
      FROM locations l
      ORDER BY l.name
    `).all() as Array<Record<string, unknown>>;

    // Build tree
    const map = new Map<string, Record<string, unknown>>();
    const roots: Record<string, unknown>[] = [];

    for (const row of rows) {
      const parsed = parseLocationRow(row);
      parsed.children = [];
      map.set(parsed.id as string, parsed);
    }

    for (const row of rows) {
      const node = map.get(row.id as string)!;
      if (row.parent_id && map.has(row.parent_id as string)) {
        const parent = map.get(row.parent_id as string)!;
        (parent.children as Record<string, unknown>[]).push(node);
      } else {
        roots.push(node);
      }
    }

    return { locations: roots };
  });

  // GET /api/locations/:id — single location with children and items
  app.get('/api/locations/:id', async (request, reply) => {
    const db = getDb();
    const { id } = request.params as { id: string };

    const location = db.prepare(`
      SELECT l.*,
        (SELECT COUNT(*) FROM items i WHERE i.location_id = l.id AND i.status != 'disposed') as item_count
      FROM locations l WHERE l.id = ?
    `).get(id) as Record<string, unknown> | undefined;

    if (!location) {
      return reply.status(404).send({ error: 'Location not found' });
    }

    // Children
    const children = db.prepare(`
      SELECT l.*,
        (SELECT COUNT(*) FROM items i WHERE i.location_id = l.id AND i.status != 'disposed') as item_count
      FROM locations l WHERE l.parent_id = ?
      ORDER BY l.name
    `).all(id) as Array<Record<string, unknown>>;

    // Items at this location
    const items = db.prepare(`
      SELECT * FROM items WHERE location_id = ? AND status != 'disposed'
      ORDER BY name
    `).all(id);

    // Build path
    const pathRows = db.prepare(`
      WITH RECURSIVE loc_path AS (
        SELECT id, name, parent_id FROM locations WHERE id = ?
        UNION ALL
        SELECT l.id, l.name, l.parent_id FROM locations l
        JOIN loc_path lp ON l.id = lp.parent_id
      )
      SELECT name FROM loc_path
    `).all(id) as { name: string }[];

    const path = pathRows.reverse().map(r => r.name).join(' > ');

    return {
      ...parseLocationRow(location),
      children: children.map(parseLocationRow),
      items,
      path,
    };
  });

  // POST /api/locations — create
  app.post('/api/locations', async (request, reply) => {
    const db = getDb();
    const result = CreateLocationSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const data = result.data;
    const id = generateId();
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    db.prepare(`
      INSERT INTO locations (id, name, parent_id, type, description,
        grid_rows, grid_cols, temp_min, temp_max, humidity_min, humidity_max,
        compatibility_group, ventilation_required, access_restricted, status,
        created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, data.name, data.parent_id ?? null, data.type, data.description ?? null,
      data.grid_rows ?? null, data.grid_cols ?? null,
      data.temp_min ?? null, data.temp_max ?? null,
      data.humidity_min ?? null, data.humidity_max ?? null,
      data.compatibility_group ?? null,
      data.ventilation_required ? 1 : 0,
      data.access_restricted ? 1 : 0,
      data.status,
      now, now,
    );

    const created = db.prepare('SELECT * FROM locations WHERE id = ?').get(id);
    return reply.status(201).send(parseLocationRow(created as Record<string, unknown>));
  });

  // PATCH /api/locations/:id — update
  app.patch('/api/locations/:id', async (request, reply) => {
    const db = getDb();
    const { id } = request.params as { id: string };

    const existing = db.prepare('SELECT * FROM locations WHERE id = ?').get(id);
    if (!existing) {
      return reply.status(404).send({ error: 'Location not found' });
    }

    const result = UpdateLocationSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const data = result.data;
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

    const setClauses: string[] = ['updated_at = ?'];
    const params: unknown[] = [now];

    const fields = [
      'name', 'parent_id', 'type', 'description',
      'grid_rows', 'grid_cols', 'temp_min', 'temp_max',
      'humidity_min', 'humidity_max', 'compatibility_group', 'status',
    ];
    const boolFields = ['ventilation_required', 'access_restricted'];

    for (const field of fields) {
      if (field in data && (data as Record<string, unknown>)[field] !== undefined) {
        setClauses.push(`${field} = ?`);
        params.push((data as Record<string, unknown>)[field] ?? null);
      }
    }

    for (const field of boolFields) {
      if (field in data && (data as Record<string, unknown>)[field] !== undefined) {
        setClauses.push(`${field} = ?`);
        params.push((data as Record<string, unknown>)[field] ? 1 : 0);
      }
    }

    params.push(id);
    db.prepare(`UPDATE locations SET ${setClauses.join(', ')} WHERE id = ?`).run(...params);

    const updated = db.prepare('SELECT * FROM locations WHERE id = ?').get(id);
    return parseLocationRow(updated as Record<string, unknown>);
  });

  // GET /api/locations/:id/path — breadcrumb path
  app.get('/api/locations/:id/path', async (request, reply) => {
    const db = getDb();
    const { id } = request.params as { id: string };

    const pathRows = db.prepare(`
      WITH RECURSIVE loc_path AS (
        SELECT id, name, parent_id, type FROM locations WHERE id = ?
        UNION ALL
        SELECT l.id, l.name, l.parent_id, l.type FROM locations l
        JOIN loc_path lp ON l.id = lp.parent_id
      )
      SELECT id, name, type FROM loc_path
    `).all(id) as Array<{ id: string; name: string; type: string }>;

    if (pathRows.length === 0) {
      return reply.status(404).send({ error: 'Location not found' });
    }

    return { path: pathRows.reverse() };
  });
}

// ── Helpers ─────────────────────────────────────

function parseLocationRow(row: Record<string, unknown>): Record<string, unknown> {
  if (!row) return {};
  return {
    ...row,
    ventilation_required: row.ventilation_required === 1,
    access_restricted: row.access_restricted === 1,
  };
}
