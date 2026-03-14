// ═══════════════════════════════════════════════
// BioPunk IMS — Core Type Definitions
// ═══════════════════════════════════════════════

// ── Item ──────────────────────────────────────

export type ItemStatus = 'active' | 'depleted' | 'expired' | 'quarantined' | 'disposed';
export type PhysicalState = 'solid' | 'liquid' | 'gas' | 'mixture';
export type OwnerType = 'common' | 'team' | 'individual';
export type ContainerType = 'bottle' | 'vial' | 'tube' | 'box' | 'bag' | 'drum' | 'cylinder' | 'ampule' | 'plate' | 'flask' | 'other';
export type DEASchedule = 'I' | 'II' | 'III' | 'IV' | 'V' | 'list-I' | 'list-II' | null;
export type CWCSchedule = '1' | '2' | '3' | null;

export type GHSPictogram =
  | 'explosive'
  | 'flammable'
  | 'oxidizer'
  | 'compressed-gas'
  | 'corrosive'
  | 'toxic'
  | 'irritant'
  | 'health-hazard'
  | 'environment';

export type GHSSignalWord = 'Danger' | 'Warning' | null;

export interface Item {
  id: string;
  name: string;
  cas_number: string | null;
  catalog_number: string | null;
  vendor: string | null;
  manufacturer: string | null;
  category_id: string | null;
  subcategory_id: string | null;
  description: string | null;
  notes: string | null;

  // Quantity
  quantity: number;
  unit: string;
  min_quantity: number | null;  // par level
  max_quantity: number | null;

  // Location
  location_id: string | null;
  grid_position: string | null; // "A3", "B7" etc.
  container_type: ContainerType | null;
  container_size: string | null;

  // Batch / Lot
  lot_number: string | null;
  batch_number: string | null;
  coa_file_id: string | null;

  // Dates
  date_received: string | null;
  date_opened: string | null;
  expiration_date: string | null;
  shelf_life_days: number | null;

  // Ownership
  owner_type: OwnerType;
  owner_id: string | null;

  // Storage
  storage_temp_min: number | null;
  storage_temp_max: number | null;
  storage_conditions: string | null;
  physical_state: PhysicalState | null;

  // Chemical properties
  molecular_weight: number | null;
  molecular_formula: string | null;
  density: number | null;

  // SDS
  sds_file_id: string | null;
  sds_version: string | null;
  sds_last_updated: string | null;

  // GHS
  ghs_pictograms: GHSPictogram[];
  ghs_signal_word: GHSSignalWord;
  ghs_hazard_statements: string[];

  // NFPA 704
  nfpa_health: number | null;      // 0-4
  nfpa_flammability: number | null; // 0-4
  nfpa_instability: number | null;  // 0-4
  nfpa_special: string | null;      // W, OX, SA, etc.

  // Regulatory flags
  dea_schedule: DEASchedule;
  is_ehs: boolean;
  is_tri_reportable: boolean;
  is_tsca_listed: boolean;
  is_cfats_coi: boolean;
  cwc_schedule: CWCSchedule;
  is_select_agent: boolean;
  is_radioactive: boolean;

  // Radioactive specific
  isotope: string | null;
  activity_amount: number | null;
  activity_unit: string | null;
  half_life: string | null;

  // RCRA
  rcra_waste_codes: string[];

  // DOT
  dot_shipping_name: string | null;
  dot_un_number: string | null;
  dot_hazard_class: string | null;
  dot_packing_group: string | null;

  // Status
  status: ItemStatus;
  tags: string[];
  custom_fields: Record<string, unknown>;

  // Audit
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
}

// ── Location ──────────────────────────────────

export type LocationType =
  | 'building' | 'floor' | 'room' | 'zone'
  | 'unit' | 'shelf' | 'rack' | 'box' | 'position';

export interface Location {
  id: string;
  name: string;
  parent_id: string | null;
  type: LocationType;
  description: string | null;
  floor_plan_image_id: string | null;
  grid_rows: number | null;
  grid_cols: number | null;
  temp_min: number | null;
  temp_max: number | null;
  humidity_min: number | null;
  humidity_max: number | null;
  compatibility_group: string | null;
  ventilation_required: boolean;
  access_restricted: boolean;
  qr_code: string | null;
  status: 'active' | 'inactive' | 'maintenance';
  created_at: string;
  updated_at: string;
  // Computed
  children?: Location[];
  item_count?: number;
  path?: string; // "Building A > Room 101 > Freezer 1"
}

// ── Order ─────────────────────────────────────

export type OrderStatus =
  | 'requested' | 'approved' | 'rejected'
  | 'ordered' | 'confirmed' | 'backordered'
  | 'shipped' | 'received' | 'cancelled' | 'returned';

