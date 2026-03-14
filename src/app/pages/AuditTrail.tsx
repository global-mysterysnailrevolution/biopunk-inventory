// ===================================================
// BioPunk IMS -- Audit Trail (/compliance/audit)
// ===================================================

import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, Shield, Download, Filter, Clock,
  User, FileText,
} from 'lucide-react';
import { GlassCard, BrassButton } from '@app/components/ui';
import { formatDate, cn } from '@app/lib/utils';
import type { AuditEntry, AuditAction } from '@shared/types/inventory';

// -- Mock Data ------------------------------------

const mockAuditLog: AuditEntry[] = [
  {
    id: 'AUD-201',
    entity_type: 'item',
    entity_id: 'ITM-001',
    action: 'update',
    field_name: 'quantity',
    old_value: '3000',
    new_value: '2500',
    reason: 'Dispensed 500 mL for RNA extraction protocol P-2026-03',
    user_id: 'USR-003',
    user_name: 'A. Chen',
    ip_address: '10.0.1.42',
    signature_hash: 'a7c3f1e9d4b25f8a1c6e3d7b9f2a4c8e',
    timestamp: '2026-03-13T14:22:00Z',
  },
  {
    id: 'AUD-200',
    entity_type: 'order',
    entity_id: 'PO-2026-0352',
    action: 'create',
    field_name: null,
    old_value: null,
    new_value: 'status:requested',
    reason: 'New purchase request submitted',
    user_id: 'USR-001',
    user_name: 'Dr. Tanaka',
    ip_address: '10.0.1.10',
    signature_hash: 'b8d4e2f6a1c9e5b3d7f1a5c9e3b7d2f6',
    timestamp: '2026-03-12T10:30:00Z',
  },
  {
    id: 'AUD-199',
    entity_type: 'item',
    entity_id: 'ITM-003',
    action: 'receive',
    field_name: 'quantity',
    old_value: '200',
    new_value: '450',
    reason: 'Received shipment PO-2026-0341',
    user_id: 'USR-002',
    user_name: 'M. Rodriguez',
    ip_address: '10.0.1.22',
    signature_hash: 'c5f1a9e7b3d2f8a4c6e1b5d9f3a7c2e8',
    timestamp: '2026-03-10T11:05:00Z',
  },
  {
    id: 'AUD-198',
    entity_type: 'item',
    entity_id: 'ITM-006',
    action: 'dispense',
    field_name: 'quantity',
    old_value: '50',
    new_value: '12',
    reason: 'Used 38 uL for ligation reaction — Experiment E-2026-42',
    user_id: 'USR-005',
    user_name: 'K. Okonkwo',
    ip_address: '10.0.1.38',
    signature_hash: 'd2e8c4f6a1b7d3e9c5f1a4b8d6e2c7f3',
    timestamp: '2026-03-08T09:15:00Z',
  },
  {
    id: 'AUD-197',
    entity_type: 'waste',
    entity_id: 'WS-003',
    action: 'create',
    field_name: null,
    old_value: null,
    new_value: 'waste_code:D003',
    reason: 'Logged reactive waste from expired peroxide disposal',
    user_id: 'USR-003',
    user_name: 'A. Chen',
    ip_address: '10.0.1.42',
    signature_hash: 'e9f3b7d1a5c2e8f4b6d2a9e5c3f7b1d4',
    timestamp: '2026-02-28T11:15:00Z',
  },
  {
    id: 'AUD-196',
    entity_type: 'order',
    entity_id: 'PO-2026-0341',
    action: 'update',
    field_name: 'status',
    old_value: 'shipped',
    new_value: 'received',
    reason: 'Package received and checked in',
    user_id: 'USR-001',
    user_name: 'Dr. Tanaka',
    ip_address: '10.0.1.10',
    signature_hash: 'f4a8c2e6d1b9f3c7a5e2b6d4f8a1c5e9',
    timestamp: '2026-02-25T15:30:00Z',
  },
  {
    id: 'AUD-195',
    entity_type: 'item',
    entity_id: 'ITM-015',
    action: 'dispose',
    field_name: 'status',
    old_value: 'active',
    new_value: 'disposed',
    reason: 'Methanol lot expired. Transferred to waste stream WS-002.',
    user_id: 'USR-001',
    user_name: 'Dr. Tanaka',
    ip_address: '10.0.1.10',
    signature_hash: 'a1b5c9d3e7f2a6b4c8d2e6f1a4b8c3d7',
    timestamp: '2026-02-20T16:00:00Z',
  },
  {
    id: 'AUD-194',
    entity_type: 'location',
    entity_id: 'loc-freezer-20',
    action: 'update',
    field_name: 'temp_max',
    old_value: '-18',
    new_value: '-20',
    reason: 'Adjusted setpoint after calibration service',
    user_id: 'USR-002',
    user_name: 'M. Rodriguez',
    ip_address: '10.0.1.22',
    signature_hash: 'b6c1d5e9f3a7b2c6d1e5f9a3b7c2d6e1',
    timestamp: '2026-02-15T10:00:00Z',
  },
];

