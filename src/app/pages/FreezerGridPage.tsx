// =============================================
// BioPunk IMS -- Freezer Grid Page
// Route: /locations/:id/grid
// =============================================

import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router';
import {
  ArrowLeft,
  Plus,
  Thermometer,
  Lock,
  Package,
  Printer,
  MoveRight,
  Eye,
  Search,
} from 'lucide-react';
import type { Location } from '@shared/types/inventory';
import { GlassCard } from '@app/components/ui/GlassCard';
import { BrassButton } from '@app/components/ui/BrassButton';
import { StatusBadge } from '@app/components/ui/StatusBadge';
import { LocationBreadcrumb } from '@app/components/ui/LocationBreadcrumb';
import { FreezerGrid, type FreezerGridItem } from '@app/components/locations/FreezerGrid';

// ── Mock Data ────────────────────────────────
// In production: fetch GET /api/locations/:id and GET /api/items?location_id=:id

const MOCK_LOCATIONS: Record<string, Location> = {
  'loc-freezer-20': {
    id: 'loc-freezer-20',
    name: 'Freezer \u221220\u00B0C',
    parent_id: 'loc-main-lab',
    type: 'unit',
    description: 'Standard \u221220C freezer for reagent storage',
    floor_plan_image_id: null,
    grid_rows: 9,
    grid_cols: 9,
    temp_min: -22,
    temp_max: -18,
    humidity_min: null,
    humidity_max: null,
    compatibility_group: 'frozen',
    ventilation_required: false,
    access_restricted: false,
    qr_code: 'LOC-FRZ20-001',
    status: 'active',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    item_count: 7,
    path: 'BioPunk Lab > Main Lab > Freezer \u221220\u00B0C',
  },
  'loc-freezer-80': {
    id: 'loc-freezer-80',
    name: 'Freezer \u221280\u00B0C',
    parent_id: 'loc-main-lab',
    type: 'unit',
    description: 'Ultra-low temperature freezer for long-term storage',
    floor_plan_image_id: null,
    grid_rows: 9,
    grid_cols: 9,
    temp_min: -82,
    temp_max: -78,
    humidity_min: null,
    humidity_max: null,
    compatibility_group: 'ultra-cold',
    ventilation_required: false,
    access_restricted: true,
    qr_code: 'LOC-FRZ80-001',
    status: 'active',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    item_count: 5,
    path: 'BioPunk Lab > Main Lab > Freezer \u221280\u00B0C',
  },
};

const MOCK_ITEMS: Record<string, FreezerGridItem[]> = {
  'loc-freezer-20': [
    {
      id: 'item-ethanol',
      name: 'Ethanol (200 proof)',
      grid_position: 'A1',
      status: 'active',
      ghs_pictograms: ['flammable'],
      cas_number: '64-17-5',
      quantity: 500,
      unit: 'mL',
    },
    {
      id: 'item-taq-poly',
      name: 'Taq DNA Polymerase',
      grid_position: 'A3',
      status: 'active',
      ghs_pictograms: [],
      cas_number: null,
      quantity: 500,
      unit: 'U',
    },
    {
      id: 'item-t4-ligase',
      name: 'T4 DNA Ligase',
      grid_position: 'B5',
      status: 'active',
      ghs_pictograms: [],
      cas_number: null,
      quantity: 1000,
      unit: 'U',
    },
    {
      id: 'item-sybr-green',
      name: 'SYBR Green Master Mix',
      grid_position: 'C2',
      status: 'active',
      ghs_pictograms: [],
      cas_number: null,
      quantity: 200,
      unit: 'rxn',
    },
    {
      id: 'item-dntp-mix',
      name: 'dNTP Mix (10mM)',
      grid_position: 'D4',
      status: 'active',
      ghs_pictograms: [],
      cas_number: null,
      quantity: 1,
      unit: 'mL',
    },
    {
      id: 'item-old-buffer',
      name: 'PCR Buffer (expired)',
      grid_position: 'E7',
      status: 'expired',
      ghs_pictograms: [],
      cas_number: null,
      quantity: 0.5,
      unit: 'mL',
    },
    {
      id: 'item-hcl',
      name: 'Hydrochloric Acid (37%)',
      grid_position: 'F3',
      status: 'active',
      ghs_pictograms: ['corrosive', 'toxic'],
      cas_number: '7647-01-0',
      quantity: 100,
      unit: 'mL',
    },
  ],
  'loc-freezer-80': [
    {
      id: 'item-comp-cells',
      name: 'DH5\u03B1 Competent Cells',
      grid_position: 'A1',
      status: 'active',
      ghs_pictograms: [],
      cas_number: null,
      quantity: 20,
      unit: 'vials',
    },
    {
      id: 'item-rna-sample',
      name: 'Total RNA (HeLa)',
      grid_position: 'B3',
      status: 'active',
      ghs_pictograms: [],
      cas_number: null,
      quantity: 50,
      unit: 'ug',
    },
    {
      id: 'item-plasmid-stock',
      name: 'pUC19 Plasmid Stock',
      grid_position: 'C6',
      status: 'active',
      ghs_pictograms: [],
      cas_number: null,
      quantity: 10,
      unit: 'ug',
    },
    {
      id: 'item-depleted-ab',
      name: 'Anti-GFP Antibody',
      grid_position: 'F2',
      status: 'depleted',
      ghs_pictograms: [],
      cas_number: null,
      quantity: 0,
      unit: 'uL',
    },
    {
      id: 'item-chloroform',
      name: 'Chloroform (ACS)',
      grid_position: 'D5',
      status: 'active',
      ghs_pictograms: ['toxic', 'health-hazard', 'irritant'],
      cas_number: '67-66-3',
      quantity: 250,
      unit: 'mL',
    },
  ],
};

