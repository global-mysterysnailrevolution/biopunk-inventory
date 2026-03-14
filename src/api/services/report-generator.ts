// ═══════════════════════════════════════════════
// BioPunk IMS — Report Generator Service
// Compiles structured data for regulatory reports
// ═══════════════════════════════════════════════

import type Database from 'better-sqlite3';

// ── Report Data Interfaces ─────────────────────

export interface TierIIChemical {
  id: string;
  name: string;
  cas_number: string | null;
  quantity: number;
  unit: string;
  storage_conditions: string | null;
  location_name: string | null;
  is_ehs: boolean;
  nfpa_health: number | null;
  nfpa_flammability: number | null;
  nfpa_instability: number | null;
  ghs_pictograms: string[];
  ghs_signal_word: string | null;
  physical_state: string | null;
  container_type: string | null;
}

export interface TierIIData {
  report_type: 'tier_ii';
  facility_name: string;
  facility_address: string;
  reporting_year: number;
  generated_at: string;
  ehs_chemicals: TierIIChemical[];
  non_ehs_chemicals: TierIIChemical[];
  total_chemicals: number;
  total_ehs: number;
}

export interface RCRAWasteStream {
  id: string;
  waste_code: string;
  waste_description: string;
  quantity: number;
  unit: string;
  generation_date: string;
  accumulation_start: string;
  days_accumulating: number;
  container_type: string | null;
  location_name: string | null;
  status: string;
  manifest_number: string | null;
  transporter: string | null;
  receiving_facility: string | null;
  disposal_method: string | null;
  disposal_date: string | null;
}

export interface RCRAData {
  report_type: 'rcra';
  facility_name: string;
  generator_status: 'LQG' | 'SQG' | 'VSQG';
  generated_at: string;
  waste_streams: RCRAWasteStream[];
  accumulating_count: number;
  overdue_count: number;
  total_quantity_kg: number;
}

export interface DEAItem {
  id: string;
  name: string;
  cas_number: string | null;
  dea_schedule: string;
  quantity: number;
  unit: string;
  location_name: string | null;
  vendor: string | null;
  lot_number: string | null;
  date_received: string | null;
  last_dispensed: string | null;
  usage_count: number;
}

export interface DEAData {
  report_type: 'dea';
  facility_name: string;
  dea_registration: string;
  inventory_date: string;
  generated_at: string;
  controlled_substances: DEAItem[];
  by_schedule: Record<string, DEAItem[]>;
  total_items: number;
}

export interface HMMPItem {
  id: string;
  name: string;
  cas_number: string | null;
  quantity: number;
  unit: string;
  location_name: string | null;
  nfpa_health: number | null;
  nfpa_flammability: number | null;
  nfpa_instability: number | null;
  nfpa_special: string | null;
  storage_conditions: string | null;
  physical_state: string | null;
  ghs_signal_word: string | null;
  dot_hazard_class: string | null;
  dot_un_number: string | null;
}

export interface HMMPData {
  report_type: 'hmmp';
  facility_name: string;
  generated_at: string;
  hazardous_materials: HMMPItem[];
  by_location: Record<string, HMMPItem[]>;
  total_items: number;
  high_health_hazard: number;
  high_flammability: number;
}

export interface SDSGapItem {
  id: string;
  name: string;
  cas_number: string | null;
  vendor: string | null;
  category_name: string | null;
  has_sds: boolean;
  sds_version: string | null;
  sds_last_updated: string | null;
}

export interface SDSGapData {
  report_type: 'sds_gap';
  generated_at: string;
  total_active_items: number;
  items_with_sds: number;
  items_missing_sds: number;
  coverage_percentage: number;
  missing_items: SDSGapItem[];
  items_with_sds_list: SDSGapItem[];
}

export interface InventoryItem {
  id: string;
  name: string;
  cas_number: string | null;
  catalog_number: string | null;
  vendor: string | null;
  manufacturer: string | null;
  category_name: string | null;
  quantity: number;
  unit: string;
  location_name: string | null;
  status: string;
  expiration_date: string | null;
  date_received: string | null;
  lot_number: string | null;
  storage_conditions: string | null;
  is_ehs: boolean;
  is_controlled: boolean;
  dea_schedule: string | null;
  ghs_signal_word: string | null;
}

export interface InventoryData {
  report_type: 'inventory';
  generated_at: string;
  total_items: number;
  active_items: number;
  items: InventoryItem[];
  by_category: Record<string, InventoryItem[]>;
  by_status: Record<string, InventoryItem[]>;
}

// ── Helper: parse JSON safely ──────────────────

