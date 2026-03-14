# BioPunk IMS — Agent Instructions

## Project
BioPunk Lab Inventory Management System. Internal tool for a shared biotech coworking space in San Francisco. Crystal Glass & Brass theme.

## Stack
- Frontend: Vite + React 19 + TypeScript + Tailwind v4 + React Router v7
- Backend: Fastify v5 + TypeScript
- Database: SQLite (better-sqlite3) at `data/biopunk.db`
- State: Zustand v5 + TanStack Query v5
- Charts: Recharts
- Validation: Zod
- Icons: lucide-react

## Commands
```
npm run dev          # Start both frontend (5174) and API (3210)
npm run dev:app      # Vite dev server only
npm run dev:api      # API server only
npm run build        # Production build
npm run db:init      # Initialize database schema
npm run db:seed      # Seed with demo data
npm test             # Run tests (vitest)
```

## Architecture
- `src/app/` — React frontend (components, pages, hooks, stores)
- `src/api/` — Fastify API (routes, middleware, services)
- `src/db/` — SQLite schema and migrations
- `src/shared/` — Shared types, Zod schemas, constants
- `scripts/` — DB init, seed, migration scripts
- `docs/` — Technical spec, compliance matrix

## Design System
Theme: Crystal Glass & Brass. Dark lab background (#0A0E14), glassmorphism panels with backdrop-blur, brass/gold (#C9A96E) accents. BioPunk green (#4A7C59) from brand.

CSS classes in `src/app/index.css`:
- `.glass` / `.glass-static` — frosted glass panels
- `.btn-brass` / `.btn-glass` — button variants
- `.badge-ok/warn/danger/info` — status pills
- `.glass-table` — data table styling
- `.brass-shimmer` — animated gold text
- `.brass-line` / `.brass-ring` — decorative accents

## Key Files
- `src/shared/types/inventory.ts` — All TypeScript interfaces
- `src/db/schema.sql` — Complete database schema with FTS5
- `src/app/components/ui/` — Component library (12 components)
- `src/api/routes/` — API endpoints (items, locations, orders, analytics, compliance)
- `docs/TECHNICAL_SPEC.md` — Full feature specification

## Database
SQLite with WAL mode, foreign keys enabled. FTS5 for full-text search on items. Audit log is immutable (triggers prevent UPDATE/DELETE). 20 seeded items with real CAS numbers.

## Compliance
22 regulatory frameworks tracked. Key modules: threshold monitoring, waste management (RCRA), controlled substances (DEA), audit trail (21 CFR Part 11), report generation (Tier II, TRI).

## Conventions
- Use path aliases: @/, @app/, @api/, @db/, @shared/
- All item quantities are REAL (float) for fractional amounts
- Dates stored as ISO 8601 TEXT in SQLite
- JSON arrays/objects stored as TEXT (parse on read)
- Audit every write operation
- IDs are UUIDs (crypto.randomUUID)
