// ═══════════════════════════════════════════════
// BioPunk IMS — Report API Routes
// GET /api/reports/* — compliance report data
// ═══════════════════════════════════════════════

import { type FastifyInstance } from 'fastify';
import { getDb } from '../db.js';
import {
  compileTierIIReport,
  compileRCRAReport,
  compileDEAInventory,
  compileHMMPReport,
  compileSDSGapReport,
  compileFullInventoryReport,
} from '../services/report-generator.js';

export async function reportRoutes(app: FastifyInstance) {
  // GET /api/reports/tier-ii — EPCRA Tier II annual chemical inventory
  app.get('/api/reports/tier-ii', async () => {
    const db = getDb();
    return compileTierIIReport(db);
  });

  // GET /api/reports/rcra — RCRA hazardous waste report
  app.get('/api/reports/rcra', async () => {
    const db = getDb();
    return compileRCRAReport(db);
  });

  // GET /api/reports/dea — DEA controlled substance inventory
  app.get('/api/reports/dea', async () => {
    const db = getDb();
    return compileDEAInventory(db);
  });

  // GET /api/reports/hmmp — Hazardous Materials Management Plan
  app.get('/api/reports/hmmp', async () => {
    const db = getDb();
    return compileHMMPReport(db);
  });

  // GET /api/reports/sds-gap — SDS coverage gap analysis
  app.get('/api/reports/sds-gap', async () => {
    const db = getDb();
    return compileSDSGapReport(db);
  });

  // GET /api/reports/inventory — full inventory export
  app.get('/api/reports/inventory', async () => {
    const db = getDb();
    return compileFullInventoryReport(db);
  });
}
