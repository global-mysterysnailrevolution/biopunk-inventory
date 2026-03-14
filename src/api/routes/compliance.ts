// ═══════════════════════════════════════════════
// BioPunk IMS — Compliance Routes
// Regulatory scoring, thresholds, audit trail, waste, controlled substances
// ═══════════════════════════════════════════════

import { type FastifyInstance } from 'fastify';
import { getDb } from '../db.js';

// ── EPA / OSHA threshold data (TPQ in lbs) ─────
const REGULATORY_THRESHOLDS: Array<{
  cas: string;
  name: string;
  regulation: string;
  threshold_lbs: number;
}> = [
  { cas: '50-00-0', name: 'Formaldehyde', regulation: 'EPCRA 302 (EHS)', threshold_lbs: 500 },
  { cas: '7647-01-0', name: 'Hydrochloric Acid', regulation: 'EPCRA 302 (EHS)', threshold_lbs: 500 },
  { cas: '67-66-3', name: 'Chloroform', regulation: 'EPCRA 313 (TRI)', threshold_lbs: 10000 },
  { cas: '67-56-1', name: 'Methanol', regulation: 'EPCRA 313 (TRI)', threshold_lbs: 10000 },
  { cas: '64-17-5', name: 'Ethanol', regulation: 'OSHA PSM / EPA RMP', threshold_lbs: 10000 },
  { cas: '67-64-1', name: 'Acetone', regulation: 'CERCLA RQ', threshold_lbs: 5000 },
  { cas: '67-68-5', name: 'DMSO', regulation: 'OSHA PEL', threshold_lbs: 10000 },
  { cas: '1310-73-2', name: 'Sodium Hydroxide', regulation: 'EPCRA 302 (EHS)', threshold_lbs: 1000 },
];