// -- Helpers --------------------------------------

const actionColors: Record<string, string> = {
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

const entityTypes = ['item', 'order', 'waste', 'location', 'user', 'compliance'];
const actionTypes: AuditAction[] = ['create', 'update', 'delete', 'checkout', 'return', 'transfer', 'dispose', 'dispense', 'receive'];

// -- Filter Bar -----------------------------------

interface Filters {
  entityType: string;
  actionType: string;
  user: string;
  dateFrom: string;
  dateTo: string;
}

// -- Page -----------------------------------------

export function AuditTrail() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<Filters>({
    entityType: '',
    actionType: '',
    user: '',
    dateFrom: '',
    dateTo: '',
  });
  const [showFilters, setShowFilters] = useState(false);

  const setFilter = <K extends keyof Filters>(key: K) => (value: Filters[K]) =>
    setFilters((f) => ({ ...f, [key]: value }));

  const filtered = mockAuditLog.filter((entry) => {
    if (filters.entityType && entry.entity_type !== filters.entityType) return false;
    if (filters.actionType && entry.action !== filters.actionType) return false;
    if (filters.user && !entry.user_name.toLowerCase().includes(filters.user.toLowerCase())) return false;
    if (filters.dateFrom && new Date(entry.timestamp) < new Date(filters.dateFrom)) return false;
    if (filters.dateTo && new Date(entry.timestamp) > new Date(filters.dateTo + 'T23:59:59')) return false;
    return true;
  });

  const handleExport = () => {
    const csv = [
      ['Timestamp', 'User', 'Entity Type', 'Entity ID', 'Action', 'Field', 'Old Value', 'New Value', 'Reason', 'Hash'].join(','),
      ...filtered.map((e) =>
        [
          e.timestamp, e.user_name, e.entity_type, e.entity_id, e.action,
          e.field_name ?? '', e.old_value ?? '', e.new_value ?? '',
          `"${e.reason ?? ''}"`, e.signature_hash,
        ].join(',')
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputClass = 'px-3 py-2 rounded-lg text-sm bg-white/70 border border-[rgba(0,40,20,0.10)] focus:outline-none focus:border-[#2D7A4F] transition-colors';

  return (
    <div className="space-y-5">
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
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-2xl font-bold" style={{ color: '#1A2E23' }}>Audit Trail</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters((v) => !v)}
            className="btn-glass flex items-center gap-1.5 px-3 py-2 text-sm"
            style={{
              borderColor: showFilters ? '#2D7A4F' : undefined,
              color: showFilters ? '#2D7A4F' : undefined,
            }}
          >
            <Filter size={14} /> Filters {Object.values(filters).some(Boolean) ? `(${Object.values(filters).filter(Boolean).length})` : ''}
          </button>
          <button
            onClick={handleExport}
            className="btn-glass flex items-center gap-1.5 px-3 py-2 text-sm"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Immutability Banner */}
      <div
        className="flex items-center gap-3 px-4 py-3 rounded-lg"
        style={{ background: 'rgba(45,122,79,0.06)', border: '1px solid rgba(45,122,79,0.20)' }}
      >
        <Shield size={16} style={{ color: '#16A34A' }} />
        <p className="text-sm" style={{ color: '#15803D' }}>
          This log is tamper-proof and cannot be modified. All entries are cryptographically signed (SHA-256) in compliance with 21 CFR Part 11.
        </p>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <GlassCard hoverable={false} padding="p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            <div>
              <label className="text-xs uppercase tracking-wider mb-1 block" style={{ color: '#8A9B90' }}>
                Entity Type
              </label>
              <select
                value={filters.entityType}
                onChange={(e) => setFilter('entityType')(e.target.value)}
                className={cn(inputClass, 'w-full')}
                style={{ color: '#1A2E23' }}
              >
                <option value="">All</option>
                {entityTypes.map((t) => (
                  <option key={t} value={t} className="capitalize">{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider mb-1 block" style={{ color: '#8A9B90' }}>
                Action Type
              </label>
              <select
                value={filters.actionType}
                onChange={(e) => setFilter('actionType')(e.target.value)}
                className={cn(inputClass, 'w-full')}
                style={{ color: '#1A2E23' }}
              >
                <option value="">All</option>
                {actionTypes.map((a) => (
                  <option key={a} value={a} className="capitalize">{a}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider mb-1 block" style={{ color: '#8A9B90' }}>
                User
              </label>
              <input
                type="text"
                value={filters.user}
                onChange={(e) => setFilter('user')(e.target.value)}
                placeholder="Search user..."
                className={cn(inputClass, 'w-full')}
                style={{ color: '#1A2E23' }}
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider mb-1 block" style={{ color: '#8A9B90' }}>
                From Date
              </label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilter('dateFrom')(e.target.value)}
                className={cn(inputClass, 'w-full')}
                style={{ color: '#1A2E23' }}
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider mb-1 block" style={{ color: '#8A9B90' }}>
                To Date
              </label>
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilter('dateTo')(e.target.value)}
                className={cn(inputClass, 'w-full')}
                style={{ color: '#1A2E23' }}
              />
            </div>
          </div>
          <div className="flex justify-end mt-3">
            <button
              onClick={() => setFilters({ entityType: '', actionType: '', user: '', dateFrom: '', dateTo: '' })}
              className="text-xs transition-colors"
              style={{ color: '#8A9B90' }}
            >
              Clear filters
            </button>
          </div>
        </GlassCard>
      )}

      {/* Results count */}
      <p className="text-xs" style={{ color: '#8A9B90' }}>
        Showing {filtered.length} of {mockAuditLog.length} entries
      </p>

      {/* Timeline */}
      <div className="space-y-3">
        {filtered.map((entry) => (
          <GlassCard key={entry.id} hoverable={false} padding="p-4">
            <div className="flex items-start gap-4">
              {/* Action dot */}
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1.5"
                style={{ background: actionColors[entry.action] ?? '#5A6E62' }}
              />

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className="text-sm font-semibold capitalize"
                    style={{ color: actionColors[entry.action] ?? '#5A6E62' }}
                  >
                    {entry.action}
                  </span>
                  <span className="badge-info px-1.5 py-0.5 rounded text-xs font-medium capitalize">
                    {entry.entity_type}
                  </span>
                  <span className="text-xs font-mono" style={{ color: '#8A9B90' }}>
                    {entry.entity_id}
                  </span>
                </div>

                {entry.field_name && (
                  <div className="flex items-center gap-2 mt-1 text-xs" style={{ color: '#5A6E62' }}>
                    <FileText size={11} />
                    <span className="font-mono">{entry.field_name}</span>
                    {entry.old_value && entry.new_value && (
                      <>
                        <span style={{ color: '#8A9B90' }}>{entry.old_value}</span>
                        <span style={{ color: '#8A9B90' }}>→</span>
                        <span style={{ color: '#1A2E23' }}>{entry.new_value}</span>
                      </>
                    )}
                  </div>
                )}

                {entry.reason && (
                  <p className="text-xs mt-1" style={{ color: '#5A6E62' }}>{entry.reason}</p>
                )}

                <div className="flex items-center gap-4 mt-2 text-xs" style={{ color: '#8A9B90' }}>
                  <span className="flex items-center gap-1">
                    <User size={10} /> {entry.user_name}
                  </span>
                  {entry.ip_address && <span>{entry.ip_address}</span>}
                  <span className="font-mono text-[10px] truncate max-w-[160px]" title={entry.signature_hash}>
                    #{entry.signature_hash.slice(0, 16)}...
                  </span>
                </div>
              </div>

              {/* Timestamp */}
              <div className="text-right flex-shrink-0">
                <div className="flex items-center gap-1 text-xs" style={{ color: '#8A9B90' }}>
                  <Clock size={11} />
                  <span>{formatDate(entry.timestamp, { relative: true })}</span>
                </div>
                <p className="text-xs mt-0.5" style={{ color: '#8A9B90' }}>
                  {new Date(entry.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          </GlassCard>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Filter size={32} className="mx-auto mb-3" style={{ color: '#8A9B90' }} />
            <p className="text-sm" style={{ color: '#8A9B90' }}>No audit entries match the current filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
