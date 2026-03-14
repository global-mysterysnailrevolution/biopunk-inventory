-- ═══════════════════════════════════════════════════
-- BioPunk IMS — SQLite Database Schema
-- Crystal Glass & Brass
-- ═══════════════════════════════════════════════════

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- ── Teams ─────────────────────────────────────────

CREATE TABLE IF NOT EXISTS teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  lead_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── Users ─────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','lab_manager','team_lead','researcher','viewer')),
  team_id TEXT REFERENCES teams(id),
  avatar_url TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── Categories ────────────────────────────────────

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  parent_id TEXT REFERENCES categories(id),
  description TEXT,
  icon TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE(name, parent_id)
);

-- ── Locations ─────────────────────────────────────

CREATE TABLE IF NOT EXISTS locations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  parent_id TEXT REFERENCES locations(id),
  type TEXT NOT NULL CHECK (type IN ('building','floor','room','zone','unit','shelf','rack','box','position')),
  description TEXT,
  floor_plan_image_id TEXT,
  grid_rows INTEGER,
  grid_cols INTEGER,
  temp_min REAL,
  temp_max REAL,
  humidity_min REAL,
  humidity_max REAL,
  compatibility_group TEXT,
  ventilation_required INTEGER NOT NULL DEFAULT 0,
  access_restricted INTEGER NOT NULL DEFAULT 0,
  qr_code TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','maintenance')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── Items ─────────────────────────────────────────

CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cas_number TEXT,
  catalog_number TEXT,
  vendor TEXT,
  manufacturer TEXT,
  category_id TEXT REFERENCES categories(id),
  subcategory_id TEXT REFERENCES categories(id),
  description TEXT,
  notes TEXT,

  -- Quantity
  quantity REAL NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'each',
  min_quantity REAL,
  max_quantity REAL,

  -- Location
  location_id TEXT REFERENCES locations(id),
  grid_position TEXT,
  container_type TEXT,
  container_size TEXT,

  -- Batch / Lot
  lot_number TEXT,
  batch_number TEXT,
  coa_file_id TEXT,

  -- Dates
  date_received TEXT,
  date_opened TEXT,
  expiration_date TEXT,
  shelf_life_days INTEGER,

  -- Ownership
  owner_type TEXT NOT NULL DEFAULT 'common' CHECK (owner_type IN ('common','team','individual')),
  owner_id TEXT,

  -- Storage
  storage_temp_min REAL,
  storage_temp_max REAL,
  storage_conditions TEXT,
  physical_state TEXT CHECK (physical_state IN ('solid','liquid','gas','mixture')),

  -- Chemical properties
  molecular_weight REAL,
  molecular_formula TEXT,
  density REAL,

  -- SDS
  sds_file_id TEXT,
  sds_version TEXT,
  sds_last_updated TEXT,

  -- GHS
  ghs_pictograms TEXT NOT NULL DEFAULT '[]', -- JSON array
  ghs_signal_word TEXT,
  ghs_hazard_statements TEXT NOT NULL DEFAULT '[]', -- JSON array

  -- NFPA 704
  nfpa_health INTEGER CHECK (nfpa_health BETWEEN 0 AND 4),
  nfpa_flammability INTEGER CHECK (nfpa_flammability BETWEEN 0 AND 4),
  nfpa_instability INTEGER CHECK (nfpa_instability BETWEEN 0 AND 4),
  nfpa_special TEXT,

  -- Regulatory flags
  dea_schedule TEXT,
  is_ehs INTEGER NOT NULL DEFAULT 0,
  is_tri_reportable INTEGER NOT NULL DEFAULT 0,
  is_tsca_listed INTEGER NOT NULL DEFAULT 0,
  is_cfats_coi INTEGER NOT NULL DEFAULT 0,
  cwc_schedule TEXT,
  is_select_agent INTEGER NOT NULL DEFAULT 0,
  is_radioactive INTEGER NOT NULL DEFAULT 0,

  -- Radioactive
  isotope TEXT,
  activity_amount REAL,
  activity_unit TEXT,
  half_life TEXT,

  -- RCRA
  rcra_waste_codes TEXT NOT NULL DEFAULT '[]', -- JSON array

  -- DOT
  dot_shipping_name TEXT,
  dot_un_number TEXT,
  dot_hazard_class TEXT,
  dot_packing_group TEXT,

  -- Status
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','depleted','expired','quarantined','disposed')),
  tags TEXT NOT NULL DEFAULT '[]', -- JSON array
  custom_fields TEXT NOT NULL DEFAULT '{}', -- JSON object

  -- Audit
  created_by TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Full-text search
