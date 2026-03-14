// ===================================================
// BioPunk IMS -- Waste Management (/compliance/waste)
// ===================================================

import {
  Trash2,
  AlertTriangle,
  FileText,
  Shield,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import { useNavigate } from 'react-router';
import { GlassCard, MetricCard, StatusBadge, DataTable } from '@app/components/ui';
import type { Column } from '@app/components/ui';
import { formatDate } from '@app/lib/utils';
import type { WasteStream } from '@shared/types/inventory';

// -- Mock Data ------------------------------------

const mockWasteStreams: WasteStream[] = [
  {
    id: 'WS-001',
    item_id: 'ITM-004',
    waste_code: 'D002',
    waste_description: 'Corrosive waste (spent HCl solutions)',
    quantity: 3.2,
    unit: 'L',
    generation_date: '2026-01-15',
    accumulation_start: '2026-01-15',
    container_type: 'Carboy (5-gal)',
    container_location_id: 'LOC-SAA-01',
    status: 'accumulating',
    manifest_number: null,
    transporter: null,
    receiving_facility: null,
    disposal_method: null,
    disposal_date: null,
    created_by: 'M. Rodriguez',
    created_at: '2026-01-15T09:00:00Z',
  },
  {
    id: 'WS-002',
    item_id: null,
    waste_code: 'D001',
    waste_description: 'Ignitable waste (solvent mixtures)',
    quantity: 8.5,
    unit: 'L',
    generation_date: '2025-12-20',
    accumulation_start: '2025-12-20',
    container_type: 'Safety Can (5-gal)',
    container_location_id: 'LOC-SAA-02',
    status: 'accumulating',
    manifest_number: null,
    transporter: null,
    receiving_facility: null,
    disposal_method: null,
    disposal_date: null,
    created_by: 'Dr. Tanaka',
    created_at: '2025-12-20T14:30:00Z',
  },
  {
    id: 'WS-003',
    item_id: null,
    waste_code: 'D003',
    waste_description: 'Reactive waste (expired peroxides)',
    quantity: 0.5,
    unit: 'L',
    generation_date: '2026-02-28',
    accumulation_start: '2026-02-28',
    container_type: 'Glass Bottle (1L)',
    container_location_id: 'LOC-SAA-01',
    status: 'accumulating',
    manifest_number: null,
    transporter: null,
    receiving_facility: null,
    disposal_method: null,
    disposal_date: null,
    created_by: 'A. Chen',
    created_at: '2026-02-28T11:15:00Z',
  },
  {
    id: 'WS-004',
    item_id: null,
    waste_code: 'F003',
    waste_description: 'Spent non-halogenated solvents (ethanol, acetone)',
    quantity: 15.0,
    unit: 'L',
    generation_date: '2025-11-10',
    accumulation_start: '2025-11-10',
    container_type: 'Drum (30-gal)',
    container_location_id: 'LOC-CAA-01',
    status: 'manifested',
    manifest_number: 'MN-2026-00142',
    transporter: 'Clean Harbors',
    receiving_facility: 'Clean Harbors Deer Park',
    disposal_method: 'Fuel blending',
    disposal_date: null,
    created_by: 'Dr. Tanaka',
    created_at: '2025-11-10T08:45:00Z',
  },
  {
    id: 'WS-005',
    item_id: null,
    waste_code: 'D007',
    waste_description: 'Chromium-containing waste (Cr staining solutions)',
    quantity: 2.0,
    unit: 'L',
    generation_date: '2025-10-01',
    accumulation_start: '2025-10-01',
    container_type: 'HDPE Container (2.5-gal)',
    container_location_id: 'LOC-CAA-01',
    status: 'disposed',
    manifest_number: 'MN-2025-00891',
    transporter: 'Stericycle',
    receiving_facility: 'US Ecology Nevada',
    disposal_method: 'Chemical treatment & stabilization',
    disposal_date: '2025-12-15',
    created_by: 'K. Okonkwo',
    created_at: '2025-10-01T10:00:00Z',
  },
];

// -- Accumulation timer logic ---------------------

function getDaysAccumulating(start: string): number {
  const startDate = new Date(start);
  const now = new Date('2026-03-13');
  return Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
}

function getDaysRemaining(start: string, limit: number = 90): number {
  return Math.max(0, limit - getDaysAccumulating(start));
}

function getTimerColor(daysRemaining: number): string {
  if (daysRemaining < 7) return '#DC2626';
  if (daysRemaining < 30) return '#CA8A04';
  return '#16A34A';
}

function getTimerBadge(daysRemaining: number): 'ok' | 'warn' | 'danger' {
  if (daysRemaining < 7) return 'danger';
  if (daysRemaining < 30) return 'warn';
  return 'ok';
}

// -- Monthly generation for generator status ------

const monthlyGenKg = 42; // kg/month
const sqgThreshold = 100; // kg/month for SQG
const lqgThreshold = 1000; // kg/month for LQG

// -- Table columns --------------------------------

const wasteColumns: Column<WasteStream>[] = [
  {
    key: 'waste_code',
    header: 'Waste Code',
    sortable: true,
    render: (row) => <span className="font-mono font-medium" style={{ color: '#2D7A4F' }}>{row.waste_code}</span>,
  },
  {
    key: 'waste_description',
    header: 'Description',
    sortable: true,
    render: (row) => <span style={{ color: '#1A2E23' }}>{row.waste_description}</span>,
  },
  {
    key: 'quantity',
    header: 'Quantity',
    sortable: true,
    render: (row) => <span style={{ color: '#5A6E62' }}>{row.quantity} {row.unit}</span>,
  },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    render: (row) => {
      const map: Record<string, { status: 'ok' | 'warn' | 'danger' | 'info'; label: string }> = {
        accumulating: { status: 'warn', label: 'Accumulating' },
        manifested: { status: 'info', label: 'Manifested' },
        shipped: { status: 'info', label: 'Shipped' },
        disposed: { status: 'ok', label: 'Disposed' },
      };
      const cfg = map[row.status] ?? { status: 'info', label: row.status };
      return <StatusBadge status={cfg.status} label={cfg.label} size="sm" />;
    },
  },
  {
    key: 'manifest_number',
    header: 'Manifest #',
    render: (row) => (
      <span className="font-mono text-xs" style={{ color: '#5A6E62' }}>{row.manifest_number ?? '--'}</span>
    ),
  },
  {
    key: 'disposal_date',
    header: 'Disposal Date',
    sortable: true,
    render: (row) => <span style={{ color: '#5A6E62' }}>{formatDate(row.disposal_date)}</span>,
  },
];