export interface Order {
  id: string;
  item_id: string | null;
  item_name: string;
  requested_by: string;
  approved_by: string | null;
  quantity: number;
  unit: string;
  vendor: string | null;
  catalog_number: string | null;
  unit_price: number | null;
  total_price: number | null;
  spend_code_id: string | null;
  grant_code: string | null;
  project_code: string | null;
  status: OrderStatus;
  tracking_number: string | null;
  estimated_delivery: string | null;
  actual_delivery: string | null;
  return_reason: string | null;
  cancel_reason: string | null;
  packing_slip_file_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

// ── Audit ─────────────────────────────────────

export type AuditAction =
  | 'create' | 'update' | 'delete'
  | 'checkout' | 'return' | 'transfer'
  | 'dispose' | 'dispense' | 'receive';

export interface AuditEntry {
  id: string;
  entity_type: string;
  entity_id: string;
  action: AuditAction;
  field_name: string | null;
  old_value: string | null;
  new_value: string | null;
  reason: string | null;
  user_id: string;
  user_name: string;
  ip_address: string | null;
  signature_hash: string;
  timestamp: string;
}

// ── Compliance ────────────────────────────────

export type ReportType =
  | 'tier_ii' | 'tri' | 'rcra_biennial'
  | 'dea_inventory' | 'hmmp' | 'chp'
  | 'waste_manifest' | 'dot_shipping';

export interface ComplianceReport {
  id: string;
  report_type: ReportType;
  period_start: string;
  period_end: string;
  status: 'draft' | 'submitted' | 'accepted';
  data: Record<string, unknown>;
  pdf_file_id: string | null;
  generated_by: string;
  generated_at: string;
  submitted_by: string | null;
  submitted_at: string | null;
  notes: string | null;
}

export type WasteStatus = 'accumulating' | 'manifested' | 'shipped' | 'disposed';

export interface WasteStream {
  id: string;
  item_id: string | null;
  waste_code: string;
  waste_description: string;
  quantity: number;
  unit: string;
  generation_date: string;
  accumulation_start: string;
  container_type: string | null;
  container_location_id: string | null;
  status: WasteStatus;
  manifest_number: string | null;
  transporter: string | null;
  receiving_facility: string | null;
  disposal_method: string | null;
  disposal_date: string | null;
  created_by: string;
  created_at: string;
}

export type ControlledSubstanceAction =
  | 'received' | 'dispensed' | 'transferred'
  | 'disposed' | 'inventoried' | 'adjusted';

export interface ControlledSubstanceEntry {
  id: string;
  item_id: string;
  action: ControlledSubstanceAction;
  quantity: number;
  balance_after: number;
  unit: string;
  purpose: string | null;
  project: string | null;
  protocol: string | null;
  performed_by: string;
  witnessed_by: string | null;
  dea_form_number: string | null;
  notes: string | null;
  timestamp: string;
}

// ── User / Team ───────────────────────────────

export type UserRole = 'admin' | 'lab_manager' | 'team_lead' | 'researcher' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  team_id: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Team {
  id: string;
  name: string;
  description: string | null;
  lead_id: string | null;
  created_at: string;
}

// ── Spend Code ────────────────────────────────

export type SpendCodeType = 'project' | 'grant' | 'fund' | 'requisition' | 'purchase_order';

export interface SpendCode {
  id: string;
  code: string;
  type: SpendCodeType;
  description: string | null;
  persistent: boolean; // true = reusable, false = single-use
  budget_amount: number | null;
  spent_amount: number;
  is_active: boolean;
  created_at: string;
}

// ── Category ──────────────────────────────────

export interface Category {
  id: string;
  name: string;
  parent_id: string | null;
  description: string | null;
  icon: string | null;
  sort_order: number;
  children?: Category[];
}

// ── Dashboard ─────────────────────────────────

export interface DashboardMetrics {
  total_items: number;
  active_items: number;
  low_stock_count: number;
  expiring_soon_count: number;
  expired_count: number;
  pending_orders: number;
  compliance_score: number; // 0-100
  total_spend_mtd: number;
  items_by_status: Record<ItemStatus, number>;
  items_by_owner_type: Record<OwnerType, number>;
  recent_activity: AuditEntry[];
  alerts: Alert[];
}

export interface Alert {
  id: string;
  type: 'low_stock' | 'expiring' | 'expired' | 'compliance' | 'threshold' | 'waste_timer' | 'order_update';
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  item_id: string | null;
  created_at: string;
  dismissed: boolean;
}

// ── Threshold ─────────────────────────────────

export interface ThresholdAlert {
  chemical_name: string;
  cas_number: string;
  aggregate_quantity: number;
  unit: string;
  regulation: string;
  threshold_quantity: number;
  threshold_unit: string;
  percentage: number; // qty / threshold * 100
  status: 'ok' | 'approaching' | 'exceeded';
}