const BREADCRUMBS: Record<string, string[]> = {
  'loc-freezer-20': ['BioPunk Lab', 'Main Lab', 'Freezer \u221220\u00B0C'],
  'loc-freezer-80': ['BioPunk Lab', 'Main Lab', 'Freezer \u221280\u00B0C'],
};

// Available items list (for "Assign Item" dropdown — mock)
const AVAILABLE_ITEMS = [
  { id: 'item-nacl', name: 'Sodium Chloride (99%)', cas_number: '7647-14-5' },
  { id: 'item-naoh', name: 'Sodium Hydroxide (5M)', cas_number: '1310-73-2' },
  { id: 'item-dmso', name: 'DMSO (ACS Grade)', cas_number: '67-68-5' },
  { id: 'item-pbs', name: 'PBS (10x, pH 7.4)', cas_number: null },
];

// ── Helper ────────────────────────────────────

function statusBadgeProps(
  status: string
): { status: 'ok' | 'warn' | 'danger' | 'info'; label: string } {
  switch (status) {
    case 'active':      return { status: 'ok',     label: 'Active' };
    case 'expired':     return { status: 'danger',  label: 'Expired' };
    case 'depleted':    return { status: 'warn',    label: 'Depleted' };
    case 'quarantined': return { status: 'danger',  label: 'Quarantined' };
    default:            return { status: 'info',    label: status };
  }
}

// ── Sub-components ────────────────────────────

function StatPill({
  label,
  value,
  color,
}: {
  label: string;
  value: number | string;
  color?: string;
}) {
  return (
    <div
      className="flex flex-col items-center px-4 py-2 rounded-lg"
      style={{ background: 'rgba(0,40,20,0.02)', border: '1px solid rgba(0,40,20,0.06)' }}
    >
      <span
        className="text-xl font-bold"
        style={{ color: color ?? '#2D7A4F' }}
      >
        {value}
      </span>
      <span className="text-xs mt-0.5" style={{ color: '#8A9B90' }}>
        {label}
      </span>
    </div>
  );
}

// ── Page ─────────────────────────────────────

