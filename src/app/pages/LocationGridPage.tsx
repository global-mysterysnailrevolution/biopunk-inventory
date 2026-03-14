// =============================================
// BioPunk IMS -- Location Grid Page (Full-Screen)
// =============================================

import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router';
import {
  ArrowLeft,
  Plus,
  Thermometer,
  Lock,
  Package,
  Trash2,
  Edit,
} from 'lucide-react';
import type { Location } from '@shared/types/inventory';
import { formatDate } from '@app/lib/utils';
import { GlassCard } from '@app/components/ui/GlassCard';
import { BrassButton } from '@app/components/ui/BrassButton';
import { StatusBadge } from '@app/components/ui/StatusBadge';
import { LocationBreadcrumb } from '@app/components/ui/LocationBreadcrumb';
import { LegacyFreezerGrid as FreezerGrid, type GridItem } from '@app/components/locations/FreezerGrid';

// ── Mock Data (shared with LocationsPage) ────

const mockGridLocations: Record<string, Location> = {
  'loc-freezer-20': {
    id: 'loc-freezer-20',
    name: 'Freezer -20\u00B0C',
    parent_id: 'loc-main-lab',
    type: 'unit',
    description: 'Standard -20C freezer for reagent storage',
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
    item_count: 6,
    path: 'BioPunk Lab > Main Lab > Freezer -20\u00B0C',
  },
  'loc-freezer-80': {
    id: 'loc-freezer-80',
    name: 'Freezer -80\u00B0C',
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
    item_count: 4,
    path: 'BioPunk Lab > Main Lab > Freezer -80\u00B0C',
  },
};

const mockGridItems: Record<string, GridItem[]> = {
  'loc-freezer-20': [
    {
      id: 'item-taq-poly',
      name: 'Taq DNA Polymerase',
      grid_position: 'A1',
      quantity: 500,
      unit: 'U',
      status: 'active',
      expiration_date: '2026-08-15T00:00:00Z',
    },
    {
      id: 'item-t4-ligase',
      name: 'T4 DNA Ligase',
      grid_position: 'A3',
      quantity: 1000,
      unit: 'U',
      status: 'active',
      expiration_date: '2026-11-01T00:00:00Z',
    },
    {
      id: 'item-sybr-green',
      name: 'SYBR Green Master Mix',
      grid_position: 'B5',
      quantity: 200,
      unit: 'rxn',
      status: 'active',
      expiration_date: '2026-03-20T00:00:00Z',
    },
    {
      id: 'item-dntp-mix',
      name: 'dNTP Mix (10mM)',
      grid_position: 'C2',
      quantity: 1,
      unit: 'mL',
      status: 'active',
      expiration_date: '2027-01-15T00:00:00Z',
    },
    {
      id: 'item-old-buffer',
      name: 'PCR Buffer (expired)',
      grid_position: 'E7',
      quantity: 0.5,
      unit: 'mL',
      status: 'expired',
      expiration_date: '2025-12-01T00:00:00Z',
    },
    {
      id: 'item-res-enzyme',
      name: 'EcoRI Restriction Enzyme',
      grid_position: 'D4',
      quantity: 250,
      unit: 'U',
      status: 'active',
      expiration_date: '2026-04-05T00:00:00Z',
    },
  ],
  'loc-freezer-80': [
    {
      id: 'item-comp-cells',
      name: 'DH5a Competent Cells',
      grid_position: 'A1',
      quantity: 20,
      unit: 'vials',
      status: 'active',
      expiration_date: '2026-12-01T00:00:00Z',
    },
    {
      id: 'item-rna-sample',
      name: 'Total RNA (HeLa)',
      grid_position: 'B3',
      quantity: 50,
      unit: 'ug',
      status: 'active',
      expiration_date: '2027-03-01T00:00:00Z',
    },
    {
      id: 'item-plasmid-stock',
      name: 'pUC19 Plasmid Stock',
      grid_position: 'C6',
      quantity: 10,
      unit: 'ug',
      status: 'active',
      expiration_date: '2027-06-15T00:00:00Z',
    },
    {
      id: 'item-depleted-ab',
      name: 'Anti-GFP Antibody (depleted)',
      grid_position: 'F2',
      quantity: 0,
      unit: 'uL',
      status: 'depleted',
      expiration_date: '2026-09-01T00:00:00Z',
    },
  ],
};