export async function complianceRoutes(app: FastifyInstance) {
  // GET /api/compliance/score — overall compliance score
  app.get('/api/compliance/score', async () => {
    const db = getDb();

    const activeCount = (db.prepare("SELECT COUNT(*) as c FROM items WHERE status = 'active'").get() as { c: number }).c;
    if (activeCount === 0) return { score: 100, breakdown: {} };

    // SDS completeness: items with SDS or GHS data
    const withSds = (db.prepare(`
      SELECT COUNT(*) as c FROM items
      WHERE status = 'active' AND (sds_file_id IS NOT NULL OR ghs_pictograms != '[]')
    `).get() as { c: number }).c;
    const sdsScore = Math.round((withSds / activeCount) * 100);

    // Location assignment
    const withLocation = (db.prepare(`
      SELECT COUNT(*) as c FROM items WHERE status = 'active' AND location_id IS NOT NULL
    `).get() as { c: number }).c;
    const locationScore = Math.round((withLocation / activeCount) * 100);

    // Expiration tracking: non-expired or no expiration set
    const notExpired = (db.prepare(`
      SELECT COUNT(*) as c FROM items
      WHERE status = 'active' AND (expiration_date IS NULL OR expiration_date > date('now'))
    `).get() as { c: number }).c;
    const expirationScore = Math.round((notExpired / activeCount) * 100);

    // Labeling: items with category assigned
    const withCategory = (db.prepare(`
      SELECT COUNT(*) as c FROM items WHERE status = 'active' AND category_id IS NOT NULL
    `).get() as { c: number }).c;
    const labelingScore = Math.round((withCategory / activeCount) * 100);

    // Waste compliance: no overdue waste (>90 days accumulation)
    const overdueWaste = (db.prepare(`
      SELECT COUNT(*) as c FROM waste_streams
      WHERE status = 'accumulating' AND accumulation_start <= date('now', '-90 days')
    `).get() as { c: number }).c;

    const wasteScore = overdueWaste === 0 ? 100 : Math.max(0, 100 - (overdueWaste * 20));

    // Weighted overall
    const overall = Math.round(
      sdsScore * 0.30 +
      locationScore * 0.20 +
      expirationScore * 0.20 +
      labelingScore * 0.15 +
      wasteScore * 0.15
    );

    return {
      score: overall,
      breakdown: {
        sds_completeness: { score: sdsScore, weight: 0.30, with_data: withSds, total: activeCount },
        location_assignment: { score: locationScore, weight: 0.20, with_data: withLocation, total: activeCount },
        expiration_tracking: { score: expirationScore, weight: 0.20, valid: notExpired, total: activeCount },
        labeling: { score: labelingScore, weight: 0.15, with_data: withCategory, total: activeCount },
        waste_management: { score: wasteScore, weight: 0.15, overdue_streams: overdueWaste },
      },
    };
  });

  // GET /api/compliance/thresholds — chemicals near/over regulatory thresholds
  app.get('/api/compliance/thresholds', async () => {
    const db = getDb();

    const results: Array<Record<string, unknown>> = [];

    for (const threshold of REGULATORY_THRESHOLDS) {
      // Aggregate quantity for this CAS across all active items
      const row = db.prepare(`
        SELECT COALESCE(SUM(quantity), 0) as total_qty,
               GROUP_CONCAT(DISTINCT unit) as units
        FROM items
        WHERE cas_number = ? AND status = 'active'
      `).get(threshold.cas) as { total_qty: number; units: string | null };

      if (row.total_qty > 0) {
        const percentage = (row.total_qty / threshold.threshold_lbs) * 100;
        let status: string;
        if (percentage >= 100) status = 'exceeded';
        else if (percentage >= 75) status = 'approaching';
        else status = 'ok';

        results.push({
          chemical_name: threshold.name,
          cas_number: threshold.cas,
          aggregate_quantity: row.total_qty,
          unit: row.units ?? 'unknown',
          regulation: threshold.regulation,
          threshold_quantity: threshold.threshold_lbs,
          threshold_unit: 'lbs',
          percentage: Math.round(percentage * 10) / 10,
          status,
        });
      }
    }

    // Sort: exceeded first, then approaching, then ok
    const statusOrder: Record<string, number> = { exceeded: 0, approaching: 1, ok: 2 };
    results.sort((a, b) => (statusOrder[a.status as string] ?? 3) - (statusOrder[b.status as string] ?? 3));

    return { thresholds: results };
  });

  // GET /api/compliance/audit — audit log with filters
  app.get('/api/compliance/audit', async (request) => {
    const db = getDb();
    const {
      entity_type, entity_id, action, user_id,
      start_date, end_date,
      page = '1', limit = '50',
    } = request.query as Record<string, string | undefined>;

    const pageNum = Math.max(1, parseInt(page ?? '1', 10));
    const limitNum = Math.min(200, Math.max(1, parseInt(limit ?? '50', 10)));
    const offset = (pageNum - 1) * limitNum;

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (entity_type) {
      conditions.push('entity_type = ?');
      params.push(entity_type);
    }
    if (entity_id) {
      conditions.push('entity_id = ?');
      params.push(entity_id);
    }
    if (action) {
      conditions.push('action = ?');
      params.push(action);
    }
    if (user_id) {
      conditions.push('user_id = ?');
      params.push(user_id);
    }
    if (start_date) {
      conditions.push('timestamp >= ?');
      params.push(start_date);
    }
    if (end_date) {
      conditions.push('timestamp <= ?');
      params.push(end_date);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRow = db.prepare(`SELECT COUNT(*) as total FROM audit_log ${where}`).get(...params) as { total: number };

    const entries = db.prepare(`
      SELECT * FROM audit_log ${where}
      ORDER BY timestamp DESC
      LIMIT ? OFFSET ?
    `).all(...params, limitNum, offset);

    return {
      entries,
      total: countRow.total,
      page: pageNum,
      limit: limitNum,
    };
  });

  // GET /api/compliance/waste — waste streams
  app.get('/api/compliance/waste', async (request) => {
    const db = getDb();
    const { status } = request.query as { status?: string };

    let query = `
      SELECT ws.*, i.name as item_name, l.name as location_name
      FROM waste_streams ws
      LEFT JOIN items i ON i.id = ws.item_id
      LEFT JOIN locations l ON l.id = ws.container_location_id
    `;

    const params: unknown[] = [];
    if (status) {
      query += ' WHERE ws.status = ?';
      params.push(status);
    }

    query += ' ORDER BY ws.accumulation_start DESC';

    const streams = db.prepare(query).all(...params);

    // Calculate days accumulating for active streams
    const enriched = streams.map((s: Record<string, unknown>) => {
      if (s.status === 'accumulating') {
        const start = new Date(s.accumulation_start as string);
        const now = new Date();
        const days = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
        return { ...s, days_accumulating: days, overdue: days > 90 };
      }
      return { ...s, days_accumulating: null, overdue: false };
    });

    return { waste_streams: enriched };
  });

  // GET /api/compliance/controlled — controlled substance log
  app.get('/api/compliance/controlled', async (request) => {
    const db = getDb();
    const { item_id, page = '1', limit = '50' } = request.query as Record<string, string | undefined>;

    const pageNum = Math.max(1, parseInt(page ?? '1', 10));
    const limitNum = Math.min(200, Math.max(1, parseInt(limit ?? '50', 10)));
    const offset = (pageNum - 1) * limitNum;

    let where = '';
    const params: unknown[] = [];

    if (item_id) {
      where = 'WHERE csl.item_id = ?';
      params.push(item_id);
    }

    const countRow = db.prepare(`SELECT COUNT(*) as total FROM controlled_substance_log csl ${where}`).get(...params) as { total: number };

    const entries = db.prepare(`
      SELECT csl.*, i.name as item_name, u.name as performer_name, w.name as witness_name
      FROM controlled_substance_log csl
      LEFT JOIN items i ON i.id = csl.item_id
      LEFT JOIN users u ON u.id = csl.performed_by
      LEFT JOIN users w ON w.id = csl.witnessed_by
      ${where}
      ORDER BY csl.timestamp DESC
      LIMIT ? OFFSET ?
    `).all(...params, limitNum, offset);

    return {
      entries,
      total: countRow.total,
      page: pageNum,
      limit: limitNum,
    };
  });
}
