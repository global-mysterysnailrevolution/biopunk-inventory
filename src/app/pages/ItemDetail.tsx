// ===================================================
// BioPunk IMS -- Item Detail Page (/inventory/:id)
// ===================================================

import { useParams, useNavigate } from 'react-router';
import {
  ArrowLeft,
  Edit3,
  LogOut,
  ArrowRightLeft,
  Trash2,
  Beaker,
  MapPin,
  BarChart3,
  ShieldAlert,
  AlertTriangle,
  FileText,
  Clock,
  Users,
  Thermometer,
} from 'lucide-react';
import { GlassCard, BrassButton, StatusBadge, HazardBadge, NFPADiamond, LocationBreadcrumb } from '@app/components/ui';
import { formatDate, formatQuantity } from '@app/lib/utils';
import type { Item, GHSPictogram, AuditEntry } from '@shared/types/inventory';

// -- Mock Data: Ethanol 200 Proof -----------------

const mockItem: Item = {
  id: 'ITM-001',
  name: 'Ethanol, 200 Proof (Absolute)',
  cas_number: '64-17-5',
  catalog_number: 'E7023-500ML',
  vendor: 'Sigma-Aldrich',
  manufacturer: 'MilliporeSigma',
  category_id: 'chemicals',
  subcategory_id: 'solvents',
  description: 'Anhydrous, denatured ethyl alcohol for molecular biology and general laboratory use.',
  notes: 'Keep tightly sealed. Denatured with 5% isopropanol.',

  quantity: 2500,
  unit: 'mL',
  min_quantity: 1000,
  max_quantity: 5000,

  location_id: 'LOC-FA-01',
  grid_position: 'A3',
  container_type: 'bottle',
  container_size: '500 mL',

  lot_number: 'SHBK4521',
  batch_number: 'B-2025-1147',
  coa_file_id: 'COA-E7023-SHBK4521',

  date_received: '2025-09-12',
  date_opened: '2025-09-15',
  expiration_date: '2027-06-15',
  shelf_life_days: 730,

  owner_type: 'common',
  owner_id: null,

  storage_temp_min: 15,
  storage_temp_max: 25,
  storage_conditions: 'Store in flammable cabinet. Keep away from heat, sparks, and open flames.',
  physical_state: 'liquid',

  molecular_weight: 46.07,
  molecular_formula: 'C2H5OH',
  density: 0.789,

  sds_file_id: 'SDS-E7023-v4',
  sds_version: '4.2',
  sds_last_updated: '2024-11-01',

  ghs_pictograms: ['flammable', 'irritant'] as GHSPictogram[],
  ghs_signal_word: 'Danger',
  ghs_hazard_statements: [
    'H225: Highly flammable liquid and vapor',
    'H319: Causes serious eye irritation',
  ],

  nfpa_health: 0,
  nfpa_flammability: 3,
  nfpa_instability: 0,
  nfpa_special: null,

  dea_schedule: null,
  is_ehs: false,
  is_tri_reportable: false,
  is_tsca_listed: true,
  is_cfats_coi: false,
  cwc_schedule: null,
  is_select_agent: false,
  is_radioactive: false,

  isotope: null,
  activity_amount: null,
  activity_unit: null,
  half_life: null,

  rcra_waste_codes: ['D001'],

  dot_shipping_name: 'Ethanol',
  dot_un_number: 'UN1170',
  dot_hazard_class: '3',
  dot_packing_group: 'II',

  status: 'active',
  tags: ['solvent', 'flammable', 'common-stock'],
  custom_fields: {},

  created_by: 'Dr. Tanaka',
  updated_by: 'Lab System',
  created_at: '2025-09-12T08:30:00Z',
  updated_at: '2026-03-10T14:22:00Z',
};

