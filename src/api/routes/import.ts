// ═══════════════════════════════════════════════
// BioPunk IMS — Bulk Import Route
// POST /api/import/items
// ═══════════════════════════════════════════════

import { type FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getDb, generateId } from '../db.js';
import { createAuditEntry } from '../middleware/audit.js';

// ── Schema ───────────────────────────────────────

const BulkItemSchema = z.object({
  name: z.string().min(1),
  cas_number: z.string().nullable().optional(),
  catalog_number: z.string().nullable().optional(),
  vendor: z.string().nullable().optional(),
  manufacturer: z.string().nullable().optional(),
  quantity: z.number().default(0),
  unit: z.string().default('each'),
  location_id: z.string().nullable().optional(),
  lot_number: z.string().nullable().optional(),
  expiration_date: z.string().nullable().optional(),
  storage_conditions: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  owner_type: z.enum(['common', 'team', 'individual']).default('common'),
  created_by: z.string().default('import-wizard'),
  user_name: z.string().default('Import Wizard'),
  status: z.enum(['active', 'depleted', 'expired', 'quarantined', 'disposed']).default('active'),
  ghs_pictograms: z.array(z.string()).default([]),
  ghs_hazard_statements: z.array(z.string()).default([]),
  rcra_waste_codes: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  custom_fields: z.record(z.unknown()).default({}),
});

const BulkImportSchema = z.object({
  items: z.array(BulkItemSchema).min(1).max(1000),
});

// ── Route Registration ───────────────────────────

export async function importRoutes(app: FastifyInstance) {
  // POST /api/import/items — bulk create
  app.post('/api/import/items', async (request, reply) => {
    const parsed = BulkImportSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: 'Validation failed',
        details: parsed.error.flatten(),
      });
    }

    const db = getDb();
    const { items } = parsed.data;

    const imported: number[] = [];
    const errors: Array<{ row: number; error: string }> = [];

    const insertStmt = db.prepare(`
      INSERT INTO items (
        id, name, cas_number, catalog_number, vendor, manufacturer,
        quantity, unit, location_id, lot_number,
        expiration_date, storage_conditions, notes,
        owner_type, owner_id,
        ghs_pictograms, ghs_signal_word, ghs_hazard_statements,
        rcra_waste_codes, status, tags, custom_fields,
        created_by, updated_by, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?
      )
    `);

    const runImport = db.transaction(() => {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const rowNum = i + 2; // 1-indexed, row 1 = header

        try {
          const id = generateId();
          const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

          insertStmt.run(
            id,
            item.name,
            item.cas_number ?? null,
            item.catalog_number ?? null,
            item.vendor ?? null,
            item.manufacturer ?? null,
            item.quantity,
            item.unit,
            item.location_id ?? null,
            item.lot_number ?? null,
            item.expiration_date ?? null,
            item.storage_conditions ?? null,
            item.notes ?? null,
            item.owner_type,
            null, // owner_id
            JSON.stringify(item.ghs_pictograms),
            null, // ghs_signal_word
            JSON.stringify(item.ghs_hazard_statements),
            JSON.stringify(item.rcra_waste_codes),
            item.status,
            JSON.stringify(item.tags),
            JSON.stringify(item.custom_fields),
            item.created_by,
            item.created_by,
            now,
            now,
          );

          createAuditEntry(db, {
            entity_type: 'item',
            entity_id: id,
            action: 'create',
            new_value: item.name,
            user_id: item.created_by,
            user_name: item.user_name,
          });

          imported.push(rowNum);
        } catch (err) {
          errors.push({
            row: rowNum,
            error: (err as Error).message,
          });
        }
      }
    });

    try {
      runImport();
    } catch (err) {
      return reply.status(500).send({
        error: 'Import transaction failed',
        details: (err as Error).message,
      });
    }

    return reply.status(200).send({
      imported: imported.length,
      errors,
    });
  });
}