// -- Page -----------------------------------------

export function WasteManagement() {
  const navigate = useNavigate();

  const activeStreams = mockWasteStreams.filter((w) => w.status === 'accumulating');
  const accumulationAlerts = activeStreams.filter(
    (w) => getDaysRemaining(w.accumulation_start) < 30
  ).length;
  const pendingManifests = mockWasteStreams.filter((w) => w.status === 'manifested').length;

  return (
    <div className="space-y-6">
      {/* Back nav */}
      <button
        onClick={() => navigate('/compliance')}
        className="flex items-center gap-2 text-sm transition-colors"
        style={{ color: '#5A6E62' }}
      >
        <ArrowLeft size={16} />
        Back to Compliance Hub
      </button>

      {/* Header */}
      <h1 className="text-2xl font-bold" style={{ color: '#1A2E23' }}>Waste Management</h1>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Waste Streams"
          value={activeStreams.length}
          icon={Trash2}
          trend="flat"
        />
        <MetricCard
          title="Accumulation Alerts"
          value={accumulationAlerts}
          icon={AlertTriangle}
          trend={accumulationAlerts > 0 ? 'up' : 'flat'}
          change={accumulationAlerts > 0 ? accumulationAlerts : undefined}
        />
        <MetricCard
          title="Manifests Pending"
          value={pendingManifests}
          icon={FileText}
          trend="flat"
        />
        <MetricCard
          title="Generator Status"
          value="SQG"
          icon={Shield}
          trend="flat"
        />
      </div>

      {/* Accumulation Timers */}
      <GlassCard hoverable={false}>
        <div className="flex items-center gap-2 mb-4">
          <Clock size={18} style={{ color: '#2D7A4F' }} />
          <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
            Accumulation Timers (90-day limit)
          </h2>
        </div>

        {activeStreams.length === 0 ? (
          <p className="text-sm py-4 text-center" style={{ color: '#5A6E62' }}>No active accumulation containers.</p>
        ) : (
          <div className="space-y-3">
            {activeStreams.map((ws) => {
              const daysUsed = getDaysAccumulating(ws.accumulation_start);
              const daysLeft = getDaysRemaining(ws.accumulation_start);
              const pct = Math.min(100, (daysUsed / 90) * 100);
              const color = getTimerColor(daysLeft);
              const badge = getTimerBadge(daysLeft);

              return (
                <div
                  key={ws.id}
                  className="flex items-center gap-4 rounded-lg p-3"
                  style={{ background: 'rgba(0,40,20,0.03)' }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs" style={{ color: '#2D7A4F' }}>{ws.waste_code}</span>
                      <span className="text-sm truncate" style={{ color: '#1A2E23' }}>{ws.waste_description}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs" style={{ color: '#8A9B90' }}>
                      <span>Started: {formatDate(ws.accumulation_start)}</span>
                      <span>Location: SAA</span>
                    </div>
                    <div
                      className="mt-2 h-1.5 rounded-full overflow-hidden"
                      style={{ background: 'rgba(0,40,20,0.06)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, background: color }}
                      />
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <StatusBadge
                      status={badge}
                      label={`${daysLeft}d left`}
                    />
                    <p className="text-xs mt-1" style={{ color: '#8A9B90' }}>Day {daysUsed}/90</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>

      {/* Waste Streams Table */}
      <GlassCard hoverable={false} padding="p-0">
        <div className="px-6 pt-6 pb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
            Waste Streams
          </h2>
        </div>
        <DataTable
          data={mockWasteStreams}
          columns={wasteColumns}
          searchable
        />
      </GlassCard>

      {/* Generator Status Calculator */}
      <GlassCard hoverable={false}>
        <div className="flex items-center gap-2 mb-4">
          <Shield size={18} style={{ color: '#2D7A4F' }} />
          <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
            Generator Status Calculator
          </h2>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm" style={{ color: '#5A6E62' }}>Monthly hazardous waste generation</p>
            <p className="text-lg font-bold" style={{ color: '#1A2E23' }}>{monthlyGenKg} kg/month</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs" style={{ color: '#8A9B90' }}>
              <span>VSQG ({"<"}100 kg)</span>
              <span>SQG (100-1000 kg)</span>
              <span>LQG ({">"}1000 kg)</span>
            </div>
            <div
              className="h-4 rounded-full overflow-hidden relative"
              style={{ background: 'rgba(0,40,20,0.06)' }}
            >
              {/* SQG threshold marker */}
              <div
                className="absolute top-0 bottom-0 w-px"
                style={{ left: `${(sqgThreshold / lqgThreshold) * 100}%`, background: 'rgba(202,138,4,0.6)' }}
              />
              {/* Current generation bar */}
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, (monthlyGenKg / lqgThreshold) * 100)}%`,
                  background: monthlyGenKg < sqgThreshold ? '#16A34A' : '#CA8A04',
                }}
              />
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge
                status={monthlyGenKg < sqgThreshold ? 'ok' : monthlyGenKg < lqgThreshold ? 'warn' : 'danger'}
                label={monthlyGenKg < sqgThreshold ? 'VSQG' : monthlyGenKg < lqgThreshold ? 'SQG' : 'LQG'}
              />
              <span className="text-xs" style={{ color: '#5A6E62' }}>
                Current classification: Very Small Quantity Generator
              </span>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
