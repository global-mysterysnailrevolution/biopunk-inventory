// ===================================================
// BioPunk IMS -- Controlled Substances (/compliance/controlled)
// ===================================================

import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, Lock, Plus, X, ShieldAlert,
  FlaskConical, Clock,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GlassCard, MetricCard, StatusBadge, DataTable } from '@app/components/ui';
import type { Column } from '@app/components/ui';
import { formatDate } from '@app/lib/utils';
import type { ControlledSubstanceEntry, DEASchedule } from '@shared/types/inventory';

// -- Mock Data ------------------------------------

interface ControlledItem {
  id: string;
  name: string;
  cas_number: string;
  dea_schedule: DEASchedule;
  current_balance: number;
  unit: string;
  last_activity: string;
  location: string;
}

const mockControlledItems: ControlledItem[] = [
  {
    id: 'ITM-CS-001',
    name: 'Methamphetamine HCl (Reference Standard)',
    cas_number: '537-46-2',
    dea_schedule: 'II',
    current_balance: 5.0,
    unit: 'mg',
    last_activity: '2026-02-28T10:30:00Z',
    location: 'Controlled Substance Safe A',
  },
  {
    id: 'ITM-CS-002',
    name: 'Psilocybin (Reference Standard)',
    cas_number: '520-52-5',
    dea_schedule: 'I',
    current_balance: 2.5,
    unit: 'mg',
    last_activity: '2026-01-15T14:00:00Z',
    location: 'Controlled Substance Safe A',
  },
  {
    id: 'ITM-CS-003',
    name: 'Ketamine HCl',
    cas_number: '1867-66-9',
    dea_schedule: 'III',
    current_balance: 250.0,
    unit: 'mg',
    last_activity: '2026-03-10T09:15:00Z',
    location: 'Controlled Substance Safe B',
  },
  {
    id: 'ITM-CS-004',
    name: 'Codeine Phosphate',
    cas_number: '52-28-8',
    dea_schedule: 'II',
    current_balance: 100.0,
    unit: 'mg',
    last_activity: '2026-03-01T11:00:00Z',
    location: 'Controlled Substance Safe B',
  },
];

const mockLog: ControlledSubstanceEntry[] = [
  {
    id: 'CSL-001',
    item_id: 'ITM-CS-003',
    action: 'dispensed',
    quantity: 25.0,
    balance_after: 250.0,
    unit: 'mg',
    purpose: 'In vitro anesthetic study (Protocol P-2026-03)',
    project: 'Neurochemistry Panel',
    protocol: 'P-2026-03',
    performed_by: 'Dr. Tanaka',
    witnessed_by: 'M. Rodriguez',
    dea_form_number: null,
    notes: 'Standard dispensing, witnessed.',
    timestamp: '2026-03-10T09:15:00Z',
  },
  {
    id: 'CSL-002',
    item_id: 'ITM-CS-004',
    action: 'inventoried',
    quantity: 100.0,
    balance_after: 100.0,
    unit: 'mg',
    purpose: 'Monthly biennial inventory check',
    project: null,
    protocol: null,
    performed_by: 'Dr. Tanaka',
    witnessed_by: 'K. Okonkwo',
    dea_form_number: null,
    notes: 'Balance confirmed accurate.',
    timestamp: '2026-03-01T11:00:00Z',
  },
  {
    id: 'CSL-003',
    item_id: 'ITM-CS-001',
    action: 'received',
    quantity: 5.0,
    balance_after: 5.0,
    unit: 'mg',
    purpose: 'Order received from Cerilliant',
    project: null,
    protocol: null,
    performed_by: 'Dr. Tanaka',
    witnessed_by: 'A. Chen',
    dea_form_number: 'DEA-222-2026-001',
    notes: 'Reference standard. COA attached.',
    timestamp: '2026-02-28T10:30:00Z',
  },
  {
    id: 'CSL-004',
    item_id: 'ITM-CS-002',
    action: 'inventoried',
    quantity: 2.5,
    balance_after: 2.5,
    unit: 'mg',
    purpose: 'Biannual DEA inventory',
    project: null,
    protocol: null,
    performed_by: 'M. Rodriguez',
    witnessed_by: 'Dr. Tanaka',
    dea_form_number: null,
    notes: 'All balances reconciled.',
    timestamp: '2026-01-15T14:00:00Z',
  },
];