export function FreezerGridPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const location = id ? MOCK_LOCATIONS[id] : undefined;
  const items = id ? (MOCK_ITEMS[id] ?? []) : [];
  const breadcrumb = id ? (BREADCRUMBS[id] ?? []) : [];

  const [selectedPosition, setSelectedPosition] = useState<string | null>(null);
  const [assignSearch, setAssignSearch] = useState('');

  const selectedItem = useMemo(
    () => items.find((i) => i.grid_position === selectedPosition) ?? null,
    [selectedPosition, items]
  );

  const stats = useMemo(() => {
    const total = (location?.grid_rows ?? 0) * (location?.grid_cols ?? 0);
    const occupied = items.filter((i) => i.grid_position).length;
    const hazardous = items.filter(
      (i) => i.grid_position && i.ghs_pictograms.length > 0
    ).length;
    return {
      total,
      occupied,
      empty: total - occupied,
      hazardous,
      pct: total > 0 ? Math.round((occupied / total) * 100) : 0,
    };
  }, [location, items]);

  const filteredAvailable = AVAILABLE_ITEMS.filter((a) =>
    a.name.toLowerCase().includes(assignSearch.toLowerCase())
  );

  const handleCellClick = (position: string, item?: FreezerGridItem) => {
    setSelectedPosition((prev) => (prev === position ? null : position));
  };

  if (!location) {
    return (
      <div className="flex items-center justify-center h-64">
        <GlassCard hoverable={false} padding="p-12">
          <div className="text-center">
            <Package
              size={40}
              className="mx-auto mb-4"
              style={{ color: '#8A9B90' }}
            />
            <p className="text-sm mb-4" style={{ color: '#8A9B90' }}>
              Grid location not found
            </p>
            <BrassButton size="sm" icon={ArrowLeft} onClick={() => navigate('/locations')}>
              Back to Locations
            </BrassButton>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <>
      {/* Print layout (hidden on screen) */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print-grid, .print-grid * { visibility: visible; }
          .print-grid { position: fixed; top: 0; left: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="flex flex-col gap-4 h-full">
        {/* Top bar */}
        <div className="flex items-start justify-between flex-shrink-0 no-print">
          <div className="flex items-start gap-4">
            <BrassButton
              variant="ghost"
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigate('/locations')}
            >
              Back
            </BrassButton>
            <div>
              <LocationBreadcrumb
                path={breadcrumb}
                onNavigate={() => navigate('/locations')}
              />
              <h1
                className="text-lg font-semibold mt-1"
                style={{ color: '#1A2E23' }}
              >
                {location.name}
                <span
                  className="ml-2 text-xs font-normal px-2 py-0.5 rounded capitalize"
                  style={{
                    background: 'rgba(45,122,79,0.10)',
                    color: '#2D7A4F',
                  }}
                >
                  {location.type}
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {location.temp_min != null && (
              <span
                className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg"
                style={{ background: 'rgba(96,165,250,0.1)', color: '#2563EB' }}
              >
                <Thermometer size={12} />
                {location.temp_min}&deg; to {location.temp_max}&deg;C
              </span>
            )}
            {location.access_restricted && (
              <span
                className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg"
                style={{ background: 'rgba(251,191,36,0.1)', color: '#CA8A04' }}
              >
                <Lock size={12} />
                Restricted
              </span>
            )}
            <BrassButton
              variant="glass"
              size="sm"
              icon={Printer}
              onClick={() => window.print()}
            >
              Print Grid
            </BrassButton>
          </div>
        </div>

        {/* Stats bar */}
        <div className="flex items-center gap-3 flex-shrink-0 no-print">
          <StatPill label="Total" value={stats.total} />
          <StatPill label="Occupied" value={stats.occupied} color="#16A34A" />
          <StatPill label="Empty" value={stats.empty} color="#5A6E62" />
          {stats.hazardous > 0 && (
            <StatPill
              label="Hazardous"
              value={stats.hazardous}
              color="#DC2626"
            />
          )}
          <div
            className="flex-1 h-1.5 rounded-full overflow-hidden ml-2"
            style={{ background: 'rgba(0,40,20,0.06)' }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${stats.pct}%`,
                background: 'linear-gradient(90deg, #1e6b3c, #2D7A4F)',
              }}
            />
          </div>
          <span className="text-xs font-medium" style={{ color: '#2D7A4F' }}>
            {stats.pct}%
          </span>
        </div>

        {/* Main content */}
        <div className="flex gap-4 flex-1 min-h-0">
          {/* Grid */}
          <div className="flex-1 overflow-auto print-grid">
            <FreezerGrid
              rows={location.grid_rows ?? 9}
              cols={location.grid_cols ?? 9}
              locationId={location.id}
              items={items}
              onCellClick={handleCellClick}
            />
          </div>

          {/* Side panel */}
          <aside
            className="w-72 flex-shrink-0 flex flex-col gap-4 no-print"
            aria-label="Cell detail panel"
          >
            <GlassCard hoverable={false} padding="p-4" className="flex-1">
              <h3
                className="text-xs font-semibold uppercase tracking-wider mb-3"
                style={{ color: '#5A6E62' }}
              >
                {selectedPosition ? `Cell ${selectedPosition}` : 'Cell Detail'}
              </h3>

              {/* Nothing selected */}
              {!selectedPosition && (
                <div className="flex flex-col items-center justify-center py-8 gap-2">
                  <Package size={24} style={{ color: '#8A9B90' }} />
                  <p className="text-xs text-center" style={{ color: '#8A9B90' }}>
                    Click a cell in the grid to view its contents
                  </p>
                </div>
              )}

              {/* Empty cell selected */}
              {selectedPosition && !selectedItem && (
                <div className="space-y-4">
                  <div
                    className="flex items-center justify-center py-6 rounded-lg border border-dashed"
                    style={{ borderColor: 'rgba(0,40,20,0.10)' }}
                  >
                    <p className="text-sm" style={{ color: '#8A9B90' }}>
                      Empty cell
                    </p>
                  </div>

                  {/* Assign item search */}
                  <div className="space-y-2">
                    <p className="text-xs font-medium" style={{ color: '#5A6E62' }}>
                      Assign Item
                    </p>
                    <div className="relative">
                      <Search
                        size={13}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: '#8A9B90' }}
                      />
                      <input
                        type="text"
                        placeholder="Search items..."
                        value={assignSearch}
                        onChange={(e) => setAssignSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md"
                        style={{
                          background: 'rgba(255,255,255,0.70)',
                          border: '1px solid rgba(0,40,20,0.10)',
                          color: '#1A2E23',
                          outline: 'none',
                        }}
                      />
                    </div>
                    <ul className="space-y-1 max-h-40 overflow-auto">
                      {filteredAvailable.map((a) => (
                        <li
                          key={a.id}
                          className="text-xs px-2.5 py-1.5 rounded cursor-pointer transition-colors"
                          style={{ color: '#5A6E62' }}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLElement).style.background =
                              'rgba(0,40,20,0.04)';
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLElement).style.background = '';
                          }}
                          onClick={() => {
                            // In production: call PUT /api/items/:id { grid_position }
                            console.info(
                              `Assign ${a.id} → ${selectedPosition}`
                            );
                          }}
                        >
                          <span style={{ color: '#1A2E23' }}>{a.name}</span>
                          {a.cas_number && (
                            <span style={{ color: '#8A9B90' }}>
                              {' '}&middot; {a.cas_number}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                    <BrassButton size="sm" icon={Plus} className="w-full">
                      Assign to {selectedPosition}
                    </BrassButton>
                  </div>
                </div>
              )}

              {/* Occupied cell selected */}
              {selectedPosition && selectedItem && (
                <div className="space-y-3">
                  {/* Item card */}
                  <div>
                    <p
                      className="text-sm font-semibold"
                      style={{ color: '#1A2E23' }}
                    >
                      {selectedItem.name}
                    </p>
                    {selectedItem.cas_number && (
                      <p className="text-xs mt-0.5" style={{ color: '#8A9B90' }}>
                        CAS: {selectedItem.cas_number}
                      </p>
                    )}
                  </div>

                  <div
                    className="border-t pt-3 space-y-2"
                    style={{ borderColor: 'rgba(0,40,20,0.06)' }}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs" style={{ color: '#5A6E62' }}>
                        Position
                      </span>
                      <span
                        className="text-xs font-mono"
                        style={{ color: '#2D7A4F' }}
                      >
                        {selectedPosition}
                      </span>
                    </div>

                    {selectedItem.quantity != null && selectedItem.unit && (
                      <div className="flex justify-between items-center">
                        <span className="text-xs" style={{ color: '#5A6E62' }}>
                          Quantity
                        </span>
                        <span className="text-xs" style={{ color: '#1A2E23' }}>
                          {selectedItem.quantity} {selectedItem.unit}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <span className="text-xs" style={{ color: '#5A6E62' }}>
                        Status
                      </span>
                      <StatusBadge {...statusBadgeProps(selectedItem.status)} size="sm" />
                    </div>

                    {selectedItem.ghs_pictograms.length > 0 && (
                      <div className="flex flex-col gap-1 pt-1">
                        <span className="text-xs" style={{ color: '#5A6E62' }}>
                          Hazards
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {selectedItem.ghs_pictograms.map((p) => (
                            <span
                              key={p}
                              className="text-[10px] px-1.5 py-0.5 rounded capitalize"
                              style={{
                                background: 'rgba(248,113,113,0.12)',
                                color: '#DC2626',
                                border: '1px solid rgba(248,113,113,0.25)',
                              }}
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div
                    className="border-t pt-3 flex gap-2"
                    style={{ borderColor: 'rgba(0,40,20,0.06)' }}
                  >
                    <BrassButton
                      size="sm"
                      icon={Eye}
                      onClick={() => navigate(`/inventory/${selectedItem.id}`)}
                      className="flex-1"
                    >
                      View Detail
                    </BrassButton>
                    <BrassButton
                      size="sm"
                      variant="glass"
                      icon={MoveRight}
                      onClick={() => {
                        // In production: open move dialog
                        console.info(`Move ${selectedItem.id} from ${selectedPosition}`);
                      }}
                    >
                      Move
                    </BrassButton>
                  </div>
                </div>
              )}
            </GlassCard>
          </aside>
        </div>
      </div>
    </>
  );
}
