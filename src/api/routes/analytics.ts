// ═══════════════════════════════════════════════
// BioPunk IMS — Analytics Routes
// Dashboard metrics + spend analytics
// ═══════════════════════════════════════════════

import { type FastifyInstance } from 'fastify';
import { getDb } from '../db.js';

export async function analyticsRoutes(app: FastifyInstance) {
  // GET /api/analytics/dashboard
  app.get('/api/analytics/dashboard', async () => {
    const db = getDb();

    // Total and active counts
    const totalItems = (db.prepare('SELECT COUNT(*) as c FROM items').get() as { c: number }).c;
    const activeItems = (db.prepare("SELECT COUNT(*) as c FROM items WHERE status = 'active'").get() as { c: number }).c;

    // Low stock: items where quantity <= min_quantity and min_quantity is set
    const lowStockCount = (db.prepare(
      "SELECT COUNT(*) as c FROM items WHERE min_quantity IS NOT NULL AND quantity <= min_quantity AND status = 'active'"
    ).get() as { c: number }).c;

    // Expiring within 30 days
    const expiringSoonCount = (db.prepare(
      "SELECT COUNT(*) as c FROM items WHERE expiration_date IS NOT NULL AND expiration_date <= date('now', '+30 days') AND expiration_date > date('now') AND status = 'active'"
    ).get() as { c: number }).c;

    // Already expired
    const expiredCount = (db.prepare(
      "SELECT COUNT(*) as c FROM items WHERE expiration_date IS NOT NULL AND expiration_date <= date('now') AND status = 'active'"
    ).get() as { c: number }).c;

    // Pending orders
    const pendingOrders = (db.prepare(
      "SELECT COUNT(*) as c FROM orders WHERE status IN ('requested', 'approved', 'ordered', 'confirmed', 'backordered', 'shipped')"
    ).get() as { c: number }).c;

    // Items by status
    const statusRows = db.prepare(
      'SELECT status, COUNT(*) as count FROM items GROUP BY status'
    ).all() as Array<{ status: string; count: number }>;

    const items_by_status: Record<string, number> = {};
    for (const row of statusRows) {
      items_by_status[row.status] = row.count;
    }

    // Items by owner type
    const ownerRows = db.prepare(
      'SELECT owner_type, COUNT(*) as count FROM items GROUP BY owner_type'
    ).all() as Array<{ owner_type: string; count: number }>;

    const items_by_owner_type: Record<string, number> = {};
    for (const row of ownerRows) {
      items_by_owner_type[row.owner_type] = row.count;
    }

    // Recent activity (last 20 audit entries)
    const recent_activity = db.prepare(
      'SELECT * FROM audit_log ORDER BY timestamp DESC LIMIT 20'
    ).all();

    // Spend this month
    const total_spend_mtd = (db.prepare(`
      SELECT COALESCE(SUM(total_price), 0) as total
      FROM orders
      WHERE status = 'received'
        AND actual_delivery >= date('now', 'start of month')
    `).get() as { total: number }).total;

    // Alerts
    const alerts: Array<Record<string, unknown>> = [];

    // Low stock alerts
    const lowStockItems = db.prepare(`
      SELECT id, name, quantity, unit, min_quantity
      FROM items
      WHERE min_quantity IS NOT NULL AND quantity <= min_quantity AND status = 'active'
      LIMIT 10
    `).all() as Array<Record<string, unknown>>;

    for (const item of lowStockItems) {
      alerts.push({
        id: `low-${item.id}`,
        type: 'low_stock',
        severity: (item.quantity as number) === 0 ? 'critical' : 'warning',
        title: `Low stock: ${item.name}`,
        message: `${item.quantity} ${item.unit} remaining (min: ${item.min_quantity})`,
        item_id: item.id,
        created_at: new Date().toISOString(),
        dismissed: false,
      });
    }

    // Expiring soon alerts
    const expiringItems = db.prepare(`
      SELECT id, name, expiration_date
      FROM items
      WHERE expiration_date IS NOT NULL
        AND expiration_date <= date('now', '+30 days')
        AND expiration_date > date('now')
        AND status = 'active'
      LIMIT 10
    `).all() as Array<Record<string, unknown>>;

    for (const item of expiringItems) {
      alerts.push({
        id: `exp-${item.id}`,
        type: 'expiring',
        severity: 'warning',
        title: `Expiring soon: ${item.name}`,
        message: `Expires on ${item.expiration_date}`,
        item_id: item.id,
        created_at: new Date().toISOString(),
        dismissed: false,
      });
    }

    // Expired alerts
    const expiredItems = db.prepare(`
      SELECT id, name, expiration_date
      FROM items
      WHERE expiration_date IS NOT NULL
        AND expiration_date <= date('now')
        AND status = 'active'
      LIMIT 10
    `).all() as Array<Record<string, unknown>>;

    for (const item of expiredItems) {
      alerts.push({
        id: `expired-${item.id}`,
        type: 'expired',
        severity: 'critical',
        title: `Expired: ${item.name}`,
        message: `Expired on ${item.expiration_date}`,
        item_id: item.id,
        created_at: new Date().toISOString(),
        dismissed: false,
      });
    }

    // Compliance score (simplified: % of items with complete safety data)
    const itemsWithSds = (db.prepare(
      "SELECT COUNT(*) as c FROM items WHERE (sds_file_id IS NOT NULL OR ghs_pictograms != '[]') AND status = 'active' AND category_id IS NOT NULL"
    ).get() as { c: number }).c;
    const compliance_score = activeItems > 0 ? Math.round((itemsWithSds / activeItems) * 100) : 100;

    return {
      total_items: totalItems,
      active_items: activeItems,
      low_stock_count: lowStockCount,
      expiring_soon_count: expiringSoonCount,
      expired_count: expiredCount,
      pending_orders: pendingOrders,
      compliance_score,
      total_spend_mtd,
      items_by_status,
      items_by_owner_type,
      recent_activity,
      alerts,
    };
  });

  // GET /api/analytics/spend — spend data
  app.get('/api/analytics/spend', async (request) => {
    const db = getDb();
    const { period = '12m' } = request.query as { period?: string };

    // Parse period
    let dateFilter: string;
    if (period === '3m') {
      dateFilter = "date('now', '-3 months')";
    } else if (period === '6m') {
      dateFilter = "date('now', '-6 months')";
    } else {
      dateFilter = "date('now', '-12 months')";
    }

    // Spend by vendor
    const by_vendor = db.prepare(`
      SELECT vendor, SUM(total_price) as total, COUNT(*) as order_count
      FROM orders
      WHERE status = 'received' AND actual_delivery >= ${dateFilter} AND vendor IS NOT NULL
      GROUP BY vendor
      ORDER BY total DESC
    `).all();

    // Spend by month
    const by_month = db.prepare(`
      SELECT strftime('%Y-%m', actual_delivery) as month, SUM(total_price) as total, COUNT(*) as order_count
      FROM orders
      WHERE status = 'received' AND actual_delivery >= ${dateFilter}
      GROUP BY month
      ORDER BY month
    `).all();

    // Spend by spend code
    const by_spend_code = db.prepare(`
      SELECT sc.code, sc.description, sc.budget_amount, sc.spent_amount,
        CASE WHEN sc.budget_amount > 0 THEN ROUND(sc.spent_amount / sc.budget_amount * 100, 1) ELSE 0 END as utilization_pct
      FROM spend_codes sc
      WHERE sc.is_active = 1
      ORDER BY sc.spent_amount DESC
    `).all();

    // Total spend
    const total = (db.prepare(`
      SELECT COALESCE(SUM(total_price), 0) as total
      FROM orders
      WHERE status = 'received' AND actual_delivery >= ${dateFilter}
    `).get() as { total: number }).total;

    return {
      total,
      period,
      by_vendor,
      by_month,
      by_spend_code,
    };
  });
}