const mockAuditHistory: AuditEntry[] = [
  {
    id: 'AUD-101',
    entity_type: 'item',
    entity_id: 'ITM-001',
    action: 'update',
    field_name: 'quantity',
    old_value: '3000',
    new_value: '2500',
    reason: 'Dispensed 500 mL for extraction',
    user_id: 'USR-003',
    user_name: 'A. Chen',
    ip_address: '10.0.1.42',
    signature_hash: 'a7c3f1e...d4b2',
    timestamp: '2026-03-10T14:22:00Z',
  },
  {
    id: 'AUD-098',
    entity_type: 'item',
    entity_id: 'ITM-001',
    action: 'checkout',
    field_name: null,
    old_value: null,
    new_value: null,
    reason: 'Checked out for RNA extraction protocol',
    user_id: 'USR-005',
    user_name: 'K. Okonkwo',
    ip_address: '10.0.1.38',
    signature_hash: 'b2d8e4a...f1c9',
    timestamp: '2026-03-08T09:15:00Z',
  },
  {
    id: 'AUD-092',
    entity_type: 'item',
    entity_id: 'ITM-001',
    action: 'receive',
    field_name: 'quantity',
    old_value: '1200',
    new_value: '3700',
    reason: 'Received new shipment PO-2026-0298',
    user_id: 'USR-001',
    user_name: 'Dr. Tanaka',
    ip_address: '10.0.1.10',
    signature_hash: 'c9f1a3b...e7d6',
    timestamp: '2026-02-28T11:05:00Z',
  },
  {
    id: 'AUD-088',
    entity_type: 'item',
    entity_id: 'ITM-001',
    action: 'update',
    field_name: 'storage_conditions',
    old_value: 'Store in flammable cabinet.',
    new_value: 'Store in flammable cabinet. Keep away from heat, sparks, and open flames.',
    reason: 'Updated per SDS revision 4.2',
    user_id: 'USR-002',
    user_name: 'M. Rodriguez',
    ip_address: '10.0.1.22',
    signature_hash: 'd4e2f8c...a1b5',
    timestamp: '2026-02-15T16:30:00Z',
  },
];

const locationPath = ['Building A', 'Room 101', 'Flammable Cabinet A'];

// -- Helpers --------------------------------------

function getStatusBadgeProps(status: string): { status: 'ok' | 'warn' | 'danger' | 'info'; label: string } {
  const map: Record<string, { status: 'ok' | 'warn' | 'danger' | 'info'; label: string }> = {
    active: { status: 'ok', label: 'Active' },
    depleted: { status: 'danger', label: 'Depleted' },
    expired: { status: 'danger', label: 'Expired' },
    quarantined: { status: 'warn', label: 'Quarantined' },
    disposed: { status: 'info', label: 'Disposed' },
  };
  return map[status] ?? { status: 'info', label: status };
}

function getActionColor(action: string): string {
  const map: Record<string, string> = {
    create: '#16A34A',
    receive: '#16A34A',
    update: '#2D7A4F',
    checkout: '#2563EB',
    return: '#2563EB',
    transfer: '#CA8A04',
    delete: '#DC2626',
    dispose: '#DC2626',
    dispense: '#2D7A4F',
  };
  return map[action] ?? '#5A6E62';
}

function QuantityGauge({ current, min, max }: { current: number; min: number | null; max: number | null }) {
  const maxVal = max ?? (min ? min * 3 : current * 1.5);
  const pct = Math.min(100, (current / maxVal) * 100);
  const color =
    min && current <= min * 0.3
      ? '#DC2626'
      : min && current <= min
        ? '#CA8A04'
        : '#16A34A';

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs" style={{ color: '#5A6E62' }}>
        <span>0</span>
        {min && (
          <span style={{ color: '#CA8A04' }}>
            Min: {min.toLocaleString()}
          </span>
        )}
        <span>{maxVal.toLocaleString()}</span>
      </div>
      <div
        className="h-3 rounded-full overflow-hidden relative"
        style={{ background: 'rgba(0,40,20,0.06)' }}
      >
        {min && (
          <div
            className="absolute top-0 bottom-0 w-px"
            style={{
              left: `${(min / maxVal) * 100}%`,
              background: '#CA8A04',
              opacity: 0.6,
            }}
          />
        )}
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <div className="text-center">
        <span className="text-2xl font-bold" style={{ color: '#1A2E23' }}>
          {current.toLocaleString()}
        </span>
        <span className="text-sm ml-1" style={{ color: '#5A6E62' }}>mL</span>
      </div>
    </div>
  );
}