// Breadcrumb paths for each location
const breadcrumbPaths: Record<string, string[]> = {
  'loc-freezer-20': ['BioPunk Lab', 'Main Lab', 'Freezer -20\u00B0C'],
  'loc-freezer-80': ['BioPunk Lab', 'Main Lab', 'Freezer -80\u00B0C'],
};

// ── Helpers ──────────────────────────────────

function getStatusBadge(status: string) {
  switch (status) {
    case 'active':
      return { status: 'ok' as const, label: 'Active' };
    case 'expired':
      return { status: 'danger' as const, label: 'Expired' };
    case 'depleted':
      return { status: 'warn' as const, label: 'Depleted' };
    case 'quarantined':
      return { status: 'danger' as const, label: 'Quarantined' };
    default:
      return { status: 'info' as const, label: status };
  }
}

// ── Page Component ───────────────────────────

export function LocationGridPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedCell, setSelectedCell] = useState<string | null>(null);

  const location = id ? mockGridLocations[id] : undefined;
  const items = id ? mockGridItems[id] ?? [] : [];
  const breadcrumb = id ? breadcrumbPaths[id] ?? [] : [];

  const selectedItem = useMemo(() => {
    if (!selectedCell) return null;
    return items.find((i) => i.grid_position === selectedCell) ?? null;
  }, [selectedCell, items]);

  // Stats
  const stats = useMemo(() => {
    const total = (location?.grid_rows ?? 0) * (location?.grid_cols ?? 0);
    const occupied = items.length;
    const expired = items.filter(
      (i) =>
        i.status === 'expired' ||
        (i.expiration_date && new Date(i.expiration_date) < new Date())
    ).length;
    const depleted = items.filter((i) => i.status === 'depleted').length;
    return { total, occupied, available: total - occupied, expired, depleted };
  }, [location, items]);

  if (!location) {
    return (
      <div className="flex items-center justify-center h-full">
        <GlassCard hoverable={false} padding="p-12">
          <div className="text-center">
            <Package
              size={40}
              className="mx-auto mb-4"
              style={{ color: '#8A9B90' }}
            />
            <p
              className="text-sm mb-4"
              style={{ color: '#8A9B90' }}
            >
              Grid location not found
            </p>
            <BrassButton
              size="sm"
              icon={ArrowLeft}
              onClick={() => navigate('/locations')}
            >
              Back to Locations
            </BrassButton>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Top bar */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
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
              {location.name} Grid Editor
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {location.temp_min != null && (
            <span
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg"
              style={{
                background: 'rgba(96, 165, 250, 0.1)',
                color: '#2563EB',
              }}
            >
              <Thermometer size={12} />
              {location.temp_min}&deg; to {location.temp_max}&deg;C
            </span>
          )}
          {location.access_restricted && (
            <span
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg"
              style={{
                background: 'rgba(251, 191, 36, 0.1)',
                color: '#CA8A04',
              }}
            >
              <Lock size={12} />
              Restricted
            </span>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="flex gap-4 flex-1 min-h-0">
        {/* Grid area */}
        <div className="flex-1 overflow-auto">
          <FreezerGrid
            location={location}
            items={items}
            onCellClick={(pos) => setSelectedCell(pos)}
          />
        </div>

        {/* Sidebar */}
        <div className="w-72 flex-shrink-0 flex flex-col gap-4">
          {/* Stats */}
          <GlassCard hoverable={false} padding="p-4">
            <h3
              className="text-xs font-semibold uppercase tracking-wider mb-3"
              style={{ color: '#5A6E62' }}
            >
              Grid Summary
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span style={{ color: '#5A6E62' }}>Total Cells</span>
                <span style={{ color: '#1A2E23' }}>{stats.total}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: '#5A6E62' }}>Occupied</span>
                <span style={{ color: '#16A34A' }}>{stats.occupied}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: '#5A6E62' }}>Available</span>
                <span style={{ color: '#1A2E23' }}>{stats.available}</span>
              </div>
              {stats.expired > 0 && (
                <div className="flex justify-between text-sm">
                  <span style={{ color: '#5A6E62' }}>Expired</span>
                  <span style={{ color: '#DC2626' }}>{stats.expired}</span>
                </div>
              )}
              {stats.depleted > 0 && (
                <div className="flex justify-between text-sm">
                  <span style={{ color: '#5A6E62' }}>Depleted</span>
                  <span style={{ color: '#CA8A04' }}>{stats.depleted}</span>
                </div>
              )}

              {/* Occupancy bar */}
              <div className="mt-2 pt-2 border-t" style={{ borderColor: 'rgba(0,40,20,0.06)' }}>
                <div className="flex justify-between text-xs mb-1">
                  <span style={{ color: '#8A9B90' }}>Occupancy</span>
                  <span style={{ color: '#2D7A4F' }}>
                    {stats.total > 0
                      ? Math.round((stats.occupied / stats.total) * 100)
                      : 0}
                    %
                  </span>
                </div>
                <div
                  className="w-full h-1.5 rounded-full overflow-hidden"
                  style={{ background: 'rgba(0,40,20,0.06)' }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${stats.total > 0 ? (stats.occupied / stats.total) * 100 : 0}%`,
                      background: 'linear-gradient(90deg, #1e6b3c, #2D7A4F)',
                    }}
                  />
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Selected cell detail */}
          <GlassCard hoverable={false} padding="p-4" className="flex-1">
            <h3
              className="text-xs font-semibold uppercase tracking-wider mb-3"
              style={{ color: '#5A6E62' }}
            >
              {selectedCell ? `Cell ${selectedCell}` : 'Cell Detail'}
            </h3>

            {!selectedCell && (
              <div className="flex flex-col items-center justify-center py-8">
                <Package
                  size={24}
                  className="mb-2"
                  style={{ color: '#8A9B90' }}
                />
                <p className="text-xs text-center" style={{ color: '#8A9B90' }}>
                  Click a cell in the grid to view its contents
                </p>
              </div>
            )}

            {selectedCell && !selectedItem && (
              <div className="space-y-4">
                <div
                  className="flex items-center justify-center py-6 rounded-lg border border-dashed"
                  style={{ borderColor: 'rgba(0,40,20,0.10)' }}
                >
                  <p className="text-sm" style={{ color: '#8A9B90' }}>
                    Empty cell
                  </p>
                </div>
                <BrassButton size="sm" icon={Plus} className="w-full">
                  Assign Item
                </BrassButton>
              </div>
            )}

            {selectedCell && selectedItem && (
              <div className="space-y-3">
                <div>
                  <p
                    className="text-sm font-semibold"
                    style={{ color: '#1A2E23' }}
                  >
                    {selectedItem.name}
                  </p>
                  <p className="text-xs mt-1" style={{ color: '#8A9B90' }}>
                    ID: {selectedItem.id}
                  </p>
                </div>

                <div
                  className="border-t pt-3 space-y-2"
                  style={{ borderColor: 'rgba(0,40,20,0.06)' }}
                >
                  <div className="flex justify-between">
                    <span className="text-xs" style={{ color: '#5A6E62' }}>
                      Position
                    </span>
                    <span
                      className="text-xs font-mono"
                      style={{ color: '#2D7A4F' }}
                    >
                      {selectedCell}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs" style={{ color: '#5A6E62' }}>
                      Quantity
                    </span>
                    <span className="text-xs" style={{ color: '#1A2E23' }}>
                      {selectedItem.quantity} {selectedItem.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs" style={{ color: '#5A6E62' }}>
                      Status
                    </span>
                    <StatusBadge
                      {...getStatusBadge(selectedItem.status)}
                      size="sm"
                    />
                  </div>
                  {selectedItem.expiration_date && (
                    <div className="flex justify-between">
                      <span className="text-xs" style={{ color: '#5A6E62' }}>
                        Expires
                      </span>
                      <span className="text-xs" style={{ color: '#1A2E23' }}>
                        {formatDate(selectedItem.expiration_date)}
                      </span>
                    </div>
                  )}
                </div>

                <div
                  className="border-t pt-3 flex gap-2"
                  style={{ borderColor: 'rgba(0,40,20,0.06)' }}
                >
                  <BrassButton size="sm" variant="glass" icon={Edit} className="flex-1">
                    Edit
                  </BrassButton>
                  <BrassButton size="sm" variant="danger" icon={Trash2}>
                    Remove
                  </BrassButton>
                </div>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
