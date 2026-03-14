import { useState } from 'react';
import { Search, Plus, Filter } from 'lucide-react';
import type { Item, ItemStatus } from '@shared/types/inventory';

// ── Mock Data ─────────────────────────────────

type MockItem = Pick<
  Item,
  'id' | 'name' | 'cas_number' | 'quantity' | 'unit' | 'min_quantity' | 'status' | 'owner_type' | 'expiration_date' | 'category_id'
> & { location: string; owner_name: string };

const mockItems: MockItem[] = [
  { id: 'ITM-001', name: 'Ethanol (200 proof)', cas_number: '64-17-5', location: 'Flammable Cabinet A', quantity: 2500, unit: 'mL', min_quantity: 1000, status: 'active', owner_type: 'common', owner_name: 'Common Stock', expiration_date: '2027-06-15', category_id: 'chemicals' },
  { id: 'ITM-002', name: 'Acetone (ACS Grade)', cas_number: '67-64-1', location: 'Flammable Cabinet A', quantity: 800, unit: 'mL', min_quantity: 1000, status: 'active', owner_type: 'common', owner_name: 'Common Stock', expiration_date: '2027-03-01', category_id: 'chemicals' },
  { id: 'ITM-003', name: 'Sodium Hydroxide (5M)', cas_number: '1310-73-2', location: 'Corrosives Shelf B2', quantity: 450, unit: 'mL', min_quantity: 500, status: 'active', owner_type: 'common', owner_name: 'Common Stock', expiration_date: '2026-12-30', category_id: 'chemicals' },
  { id: 'ITM-004', name: 'Hydrochloric Acid (37%)', cas_number: '7647-01-0', location: 'Acid Cabinet C', quantity: 120, unit: 'mL', min_quantity: 500, status: 'active', owner_type: 'common', owner_name: 'Common Stock', expiration_date: '2026-09-15', category_id: 'chemicals' },
  { id: 'ITM-005', name: 'DMSO (ACS Grade)', cas_number: '67-68-5', location: 'General Shelf D1', quantity: 950, unit: 'mL', min_quantity: 500, status: 'active', owner_type: 'team', owner_name: 'Chem Team', expiration_date: '2027-11-20', category_id: 'chemicals' },
  { id: 'ITM-006', name: 'T4 DNA Ligase (400U/uL)', cas_number: null, location: 'Freezer -20C #2', quantity: 12, unit: 'uL', min_quantity: 50, status: 'active', owner_type: 'team', owner_name: 'Mol Bio Team', expiration_date: '2026-04-10', category_id: 'reagents' },
  { id: 'ITM-007', name: 'Taq Polymerase (5U/uL)', cas_number: null, location: 'Freezer -20C #2', quantity: 250, unit: 'uL', min_quantity: 100, status: 'active', owner_type: 'team', owner_name: 'Mol Bio Team', expiration_date: '2026-08-22', category_id: 'reagents' },
  { id: 'ITM-008', name: 'SYBR Green Master Mix', cas_number: null, location: 'Freezer -20C #1', quantity: 5, unit: 'mL', min_quantity: 2, status: 'active', owner_type: 'individual', owner_name: 'Dr. Tanaka', expiration_date: '2026-03-20', category_id: 'reagents' },
  { id: 'ITM-009', name: 'dNTP Mix (10mM each)', cas_number: null, location: 'Freezer -20C #1', quantity: 800, unit: 'uL', min_quantity: 200, status: 'active', owner_type: 'team', owner_name: 'Mol Bio Team', expiration_date: '2026-10-05', category_id: 'reagents' },
  { id: 'ITM-010', name: 'Nitrile Gloves (L)', cas_number: null, location: 'Supply Room S1', quantity: 450, unit: 'pairs', min_quantity: 200, status: 'active', owner_type: 'common', owner_name: 'Common Stock', expiration_date: '2028-01-01', category_id: 'consumables' },
  { id: 'ITM-011', name: 'Pipette Tips 200uL', cas_number: null, location: 'Supply Room S1', quantity: 3200, unit: 'tips', min_quantity: 1000, status: 'active', owner_type: 'common', owner_name: 'Common Stock', expiration_date: null, category_id: 'consumables' },
  { id: 'ITM-012', name: 'PCR Tubes 0.2mL', cas_number: null, location: 'Supply Room S1', quantity: 800, unit: 'tubes', min_quantity: 500, status: 'active', owner_type: 'common', owner_name: 'Common Stock', expiration_date: null, category_id: 'consumables' },
  { id: 'ITM-013', name: 'E. coli DH5a Competent Cells', cas_number: null, location: 'ULT Freezer -80C #1', quantity: 15, unit: 'vials', min_quantity: 5, status: 'active', owner_type: 'team', owner_name: 'Mol Bio Team', expiration_date: '2026-06-01', category_id: 'samples' },
  { id: 'ITM-014', name: 'HEK293T Cell Line', cas_number: null, location: 'LN2 Tank #1', quantity: 8, unit: 'vials', min_quantity: 3, status: 'active', owner_type: 'individual', owner_name: 'A. Chen', expiration_date: null, category_id: 'samples' },
  { id: 'ITM-015', name: 'Methanol (HPLC Grade)', cas_number: '67-56-1', location: 'Flammable Cabinet A', quantity: 0, unit: 'mL', min_quantity: 500, status: 'depleted', owner_type: 'common', owner_name: 'Common Stock', expiration_date: '2027-02-28', category_id: 'chemicals' },
];