// -- Helpers --------------------------------------

function scheduleBadge(schedule: DEASchedule) {
  if (!schedule) return null;
  const isHighRisk = schedule === 'I' || schedule === 'II';
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-bold font-mono ${isHighRisk ? 'badge-danger' : 'badge-warn'}`}>
      Sch {schedule}
    </span>
  );
}

const actionColors: Record<string, string> = {
  received: '#16A34A',
  dispensed: '#2D7A4F',
  transferred: '#2563EB',
  disposed: '#DC2626',
  inventoried: '#5A6E62',
  adjusted: '#CA8A04',
};

// -- Table Columns --------------------------------

const logColumns: Column<ControlledSubstanceEntry>[] = [
  {
    key: 'timestamp',
    header: 'Date',
    sortable: true,
    render: (row) => <span className="text-xs" style={{ color: '#5A6E62' }}>{formatDate(row.timestamp)}</span>,
  },
  {
    key: 'item_id',
    header: 'Substance',
    render: (row) => {
      const item = mockControlledItems.find((i) => i.id === row.item_id);
      return <span className="font-medium text-sm" style={{ color: '#1A2E23' }}>{item?.name ?? row.item_id}</span>;
    },
  },
  {
    key: 'action',
    header: 'Action',
    sortable: true,
    render: (row) => (
      <span className="text-sm capitalize font-medium" style={{ color: actionColors[row.action] ?? '#5A6E62' }}>
        {row.action}
      </span>
    ),
  },
  {
    key: 'quantity',
    header: 'Amount',
    sortable: true,
    render: (row) => <span className="text-sm" style={{ color: '#5A6E62' }}>{row.quantity} {row.unit}</span>,
  },
  {
    key: 'balance_after',
    header: 'Balance After',
    sortable: true,
    render: (row) => <span className="font-medium text-sm" style={{ color: '#1A2E23' }}>{row.balance_after} {row.unit}</span>,
  },
  {
    key: 'performed_by',
    header: 'Performed By',
    render: (row) => <span className="text-sm" style={{ color: '#5A6E62' }}>{row.performed_by}</span>,
  },
  {
    key: 'witnessed_by',
    header: 'Witnessed By',
    render: (row) => (
      <span className="text-sm" style={{ color: row.witnessed_by ? '#5A6E62' : '#DC2626' }}>
        {row.witnessed_by ?? 'MISSING'}
      </span>
    ),
  },
];

// -- Dispense Modal -------------------------------

interface DispenseModalProps {
  onClose: () => void;
  substances: ControlledItem[];
}

function DispenseModal({ onClose, substances }: DispenseModalProps) {
  const [selected, setSelected] = useState('');
  const [qty, setQty] = useState('');
  const [purpose, setPurpose] = useState('');
  const [witness, setWitness] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // POST /api/compliance/controlled
    onClose();
  };

  const inputClass = 'w-full px-3 py-2 rounded-lg text-sm bg-white/70 border border-[rgba(0,40,20,0.10)] focus:outline-none focus:border-[#2D7A4F] transition-colors';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.4)' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass w-full max-w-md"
      >
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold" style={{ color: '#1A2E23' }}>Record Dispensing</h2>
            <button onClick={onClose} className="btn-glass p-1.5 rounded-lg">
              <X size={16} />
            </button>
          </div>

          <div
            className="px-3 py-2 rounded-lg flex items-start gap-2"
            style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}
          >
            <Lock size={13} className="flex-shrink-0 mt-0.5" style={{ color: '#DC2626' }} />
            <p className="text-xs" style={{ color: '#DC2626' }}>
              This action requires dual-signature verification. Both operator and witness must be present.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs uppercase tracking-wider font-medium mb-1.5 block" style={{ color: '#5A6E62' }}>
                Substance
              </label>
              <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                required
                className={inputClass}
                style={{ color: '#1A2E23' }}
              >
                <option value="">Select substance...</option>
                {substances.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Balance: {s.current_balance} {s.unit})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs uppercase tracking-wider font-medium mb-1.5 block" style={{ color: '#5A6E62' }}>
                  Amount Dispensed
                </label>
                <input
                  type="number"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  placeholder="e.g., 10.0"
                  required
                  min="0.001"
                  step="any"
                  className={inputClass}
                  style={{ color: '#1A2E23' }}
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-wider font-medium mb-1.5 block" style={{ color: '#5A6E62' }}>
                  Performed By
                </label>
                <input
                  type="text"
                  placeholder="Your name"
                  required
                  className={inputClass}
                  style={{ color: '#1A2E23' }}
                />
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-wider font-medium mb-1.5 block" style={{ color: '#5A6E62' }}>
                Witness Name <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="text"
                value={witness}
                onChange={(e) => setWitness(e.target.value)}
                placeholder="Witness must be physically present"
                required
                className={inputClass}
                style={{ color: '#1A2E23' }}
              />
            </div>

            <div>
              <label className="text-xs uppercase tracking-wider font-medium mb-1.5 block" style={{ color: '#5A6E62' }}>
                Purpose / Protocol
              </label>
              <textarea
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g., In vitro assay per Protocol P-2026-03"
                rows={2}
                required
                className={`${inputClass} resize-none`}
                style={{ color: '#1A2E23' }}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-glass flex-1 py-2 text-sm">
                Cancel
              </button>
              <button type="submit" className="btn-brass flex-1 py-2 text-sm flex items-center justify-center gap-1.5">
                <Lock size={13} /> Record Dispensing
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

// -- Page -----------------------------------------

export function ControlledSubstances() {
  const navigate = useNavigate();
  const [showDispenseModal, setShowDispenseModal] = useState(false);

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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ color: '#1A2E23' }}>
          Controlled Substances
        </h1>
        <button
          onClick={() => setShowDispenseModal(true)}
          className="btn-brass flex items-center gap-1.5 px-4 py-2 text-sm"
        >
          <Plus size={15} /> Record Dispensing
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total CS Items"
          value={mockControlledItems.length}
          icon={FlaskConical}
          trend="flat"
        />
        <MetricCard
          title="Schedule I/II"
          value={mockControlledItems.filter((i) => i.dea_schedule === 'I' || i.dea_schedule === 'II').length}
          icon={ShieldAlert}
          trend="flat"
        />
        <MetricCard
          title="Log Entries (YTD)"
          value={mockLog.length}
          icon={Clock}
          change={12.5}
          trend="up"
        />
        <MetricCard
          title="Missing Witnesses"
          value={mockLog.filter((l) => !l.witnessed_by).length}
          icon={Lock}
          trend="flat"
        />
      </div>

      {/* Per-substance cards */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#5A6E62' }}>
          Registered Controlled Substances
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mockControlledItems.map((item) => {
            const recentEntry = mockLog
              .filter((l) => l.item_id === item.id)
              .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

            return (
              <GlassCard key={item.id} hoverable={false} padding="p-5">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold" style={{ color: '#1A2E23' }}>
                        {item.name}
                      </p>
                      {scheduleBadge(item.dea_schedule)}
                    </div>
                    <p className="text-xs font-mono mt-0.5" style={{ color: '#8A9B90' }}>
                      CAS {item.cas_number}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#8A9B90' }}>
                      Current Balance
                    </p>
                    <p className="text-lg font-bold" style={{ color: '#1A2E23' }}>
                      {item.current_balance} {item.unit}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#8A9B90' }}>
                      Location
                    </p>
                    <p className="text-xs" style={{ color: '#5A6E62' }}>{item.location}</p>
                  </div>
                </div>

                {recentEntry && (
                  <div
                    className="mt-3 pt-3 border-t text-xs flex items-center justify-between"
                    style={{ borderColor: 'rgba(0,40,20,0.06)', color: '#8A9B90' }}
                  >
                    <span>
                      Last: <span className="capitalize" style={{ color: actionColors[recentEntry.action] ?? '#5A6E62' }}>
                        {recentEntry.action}
                      </span> by {recentEntry.performed_by}
                    </span>
                    <span>{formatDate(recentEntry.timestamp)}</span>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      </div>

      {/* Running Balance Log */}
      <GlassCard hoverable={false} padding="p-0">
        <div className="px-6 pt-6 pb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
            Running Balance Log
          </h2>
        </div>
        <DataTable
          data={mockLog}
          columns={logColumns}
          searchable
        />
      </GlassCard>

      {/* Dispense Modal */}
      <AnimatePresence>
        {showDispenseModal && (
          <DispenseModal
            onClose={() => setShowDispenseModal(false)}
            substances={mockControlledItems}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