CREATE VIRTUAL TABLE IF NOT EXISTS items_fts USING fts5(
  name, cas_number, catalog_number, vendor, manufacturer,
  description, notes, tags,
  content='items',
  content_rowid='rowid'
);

-- Triggers to keep FTS in sync
CREATE TRIGGER IF NOT EXISTS items_ai AFTER INSERT ON items BEGIN
  INSERT INTO items_fts(rowid, name, cas_number, catalog_number, vendor, manufacturer, description, notes, tags)
  VALUES (new.rowid, new.name, new.cas_number, new.catalog_number, new.vendor, new.manufacturer, new.description, new.notes, new.tags);
END;

CREATE TRIGGER IF NOT EXISTS items_ad AFTER DELETE ON items BEGIN
  INSERT INTO items_fts(items_fts, rowid, name, cas_number, catalog_number, vendor, manufacturer, description, notes, tags)
  VALUES ('delete', old.rowid, old.name, old.cas_number, old.catalog_number, old.vendor, old.manufacturer, old.description, old.notes, old.tags);
END;

CREATE TRIGGER IF NOT EXISTS items_au AFTER UPDATE ON items BEGIN
  INSERT INTO items_fts(items_fts, rowid, name, cas_number, catalog_number, vendor, manufacturer, description, notes, tags)
  VALUES ('delete', old.rowid, old.name, old.cas_number, old.catalog_number, old.vendor, old.manufacturer, old.description, old.notes, old.tags);
  INSERT INTO items_fts(rowid, name, cas_number, catalog_number, vendor, manufacturer, description, notes, tags)
  VALUES (new.rowid, new.name, new.cas_number, new.catalog_number, new.vendor, new.manufacturer, new.description, new.notes, new.tags);
END;

-- ── Spend Codes ───────────────────────────────────

CREATE TABLE IF NOT EXISTS spend_codes (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('project','grant','fund','requisition','purchase_order')),
  description TEXT,
  persistent INTEGER NOT NULL DEFAULT 1,
  budget_amount REAL,
  spent_amount REAL NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── Orders ────────────────────────────────────────

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  item_id TEXT REFERENCES items(id),
  item_name TEXT NOT NULL,
  requested_by TEXT NOT NULL REFERENCES users(id),
  approved_by TEXT REFERENCES users(id),
  quantity REAL NOT NULL,
  unit TEXT NOT NULL,
  vendor TEXT,
  catalog_number TEXT,
  unit_price REAL,
  total_price REAL,
  spend_code_id TEXT REFERENCES spend_codes(id),
  grant_code TEXT,
  project_code TEXT,
  status TEXT NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested','approved','rejected','ordered','confirmed','backordered','shipped','received','cancelled','returned')),
  tracking_number TEXT,
  estimated_delivery TEXT,
  actual_delivery TEXT,
  return_reason TEXT,
  cancel_reason TEXT,
  packing_slip_file_id TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── Audit Log (Immutable) ─────────────────────────

CREATE TABLE IF NOT EXISTS audit_log (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('create','update','delete','checkout','return','transfer','dispose','dispense','receive')),
  field_name TEXT,
  old_value TEXT,
  new_value TEXT,
  reason TEXT,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  ip_address TEXT,
  signature_hash TEXT NOT NULL,
  timestamp TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Prevent audit log modifications
CREATE TRIGGER IF NOT EXISTS audit_no_update BEFORE UPDATE ON audit_log BEGIN
  SELECT RAISE(ABORT, 'Audit log entries cannot be modified');
END;

CREATE TRIGGER IF NOT EXISTS audit_no_delete BEFORE DELETE ON audit_log BEGIN
  SELECT RAISE(ABORT, 'Audit log entries cannot be deleted');
END;

-- ── Compliance Reports ────────────────────────────

CREATE TABLE IF NOT EXISTS compliance_reports (
  id TEXT PRIMARY KEY,
  report_type TEXT NOT NULL CHECK (report_type IN ('tier_ii','tri','rcra_biennial','dea_inventory','hmmp','chp','waste_manifest','dot_shipping')),
  period_start TEXT NOT NULL,
  period_end TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','submitted','accepted')),
  data TEXT NOT NULL DEFAULT '{}',
  pdf_file_id TEXT,
  generated_by TEXT NOT NULL REFERENCES users(id),
  generated_at TEXT NOT NULL DEFAULT (datetime('now')),
  submitted_by TEXT REFERENCES users(id),
  submitted_at TEXT,
  notes TEXT
);

