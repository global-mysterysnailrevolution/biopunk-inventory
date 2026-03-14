// ═══════════════════════════════════════════════
// BioPunk IMS — Fastify API Server
// Crystal Glass & Brass
// ═══════════════════════════════════════════════

import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDb, getDb, closeDb } from './db.js';
import { itemRoutes } from './routes/items.js';
import { locationRoutes } from './routes/locations.js';
import { orderRoutes } from './routes/orders.js';
import { analyticsRoutes } from './routes/analytics.js';
import { complianceRoutes } from './routes/compliance.js';
import { agentRoutes } from './routes/agent.js';
import { reportRoutes } from './routes/reports.js';
import { importRoutes } from './routes/import.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PORT = parseInt(process.env.PORT || '3210', 10);
const HOST = '0.0.0.0';

async function main() {
  // Initialize database (auto-creates data/ dir, runs schema)
  console.log('[BioPunk] Initializing database...');
  initDb();

  // Run agent schema (creates agent_sessions, webhooks, agent_messages tables)
  const agentSchemaPath = resolve(__dirname, '../db/agent-schema.sql');
  try {
    const agentSchema = readFileSync(agentSchemaPath, 'utf-8');
    getDb().exec(agentSchema);
    console.log('[BioPunk] Agent schema ready.');
  } catch (err) {
    console.warn('[BioPunk] Warning: Could not load agent schema:', (err as Error).message);
  }

  // Run pending migrations from src/db/migrations/
  const migrationsDir = resolve(__dirname, '../db/migrations');
  try {
    getDb().exec(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename TEXT PRIMARY KEY,
        applied_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);
    if (existsSync(migrationsDir)) {
      const files = readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();
      for (const filename of files) {
        const already = getDb().prepare('SELECT filename FROM schema_migrations WHERE filename = ?').get(filename);
        if (!already) {
          const sql = readFileSync(resolve(migrationsDir, filename), 'utf-8');
          getDb().exec(sql);
          getDb().prepare('INSERT INTO schema_migrations (filename) VALUES (?)').run(filename);
          console.log(`[BioPunk] Migration applied: ${filename}`);
        }
      }
    }
  } catch (err) {
    console.warn('[BioPunk] Warning: Migration error:', (err as Error).message);
  }

  console.log('[BioPunk] Database ready.');

  // Create Fastify instance
  const app = Fastify({
    logger: {
      level: 'info',
      transport: {
        target: 'pino-pretty',
        options: { translateTime: 'HH:MM:ss', ignore: 'pid,hostname' },
      },
    },
  });

  // Register CORS
  await app.register(cors, {
    origin: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  // Serve static frontend in production
  const distPath = resolve(__dirname, '../../dist');
  if (existsSync(distPath)) {
    await app.register(fastifyStatic, {
      root: distPath,
      prefix: '/',
      wildcard: false,
    });
    // SPA fallback: serve index.html for non-API routes
    app.setNotFoundHandler((request, reply) => {
      if (request.url.startsWith('/api/')) {
        reply.status(404).send({ error: 'Not Found' });
      } else {
        reply.sendFile('index.html');
      }
    });
  }

  // Health check
  app.get('/api/health', async () => ({
    status: 'ok',
    name: 'BioPunk IMS',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  }));

  // Register routes
  await app.register(itemRoutes);
  await app.register(locationRoutes);
  await app.register(orderRoutes);
  await app.register(analyticsRoutes);
  await app.register(complianceRoutes);
  await app.register(agentRoutes);
  await app.register(reportRoutes);
  await app.register(importRoutes);

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`\n[BioPunk] Received ${signal}. Shutting down gracefully...`);
    await app.close();
    closeDb();
    console.log('[BioPunk] Server closed.');
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  // Start
  try {
    await app.listen({ port: PORT, host: HOST });
    console.log(`[BioPunk] API server running on http://localhost:${PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

main();