// ── Helpers ───────────────────────────────────

function getStatusBadge(status: ItemStatus) {
  const map: Record<ItemStatus, { label: string; className: string }> = {
    active: { label: 'Active', className: 'badge-ok' },
    depleted: { label: 'Depleted', className: 'badge-danger' },
    expired: { label: 'Expired', className: 'badge-danger' },
    quarantined: { label: 'Quarantined', className: 'badge-warn' },
    disposed: { label: 'Disposed', className: 'badge-info' },
  };
  const badge = map[status];
  return (
    <span className={`${badge.className} px-2 py-0.5 rounded-full text-xs font-medium`}>
      {badge.label}
    </span>
  );
}

function getQuantityColor(quantity: number, min: number | null): string {
  if (min === null) return '#1A2E23';
  if (quantity <= 0) return '#DC2626';
  const ratio = quantity / min;
  if (ratio < 0.5) return '#DC2626';
  if (ratio < 1.0) return '#CA8A04';
  return '#16A34A';
}

function formatDate(date: string | null): string {
  if (!date) return '--';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ── Page ──────────────────────────────────────

const filterOptions = ['Status', 'Category', 'Owner', 'Location'];

export function InventoryList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const filtered = mockItems.filter((item) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      (item.cas_number?.toLowerCase().includes(q) ?? false) ||
      item.location.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl flex-1 min-w-[200px] max-w-md"
          style={{
            background: 'rgba(255,255,255,0.7)',
            border: '1px solid rgba(0,40,20,0.10)',
          }}
        >
          <Search size={16} style={{ color: '#8A9B90' }} />
          <input
            type="text"
            placeholder="Search by name, CAS #, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: '#1A2E23' }}
          />
        </div>

        {/* Filters */}
        {filterOptions.map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(activeFilter === f ? null : f)}
            className="btn-glass flex items-center gap-1.5 px-3 py-2 text-sm"
            style={{
              borderColor: activeFilter === f ? '#2D7A4F' : undefined,
              color: activeFilter === f ? '#2D7A4F' : '#5A6E62',
            }}
          >
            <Filter size={14} />
            {f}
          </button>
        ))}

        {/* Add Item */}
        <button className="btn-brass flex items-center gap-1.5 px-4 py-2 text-sm ml-auto">
          <Plus size={16} />
          Add Item
        </button>
      </div>

      {/* Table */}
      <div className="glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="glass-table w-full text-left">
            <thead>
              <tr>
                <th>Name</th>
                <th>CAS #</th>
                <th>Location</th>
                <th>Quantity</th>
                <th>Status</th>
                <th>Owner</th>
                <th>Expiry</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="cursor-pointer">
                  <td>
                    <div>
                      <span className="text-sm font-medium" style={{ color: '#1A2E23' }}>
                        {item.name}
                      </span>
                      <br />
                      <span className="text-xs" style={{ color: '#8A9B90' }}>
                        {item.id}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span
                      className="text-sm font-mono"
                      style={{ color: item.cas_number ? '#1A2E23' : '#8A9B90' }}
                    >
                      {item.cas_number ?? '--'}
                    </span>
                  </td>
                  <td>
                    <span className="text-sm" style={{ color: '#5A6E62' }}>
                      {item.location}
                    </span>
                  </td>
                  <td>
                    <span
                      className="text-sm font-medium"
                      style={{ color: getQuantityColor(item.quantity, item.min_quantity) }}
                    >
                      {item.quantity.toLocaleString()} {item.unit}
                    </span>
                  </td>
                  <td>{getStatusBadge(item.status)}</td>
                  <td>
                    <span className="text-sm" style={{ color: '#5A6E62' }}>
                      {item.owner_name}
                    </span>
                  </td>
                  <td>
                    <span
                      className="text-sm"
                      style={{
                        color: item.expiration_date && new Date(item.expiration_date) < new Date(Date.now() + 30 * 86400000)
                          ? '#CA8A04'
                          : '#5A6E62',
                      }}
                    >
                      {formatDate(item.expiration_date)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Footer */}
        <div
          className="flex items-center justify-between px-4 py-3 border-t"
          style={{ borderColor: 'rgba(0,40,20,0.06)' }}
        >
          <span className="text-xs" style={{ color: '#8A9B90' }}>
            Showing {filtered.length} of {mockItems.length} items
          </span>
        </div>
      </div>
    </div>
  );
}