function parseJsonArray(val: string | null): string[] {
  if (!val) return [];
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function daysSince(dateStr: string): number {
  const start = new Date(dateStr);
  const now = new Date();
  return Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

const FACILITY_NAME = 'BioPunk Lab';
const FACILITY_ADDRESS = '123 Innovation Drive, San Francisco, CA 94102';
const DEA_REGISTRATION = 'BL-2026-SF-001';

// ── Tier II ────────────────────────────────────

export function compileTierIIReport(db: Database.Database): TierIIData {
  const rows = db.prepare(`
    SELECT
      i.id, i.name, i.cas_number, i.quantity, i.unit,
      i.storage_conditions, i.is_ehs,
      i.nfpa_health, i.nfpa_flammability, i.nfpa_instability,
      i.ghs_pictograms, i.ghs_signal_word, i.physical_state, i.container_type,
      l.name as location_name
    FROM items i
    LEFT JOIN locations l ON l.id = i.location_id
    WHERE i.status = 'active'
    ORDER BY i.is_ehs DESC, i.name
  `).all() as Array<Record<string, unknown>>;

  const chemicals: TierIIChemical[] = rows.map((r) => ({
    id: r.id as string,
    name: r.name as string,
    cas_number: r.cas_number as string | null,
    quantity: r.quantity as number,
    unit: r.unit as string,
    storage_conditions: r.storage_conditions as string | null,
    location_name: r.location_name as string | null,
    is_ehs: Boolean(r.is_ehs),
    nfpa_health: r.nfpa_health as number | null,
    nfpa_flammability: r.nfpa_flammability as number | null,
    nfpa_instability: r.nfpa_instability as number | null,
    ghs_pictograms: parseJsonArray(r.ghs_pictograms as string | null),
    ghs_signal_word: r.ghs_signal_word as string | null,
    physical_state: r.physical_state as string | null,
    container_type: r.container_type as string | null,
  }));

  const ehs = chemicals.filter((c) => c.is_ehs);
  const nonEhs = chemicals.filter((c) => !c.is_ehs);

  return {
    report_type: 'tier_ii',
    facility_name: FACILITY_NAME,
    facility_address: FACILITY_ADDRESS,
    reporting_year: new Date().getFullYear(),
    generated_at: new Date().toISOString(),
    ehs_chemicals: ehs,
    non_ehs_chemicals: nonEhs,
    total_chemicals: chemicals.length,
    total_ehs: ehs.length,
  };
}

// ── RCRA ──────────────────────────────────────

export function compileRCRAReport(db: Database.Database): RCRAData {
  const rows = db.prepare(`
    SELECT
      ws.id, ws.waste_code, ws.waste_description, ws.quantity, ws.unit,
      ws.generation_date, ws.accumulation_start, ws.container_type,
      ws.status, ws.manifest_number, ws.transporter,
      ws.receiving_facility, ws.disposal_method, ws.disposal_date,
      l.name as location_name
    FROM waste_streams ws
    LEFT JOIN locations l ON l.id = ws.container_location_id
    ORDER BY ws.accumulation_start DESC
  `).all() as Array<Record<string, unknown>>;

  const streams: RCRAWasteStream[] = rows.map((r) => {
    const days = r.accumulation_start
      ? daysSince(r.accumulation_start as string)
      : 0;
    return {
      id: r.id as string,
      waste_code: r.waste_code as string,
      waste_description: r.waste_description as string,
      quantity: r.quantity as number,
      unit: r.unit as string,
      generation_date: r.generation_date as string,
      accumulation_start: r.accumulation_start as string,
      days_accumulating: days,
      container_type: r.container_type as string | null,
      location_name: r.location_name as string | null,
      status: r.status as string,
      manifest_number: r.manifest_number as string | null,
      transporter: r.transporter as string | null,
      receiving_facility: r.receiving_facility as string | null,
      disposal_method: r.disposal_method as string | null,
      disposal_date: r.disposal_date as string | null,
    };
  });

  const accumulating = streams.filter((s) => s.status === 'accumulating');
  const overdue = accumulating.filter((s) => s.days_accumulating > 90);

  // Estimate total kg (rough: assume 1 L ≈ 1 kg for liquids)
  const totalQtyKg = streams.reduce((sum, s) => sum + s.quantity, 0);

  // Generator status: >1000 kg/mo = LQG, 100-1000 = SQG, <100 = VSQG
  const generatorStatus: 'LQG' | 'SQG' | 'VSQG' =
    totalQtyKg > 1000 ? 'LQG' : totalQtyKg > 100 ? 'SQG' : 'VSQG';

  return {
    report_type: 'rcra',
    facility_name: FACILITY_NAME,
    generator_status: generatorStatus,
    generated_at: new Date().toISOString(),
    waste_streams: streams,
    accumulating_count: accumulating.length,
    overdue_count: overdue.length,
    total_quantity_kg: Math.round(totalQtyKg * 10) / 10,
  };
}

// ── DEA ───────────────────────────────────────

export function compileDEAInventory(db: Database.Database): DEAData {
  const rows = db.prepare(`
    SELECT
      i.id, i.name, i.cas_number, i.dea_schedule, i.quantity, i.unit,
      i.vendor, i.lot_number, i.date_received,
      l.name as location_name
    FROM items i
    LEFT JOIN locations l ON l.id = i.location_id
    WHERE i.status = 'active' AND i.dea_schedule IS NOT NULL AND i.dea_schedule != 'null'
    ORDER BY i.dea_schedule, i.name
  `).all() as Array<Record<string, unknown>>;

  // Get last dispensed and usage count from controlled_substance_log
  const usageData = db.prepare(`
    SELECT
      item_id,
      MAX(timestamp) as last_dispensed,
      COUNT(*) as usage_count
    FROM controlled_substance_log
    WHERE action = 'dispensed'
    GROUP BY item_id
  `).all() as Array<{ item_id: string; last_dispensed: string; usage_count: number }>;

  const usageMap = new Map(usageData.map((u) => [u.item_id, u]));

  const substances: DEAItem[] = rows.map((r) => {
    const usage = usageMap.get(r.id as string);
    return {
      id: r.id as string,
      name: r.name as string,
      cas_number: r.cas_number as string | null,
      dea_schedule: r.dea_schedule as string,
      quantity: r.quantity as number,
      unit: r.unit as string,
      location_name: r.location_name as string | null,
      vendor: r.vendor as string | null,
      lot_number: r.lot_number as string | null,
      date_received: r.date_received as string | null,
      last_dispensed: usage?.last_dispensed ?? null,
      usage_count: usage?.usage_count ?? 0,
    };
  });

  // Group by schedule
  const bySchedule: Record<string, DEAItem[]> = {};
  for (const s of substances) {
    const sched = s.dea_schedule;
    if (!bySchedule[sched]) bySchedule[sched] = [];
    bySchedule[sched].push(s);
  }

  return {
    report_type: 'dea',
    facility_name: FACILITY_NAME,
    dea_registration: DEA_REGISTRATION,
    inventory_date: new Date().toISOString().split('T')[0],
    generated_at: new Date().toISOString(),
    controlled_substances: substances,
    by_schedule: bySchedule,
    total_items: substances.length,
  };
}

// ── HMMP ──────────────────────────────────────

export function compileHMMPReport(db: Database.Database): HMMPData {
  const rows = db.prepare(`
    SELECT
      i.id, i.name, i.cas_number, i.quantity, i.unit,
      i.nfpa_health, i.nfpa_flammability, i.nfpa_instability, i.nfpa_special,
      i.storage_conditions, i.physical_state, i.ghs_signal_word,
      i.dot_hazard_class, i.dot_un_number,
      l.name as location_name
    FROM items i
    LEFT JOIN locations l ON l.id = i.location_id
    WHERE i.status = 'active'
      AND (
        i.nfpa_health > 0 OR i.nfpa_flammability > 0 OR i.nfpa_instability > 0
        OR i.ghs_signal_word = 'Danger'
        OR i.dot_hazard_class IS NOT NULL
      )
    ORDER BY l.name, i.name
  `).all() as Array<Record<string, unknown>>;

  const materials: HMMPItem[] = rows.map((r) => ({
    id: r.id as string,
    name: r.name as string,
    cas_number: r.cas_number as string | null,
    quantity: r.quantity as number,
    unit: r.unit as string,
    location_name: r.location_name as string | null,
    nfpa_health: r.nfpa_health as number | null,
    nfpa_flammability: r.nfpa_flammability as number | null,
    nfpa_instability: r.nfpa_instability as number | null,
    nfpa_special: r.nfpa_special as string | null,
    storage_conditions: r.storage_conditions as string | null,
    physical_state: r.physical_state as string | null,
    ghs_signal_word: r.ghs_signal_word as string | null,
    dot_hazard_class: r.dot_hazard_class as string | null,
    dot_un_number: r.dot_un_number as string | null,
  }));

  // Group by location
  const byLocation: Record<string, HMMPItem[]> = {};
  for (const m of materials) {
    const loc = m.location_name ?? 'Unknown Location';
    if (!byLocation[loc]) byLocation[loc] = [];
    byLocation[loc].push(m);
  }

  const highHealth = materials.filter((m) => (m.nfpa_health ?? 0) >= 3).length;
  const highFlammability = materials.filter((m) => (m.nfpa_flammability ?? 0) >= 3).length;

  return {
    report_type: 'hmmp',
    facility_name: FACILITY_NAME,
    generated_at: new Date().toISOString(),
    hazardous_materials: materials,
    by_location: byLocation,
    total_items: materials.length,
    high_health_hazard: highHealth,
    high_flammability: highFlammability,
  };
}

// ── SDS Gap ───────────────────────────────────

export function compileSDSGapReport(db: Database.Database): SDSGapData {
  const rows = db.prepare(`
    SELECT
      i.id, i.name, i.cas_number, i.vendor,
      i.sds_file_id, i.sds_version, i.sds_last_updated,
      i.ghs_pictograms,
      c.name as category_name
    FROM items i
    LEFT JOIN categories c ON c.id = i.category_id
    WHERE i.status = 'active'
    ORDER BY i.name
  `).all() as Array<Record<string, unknown>>;

  const allItems: SDSGapItem[] = rows.map((r) => {
    const hasSds =
      Boolean(r.sds_file_id) ||
      parseJsonArray(r.ghs_pictograms as string | null).length > 0;
    return {
      id: r.id as string,
      name: r.name as string,
      cas_number: r.cas_number as string | null,
      vendor: r.vendor as string | null,
      category_name: r.category_name as string | null,
      has_sds: hasSds,
      sds_version: r.sds_version as string | null,
      sds_last_updated: r.sds_last_updated as string | null,
    };
  });

  const withSds = allItems.filter((i) => i.has_sds);
  const missingSds = allItems.filter((i) => !i.has_sds);
  const coverage =
    allItems.length > 0
      ? Math.round((withSds.length / allItems.length) * 1000) / 10
      : 100;

  return {
    report_type: 'sds_gap',
    generated_at: new Date().toISOString(),
    total_active_items: allItems.length,
    items_with_sds: withSds.length,
    items_missing_sds: missingSds.length,
    coverage_percentage: coverage,
    missing_items: missingSds,
    items_with_sds_list: withSds,
  };
}

// ── Full Inventory ─────────────────────────────

export function compileFullInventoryReport(db: Database.Database): InventoryData {
  const rows = db.prepare(`
    SELECT
      i.id, i.name, i.cas_number, i.catalog_number, i.vendor, i.manufacturer,
      i.quantity, i.unit, i.status,
      i.expiration_date, i.date_received, i.lot_number, i.storage_conditions,
      i.is_ehs, i.dea_schedule, i.ghs_signal_word,
      c.name as category_name,
      l.name as location_name
    FROM items i
    LEFT JOIN categories c ON c.id = i.category_id
    LEFT JOIN locations l ON l.id = i.location_id
    ORDER BY i.status, c.name, i.name
  `).all() as Array<Record<string, unknown>>;

  const items: InventoryItem[] = rows.map((r) => ({
    id: r.id as string,
    name: r.name as string,
    cas_number: r.cas_number as string | null,
    catalog_number: r.catalog_number as string | null,
    vendor: r.vendor as string | null,
    manufacturer: r.manufacturer as string | null,
    category_name: r.category_name as string | null,
    quantity: r.quantity as number,
    unit: r.unit as string,
    location_name: r.location_name as string | null,
    status: r.status as string,
    expiration_date: r.expiration_date as string | null,
    date_received: r.date_received as string | null,
    lot_number: r.lot_number as string | null,
    storage_conditions: r.storage_conditions as string | null,
    is_ehs: Boolean(r.is_ehs),
    is_controlled: Boolean(r.dea_schedule && r.dea_schedule !== 'null'),
    dea_schedule: r.dea_schedule as string | null,
    ghs_signal_word: r.ghs_signal_word as string | null,
  }));

  const active = items.filter((i) => i.status === 'active');

  // Group by category
  const byCategory: Record<string, InventoryItem[]> = {};
  for (const item of items) {
    const cat = item.category_name ?? 'Uncategorized';
    if (!byCategory[cat]) byCategory[cat] = [];
    byCategory[cat].push(item);
  }

  // Group by status
  const byStatus: Record<string, InventoryItem[]> = {};
  for (const item of items) {
    if (!byStatus[item.status]) byStatus[item.status] = [];
    byStatus[item.status].push(item);
  }

  return {
    report_type: 'inventory',
    generated_at: new Date().toISOString(),
    total_items: items.length,
    active_items: active.length,
    items,
    by_category: byCategory,
    by_status: byStatus,
  };
}