-- ── Waste Streams ─────────────────────────────────

CREATE TABLE IF NOT EXISTS waste_streams (
  id TEXT PRIMARY KEY,
  item_id TEXT REFERENCES items(id),
  waste_code TEXT NOT NULL,
  waste_description TEXT NOT NULL,
  quantity REAL NOT NULL,
  unit TEXT NOT NULL,
  generation_date TEXT NOT NULL,
  accumulation_start TEXT NOT NULL,
  container_type TEXT,
  container_location_id TEXT REFERENCES locations(id),
  status TEXT NOT NULL DEFAULT 'accumulating'
    CHECK (status IN ('accumulating','manifested','shipped','disposed')),
  manifest_number TEXT,
  transporter TEXT,
  receiving_facility TEXT,
  disposal_method TEXT,
  disposal_date TEXT,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── Controlled Substance Log ──────────────────────

CREATE TABLE IF NOT EXISTS controlled_substance_log (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES items(id),
  action TEXT NOT NULL CHECK (action IN ('received','dispensed','transferred','disposed','inventoried','adjusted')),
  quantity REAL NOT NULL,
  balance_after REAL NOT NULL,
  unit TEXT NOT NULL,
  purpose TEXT,
  project TEXT,
  protocol TEXT,
  performed_by TEXT NOT NULL REFERENCES users(id),
  witnessed_by TEXT REFERENCES users(id),
  dea_form_number TEXT,
  notes TEXT,
  timestamp TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── Item Checkouts ────────────────────────────────

CREATE TABLE IF NOT EXISTS checkouts (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES items(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  quantity REAL NOT NULL,
  checked_out_at TEXT NOT NULL DEFAULT (datetime('now')),
  returned_at TEXT,
  notes TEXT
);

-- ── Files ─────────────────────────────────────────

CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  storage_path TEXT NOT NULL,
  uploaded_by TEXT NOT NULL REFERENCES users(id),
  uploaded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── Notifications ─────────────────────────────────

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  type TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('info','warning','critical')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  item_id TEXT,
  is_read INTEGER NOT NULL DEFAULT 0,
  dismissed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── Indexes ───────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_items_cas ON items(cas_number);
CREATE INDEX IF NOT EXISTS idx_items_catalog ON items(catalog_number);
CREATE INDEX IF NOT EXISTS idx_items_location ON items(location_id);
CREATE INDEX IF NOT EXISTS idx_items_status ON items(status);
CREATE INDEX IF NOT EXISTS idx_items_owner ON items(owner_type, owner_id);
CREATE INDEX IF NOT EXISTS idx_items_expiration ON items(expiration_date);
CREATE INDEX IF NOT EXISTS idx_items_category ON items(category_id);
CREATE INDEX IF NOT EXISTS idx_items_dea ON items(dea_schedule) WHERE dea_schedule IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_items_radioactive ON items(is_radioactive) WHERE is_radioactive = 1;
CREATE INDEX IF NOT EXISTS idx_items_select_agent ON items(is_select_agent) WHERE is_select_agent = 1;

CREATE INDEX IF NOT EXISTS idx_locations_parent ON locations(parent_id);
CREATE INDEX IF NOT EXISTS idx_locations_type ON locations(type);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_requester ON orders(requested_by);

CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_log(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_log(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_log(user_id);

CREATE INDEX IF NOT EXISTS idx_waste_status ON waste_streams(status);
CREATE INDEX IF NOT EXISTS idx_waste_accumulation ON waste_streams(accumulation_start);

CREATE INDEX IF NOT EXISTS idx_controlled_item ON controlled_substance_log(item_id);
CREATE INDEX IF NOT EXISTS idx_controlled_timestamp ON controlled_substance_log(timestamp);

CREATE INDEX IF NOT EXISTS idx_checkouts_item ON checkouts(item_id);
CREATE INDEX IF NOT EXISTS idx_checkouts_user ON checkouts(user_id);
CREATE INDEX IF NOT EXISTS idx_checkouts_open ON checkouts(returned_at) WHERE returned_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