// -- Page -----------------------------------------

export function ItemDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const item = mockItem; // In production, fetch by id

  void id; // acknowledge param

  const badgeProps = getStatusBadgeProps(item.status);

  return (
    <div className="space-y-6">
      {/* Back nav */}
      <button
        onClick={() => navigate('/inventory')}
        className="flex items-center gap-2 text-sm transition-colors"
        style={{ color: '#5A6E62' }}
      >
        <ArrowLeft size={16} />
        Back to Inventory
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold" style={{ color: '#1A2E23' }}>{item.name}</h1>
          <StatusBadge {...badgeProps} />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <BrassButton variant="glass" size="sm" icon={Edit3}>Edit</BrassButton>
          <BrassButton variant="glass" size="sm" icon={LogOut}>Checkout</BrassButton>
          <BrassButton variant="glass" size="sm" icon={ArrowRightLeft}>Transfer</BrassButton>
          <BrassButton variant="danger" size="sm" icon={Trash2}>Dispose</BrassButton>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chemical Properties */}
          <GlassCard hoverable={false}>
            <div className="flex items-center gap-2 mb-4">
              <Beaker size={18} style={{ color: '#2D7A4F' }} />
              <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
                Chemical Properties
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>CAS Number</p>
                <p className="text-sm font-mono mt-1" style={{ color: '#1A2E23' }}>{item.cas_number ?? '--'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Molecular Formula</p>
                <p className="text-sm font-mono mt-1" style={{ color: '#1A2E23' }}>{item.molecular_formula ?? '--'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Molecular Weight</p>
                <p className="text-sm mt-1" style={{ color: '#1A2E23' }}>{item.molecular_weight ? `${item.molecular_weight} g/mol` : '--'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Physical State</p>
                <p className="text-sm mt-1 capitalize" style={{ color: '#1A2E23' }}>{item.physical_state ?? '--'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Density</p>
                <p className="text-sm mt-1" style={{ color: '#1A2E23' }}>{item.density ? `${item.density} g/mL` : '--'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Catalog #</p>
                <p className="text-sm font-mono mt-1" style={{ color: '#1A2E23' }}>{item.catalog_number ?? '--'}</p>
              </div>
            </div>
          </GlassCard>

          {/* Storage */}
          <GlassCard hoverable={false}>
            <div className="flex items-center gap-2 mb-4">
              <MapPin size={18} style={{ color: '#2D7A4F' }} />
              <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
                Storage
              </h2>
            </div>
            <div className="space-y-4">
              <LocationBreadcrumb path={locationPath} />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Grid Position</p>
                  <p className="text-sm font-mono mt-1" style={{ color: '#1A2E23' }}>{item.grid_position ?? '--'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Container</p>
                  <p className="text-sm mt-1 capitalize" style={{ color: '#1A2E23' }}>{item.container_type ?? '--'} ({item.container_size ?? '--'})</p>
                </div>
                <div className="flex items-center gap-2">
                  <Thermometer size={14} style={{ color: '#2563EB' }} />
                  <div>
                    <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Temp Range</p>
                    <p className="text-sm mt-1" style={{ color: '#1A2E23' }}>
                      {item.storage_temp_min !== null && item.storage_temp_max !== null
                        ? `${item.storage_temp_min}C to ${item.storage_temp_max}C`
                        : '--'}
                    </p>
                  </div>
                </div>
              </div>
              {item.storage_conditions && (
                <p
                  className="text-xs rounded-lg p-3"
                  style={{
                    color: '#5A6E62',
                    background: 'rgba(0,40,20,0.03)',
                    border: '1px solid rgba(0,40,20,0.06)',
                  }}
                >
                  {item.storage_conditions}
                </p>
              )}
            </div>
          </GlassCard>

          {/* Inventory */}
          <GlassCard hoverable={false}>
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 size={18} style={{ color: '#2D7A4F' }} />
              <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
                Inventory
              </h2>
            </div>
            <QuantityGauge
              current={item.quantity}
              min={item.min_quantity}
              max={item.max_quantity}
            />
            <div
              className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4 pt-4 border-t"
              style={{ borderColor: 'rgba(0,40,20,0.06)' }}
            >
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Lot #</p>
                <p className="text-sm font-mono mt-1" style={{ color: '#1A2E23' }}>{item.lot_number ?? '--'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Batch #</p>
                <p className="text-sm font-mono mt-1" style={{ color: '#1A2E23' }}>{item.batch_number ?? '--'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Vendor</p>
                <p className="text-sm mt-1" style={{ color: '#1A2E23' }}>{item.vendor ?? '--'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Date Received</p>
                <p className="text-sm mt-1" style={{ color: '#1A2E23' }}>{formatDate(item.date_received)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Date Opened</p>
                <p className="text-sm mt-1" style={{ color: '#1A2E23' }}>{formatDate(item.date_opened)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Expiration</p>
                <p className="text-sm mt-1" style={{
                  color: item.expiration_date && new Date(item.expiration_date) < new Date(Date.now() + 90 * 86400000)
                    ? '#CA8A04' : '#1A2E23'
                }}>
                  {formatDate(item.expiration_date)}
                </p>
              </div>
            </div>
          </GlassCard>

          {/* Regulatory */}
          <GlassCard hoverable={false}>
            <div className="flex items-center gap-2 mb-4">
              <ShieldAlert size={18} style={{ color: '#2D7A4F' }} />
              <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
                Regulatory
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>DEA Schedule</p>
                <p className="text-sm mt-1" style={{ color: '#1A2E23' }}>{item.dea_schedule ?? 'Not Scheduled'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>EHS Substance</p>
                <StatusBadge
                  status={item.is_ehs ? 'danger' : 'ok'}
                  label={item.is_ehs ? 'Yes' : 'No'}
                  size="sm"
                />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>TRI Reportable</p>
                <StatusBadge
                  status={item.is_tri_reportable ? 'warn' : 'ok'}
                  label={item.is_tri_reportable ? 'Yes' : 'No'}
                  size="sm"
                />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>TSCA Listed</p>
                <StatusBadge
                  status={item.is_tsca_listed ? 'info' : 'ok'}
                  label={item.is_tsca_listed ? 'Yes' : 'No'}
                  size="sm"
                />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>RCRA Waste Codes</p>
                <p className="text-sm font-mono mt-1" style={{ color: '#1A2E23' }}>
                  {item.rcra_waste_codes.length > 0 ? item.rcra_waste_codes.join(', ') : '--'}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>DOT Shipping</p>
                <p className="text-sm mt-1" style={{ color: '#1A2E23' }}>
                  {item.dot_un_number ? `${item.dot_un_number} / Class ${item.dot_hazard_class}` : '--'}
                </p>
              </div>
            </div>
            {(item.nfpa_health !== null && item.nfpa_flammability !== null && item.nfpa_instability !== null) && (
              <div
                className="mt-4 pt-4 border-t flex items-center gap-6"
                style={{ borderColor: 'rgba(0,40,20,0.06)' }}
              >
                <NFPADiamond
                  health={item.nfpa_health}
                  flammability={item.nfpa_flammability}
                  instability={item.nfpa_instability}
                  special={item.nfpa_special}
                  size={100}
                />
                <div className="text-xs space-y-1" style={{ color: '#5A6E62' }}>
                  <p>Packing Group: {item.dot_packing_group ?? '--'}</p>
                  <p>Shipping Name: {item.dot_shipping_name ?? '--'}</p>
                </div>
              </div>
            )}
          </GlassCard>
        </div>

        {/* Right Column (1/3) */}
        <div className="space-y-6">
          {/* Safety */}
          <GlassCard hoverable={false}>
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle size={18} style={{ color: '#2D7A4F' }} />
              <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
                Safety
              </h2>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs uppercase tracking-wide mb-2" style={{ color: '#8A9B90' }}>GHS Pictograms</p>
                <div className="flex flex-wrap gap-2">
                  {item.ghs_pictograms.map((p) => (
                    <HazardBadge key={p} pictogram={p} size="lg" />
                  ))}
                </div>
              </div>
              {item.ghs_signal_word && (
                <div>
                  <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Signal Word</p>
                  <p className="text-sm font-bold mt-1" style={{
                    color: item.ghs_signal_word === 'Danger' ? '#DC2626' : '#CA8A04'
                  }}>
                    {item.ghs_signal_word}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs uppercase tracking-wide mb-1" style={{ color: '#8A9B90' }}>Hazard Statements</p>
                <ul className="space-y-1">
                  {item.ghs_hazard_statements.map((stmt, i) => (
                    <li key={i} className="text-xs" style={{ color: '#5A6E62' }}>{stmt}</li>
                  ))}
                </ul>
              </div>
            </div>
          </GlassCard>

          {/* SDS */}
          <GlassCard hoverable={false}>
            <div className="flex items-center gap-2 mb-4">
              <FileText size={18} style={{ color: '#2D7A4F' }} />
              <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
                Safety Data Sheet
              </h2>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Version</p>
                <p className="text-sm mt-1" style={{ color: '#1A2E23' }}>{item.sds_version ?? '--'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Last Updated</p>
                <p className="text-sm mt-1" style={{ color: '#1A2E23' }}>{formatDate(item.sds_last_updated)}</p>
              </div>
              <BrassButton variant="brass" size="sm" icon={FileText} className="w-full">
                View SDS
              </BrassButton>
            </div>
          </GlassCard>

          {/* Audit History */}
          <GlassCard hoverable={false}>
            <div className="flex items-center gap-2 mb-4">
              <Clock size={18} style={{ color: '#2D7A4F' }} />
              <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
                Audit History
              </h2>
            </div>
            <div className="space-y-3">
              {mockAuditHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="flex gap-3 pb-3 last:pb-0 border-b last:border-0"
                  style={{ borderColor: 'rgba(0,40,20,0.06)' }}
                >
                  <div
                    className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                    style={{ background: getActionColor(entry.action) }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs" style={{ color: '#1A2E23' }}>
                      <span className="font-medium capitalize" style={{ color: getActionColor(entry.action) }}>
                        {entry.action}
                      </span>
                      {entry.field_name && (
                        <span style={{ color: '#8A9B90' }}> {entry.field_name}</span>
                      )}
                    </p>
                    {entry.reason && (
                      <p className="text-xs mt-0.5" style={{ color: '#5A6E62' }}>{entry.reason}</p>
                    )}
                    <p className="text-xs mt-0.5" style={{ color: '#8A9B90' }}>
                      {entry.user_name} &middot; {formatDate(entry.timestamp, { relative: true })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Ownership */}
          <GlassCard hoverable={false}>
            <div className="flex items-center gap-2 mb-4">
              <Users size={18} style={{ color: '#2D7A4F' }} />
              <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
                Ownership
              </h2>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Owner Type</p>
                <StatusBadge
                  status={item.owner_type === 'common' ? 'ok' : item.owner_type === 'team' ? 'info' : 'warn'}
                  label={item.owner_type === 'common' ? 'Common Stock' : item.owner_type === 'team' ? 'Team' : 'Individual'}
                />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Created By</p>
                <p className="text-sm mt-1" style={{ color: '#1A2E23' }}>{item.created_by}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide" style={{ color: '#8A9B90' }}>Last Updated By</p>
                <p className="text-sm mt-1" style={{ color: '#1A2E23' }}>{item.updated_by}</p>
              </div>
              <div
                className="flex gap-4 text-xs pt-2 border-t"
                style={{ color: '#8A9B90', borderColor: 'rgba(0,40,20,0.06)' }}
              >
                <span>Created: {formatDate(item.created_at)}</span>
                <span>Updated: {formatDate(item.updated_at)}</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
