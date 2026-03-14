// ===================================================
// BioPunk IMS -- Settings (/settings)
// ===================================================

import { useState } from 'react';
import {
  Settings2, Users, UsersRound, Tag, Receipt,
  Bell, Plus, Edit2, Trash2,
} from 'lucide-react';
import { GlassCard, StatusBadge } from '@app/components/ui';
import { cn } from '@app/lib/utils';
import type { UserRole } from '@shared/types/inventory';

// -- Mock Data ------------------------------------

interface MockUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  team: string | null;
  is_active: boolean;
  joined: string;
}

const mockUsers: MockUser[] = [
  { id: 'u1', name: 'Dr. Tanaka', email: 'tanaka@biopunk.lab', role: 'admin', team: null, is_active: true, joined: '2025-01-01' },
  { id: 'u2', name: 'M. Rodriguez', email: 'rodriguez@biopunk.lab', role: 'lab_manager', team: 'Chem Team', is_active: true, joined: '2025-02-15' },
  { id: 'u3', name: 'A. Chen', email: 'chen@biopunk.lab', role: 'researcher', team: 'Mol Bio Team', is_active: true, joined: '2025-03-01' },
  { id: 'u4', name: 'K. Okonkwo', email: 'okonkwo@biopunk.lab', role: 'researcher', team: 'Mol Bio Team', is_active: true, joined: '2025-04-10' },
  { id: 'u5', name: 'S. Patel', email: 'patel@biopunk.lab', role: 'team_lead', team: 'Chem Team', is_active: false, joined: '2025-06-01' },
];

const mockTeams = [
  { id: 't1', name: 'Mol Bio Team', description: 'Molecular biology and genomics research', member_count: 3, lead: 'Dr. Tanaka' },
  { id: 't2', name: 'Chem Team', description: 'Synthetic chemistry and analytical methods', member_count: 2, lead: 'M. Rodriguez' },
  { id: 't3', name: 'Cell Bio Team', description: 'Cell culture and live imaging', member_count: 1, lead: 'A. Chen' },
];

const mockCategories = [
  { id: 'c1', name: 'Chemicals', count: 8, children: ['Solvents', 'Acids & Bases', 'Standards'] },
  { id: 'c2', name: 'Reagents', count: 5, children: ['Enzymes', 'Kits', 'Antibodies'] },
  { id: 'c3', name: 'Consumables', count: 3, children: ['PPE', 'Plasticware', 'Glassware'] },
  { id: 'c4', name: 'Samples', count: 2, children: ['Cell Lines', 'Bacterial Strains'] },
  { id: 'c5', name: 'Equipment', count: 2, children: [] },
];

const mockSpendCodes = [
  { code: 'NIH-R01-2025', label: 'NIH R01 - Genomics Core', budget: 50000, spent: 32400, type: 'grant' },
  { code: 'NSF-MCB-2024', label: 'NSF MCB - Cell Biology', budget: 35000, spent: 18900, type: 'grant' },
  { code: 'LAB-OPS-2026', label: 'Lab Operations Fund', budget: 25000, spent: 22100, type: 'fund' },
  { code: 'DARPA-BP-2025', label: 'DARPA BioPunk Program', budget: 75000, spent: 16600, type: 'project' },
];

// -- Tab types ------------------------------------

type Tab = 'general' | 'users' | 'teams' | 'categories' | 'spend_codes' | 'notifications';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'general', label: 'General', icon: Settings2 },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'teams', label: 'Teams', icon: UsersRound },
  { id: 'categories', label: 'Categories', icon: Tag },
  { id: 'spend_codes', label: 'Spend Codes', icon: Receipt },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

const roleColors: Record<UserRole, 'ok' | 'warn' | 'info' | 'danger'> = {
  admin: 'danger',
  lab_manager: 'warn',
  team_lead: 'info',
  researcher: 'ok',
  viewer: 'info',
};

const roleLabels: Record<UserRole, string> = {
  admin: 'Admin',
  lab_manager: 'Lab Manager',
  team_lead: 'Team Lead',
  researcher: 'Researcher',
  viewer: 'Viewer',
};

// -- Sub-tabs content -----------------------------

function GeneralTab() {
  return (
    <div className="space-y-5">
      <GlassCard hoverable={false}>
        <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#5A6E62' }}>
          Lab Identity
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Lab Name', value: 'BioPunk Lab' },
            { label: 'Lab Code', value: 'BPL-SF-01' },
            { label: 'Address', value: '1234 Maker Ave, San Francisco, CA 94107' },
            { label: 'EPA ID', value: 'CAD000123456' },
            { label: 'DEA Registration', value: 'RS1234567' },
            { label: 'Time Zone', value: 'America/Los_Angeles' },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#8A9B90' }}>{label}</p>
              <p className="text-sm font-medium" style={{ color: '#1A2E23' }}>{value}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-end">
          <button className="btn-brass px-4 py-2 text-sm flex items-center gap-1.5">
            <Edit2 size={13} /> Edit
          </button>
        </div>
      </GlassCard>

      <GlassCard hoverable={false}>
        <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#5A6E62' }}>
          System Settings
        </h3>
        <div className="space-y-3">
          {[
            { label: 'Require SDS for all chemical items', enabled: true },
            { label: 'Auto-alert when below par level', enabled: true },
            { label: 'Expiry warning (30 days before)', enabled: true },
            { label: 'Dual-signature for controlled substances', enabled: true },
            { label: 'RCRA waste accumulation timer alerts', enabled: true },
            { label: 'Allow external access (API)', enabled: false },
          ].map(({ label, enabled }) => (
            <div
              key={label}
              className="flex items-center justify-between py-2 border-b"
              style={{ borderColor: 'rgba(0,40,20,0.06)' }}
            >
              <span className="text-sm" style={{ color: '#5A6E62' }}>{label}</span>
              <div
                className={cn(
                  'w-10 h-5 rounded-full relative cursor-pointer transition-colors',
                  enabled ? 'bg-[#16A34A]' : 'bg-[rgba(0,40,20,0.10)]'
                )}
              >
                <div
                  className={cn(
                    'absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow',
                    enabled ? 'translate-x-5' : 'translate-x-0.5'
                  )}
                />
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

function UsersTab() {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="btn-brass flex items-center gap-1.5 px-3 py-2 text-sm">
          <Plus size={14} /> Add User
        </button>
      </div>
      <div className="glass overflow-hidden">
        <table className="glass-table w-full text-left">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Team</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {mockUsers.map((user) => (
              <tr key={user.id}>
                <td>
                  <span className="text-sm font-medium" style={{ color: '#1A2E23' }}>{user.name}</span>
                </td>
                <td>
                  <span className="text-sm" style={{ color: '#5A6E62' }}>{user.email}</span>
                </td>
                <td>
                  <StatusBadge status={roleColors[user.role]} label={roleLabels[user.role]} size="sm" />
                </td>
                <td>
                  <span className="text-sm" style={{ color: '#5A6E62' }}>{user.team ?? '--'}</span>
                </td>
                <td>
                  <StatusBadge status={user.is_active ? 'ok' : 'info'} label={user.is_active ? 'Active' : 'Inactive'} size="sm" />
                </td>
                <td>
                  <div className="flex gap-1">
                    <button className="btn-glass px-2 py-1 text-xs flex items-center gap-1">
                      <Edit2 size={11} />
                    </button>
                    <button className="btn-glass px-2 py-1 text-xs flex items-center gap-1" style={{ color: '#DC2626' }}>
                      <Trash2 size={11} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TeamsTab() {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="btn-brass flex items-center gap-1.5 px-3 py-2 text-sm">
          <Plus size={14} /> New Team
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {mockTeams.map((team) => (
          <GlassCard key={team.id} padding="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold" style={{ color: '#1A2E23' }}>{team.name}</p>
                <p className="text-xs mt-0.5" style={{ color: '#5A6E62' }}>{team.description}</p>
                <div className="flex gap-4 mt-3 text-xs" style={{ color: '#8A9B90' }}>
                  <span>{team.member_count} members</span>
                  <span>Lead: {team.lead}</span>
                </div>
              </div>
              <div className="flex gap-1">
                <button className="btn-glass px-2 py-1 text-xs"><Edit2 size={11} /></button>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function CategoriesTab() {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="btn-brass flex items-center gap-1.5 px-3 py-2 text-sm">
          <Plus size={14} /> Add Category
        </button>
      </div>
      <div className="space-y-2">
        {mockCategories.map((cat) => (
          <GlassCard key={cat.id} hoverable={false} padding="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold" style={{ color: '#1A2E23' }}>{cat.name}</p>
                  <span className="text-xs badge-info px-1.5 py-0.5 rounded">{cat.count} items</span>
                </div>
                {cat.children.length > 0 && (
                  <div className="flex gap-1.5 mt-1.5 flex-wrap">
                    {cat.children.map((sub) => (
                      <span
                        key={sub}
                        className="text-xs px-2 py-0.5 rounded"
                        style={{ background: 'rgba(0,40,20,0.04)', color: '#8A9B90' }}
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-1">
                <button className="btn-glass px-2 py-1 text-xs"><Edit2 size={11} /></button>
                <button className="btn-glass px-2 py-1 text-xs" style={{ color: '#DC2626' }}><Trash2 size={11} /></button>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

function SpendCodesTab() {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="btn-brass flex items-center gap-1.5 px-3 py-2 text-sm">
          <Plus size={14} /> Add Spend Code
        </button>
      </div>
      <div className="space-y-3">
        {mockSpendCodes.map((sc) => {
          const pct = Math.round((sc.spent / sc.budget) * 100);
          const barColor = pct >= 90 ? '#DC2626' : pct >= 70 ? '#CA8A04' : '#2D7A4F';
          return (
            <GlassCard key={sc.code} hoverable={false} padding="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold" style={{ color: '#1A2E23' }}>{sc.label}</p>
                    <span className="badge-info px-1.5 py-0.5 rounded text-xs capitalize">{sc.type}</span>
                  </div>
                  <p className="text-xs font-mono mt-0.5" style={{ color: '#8A9B90' }}>{sc.code}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium" style={{ color: '#1A2E23' }}>
                    ${sc.spent.toLocaleString()} <span style={{ color: '#8A9B90' }}>/ ${sc.budget.toLocaleString()}</span>
                  </p>
                  <p className="text-xs" style={{ color: barColor }}>{pct}% used</p>
                </div>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(0,40,20,0.06)' }}>
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: barColor }} />
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}

function NotificationsTab() {
  const notifSettings = [
    { group: 'Inventory', items: [
      { label: 'Low stock alert (below par level)', email: true, in_app: true },
      { label: 'Expiring items (30 days)', email: true, in_app: true },
      { label: 'Expired items', email: true, in_app: true },
      { label: 'Item received / checked in', email: false, in_app: true },
    ]},
    { group: 'Procurement', items: [
      { label: 'New purchase request submitted', email: true, in_app: true },
      { label: 'Request approved / rejected', email: true, in_app: true },
      { label: 'Order shipped', email: true, in_app: false },
      { label: 'Order received', email: false, in_app: true },
    ]},
    { group: 'Compliance', items: [
      { label: 'Waste accumulation timer (> 60 days)', email: true, in_app: true },
      { label: 'Waste accumulation timer (> 80 days)', email: true, in_app: true },
      { label: 'DEA biennial inventory due', email: true, in_app: true },
      { label: 'SDS version outdated (> 2 years)', email: false, in_app: true },
    ]},
  ];

  return (
    <div className="space-y-4">
      {notifSettings.map(({ group, items }) => (
        <GlassCard key={group} hoverable={false}>
          <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#5A6E62' }}>
            {group}
          </h3>
          <div className="space-y-0">
            <div className="flex items-center justify-end gap-6 pb-2 text-xs uppercase tracking-wider" style={{ color: '#8A9B90' }}>
              <span>Email</span>
              <span>In-App</span>
            </div>
            {items.map(({ label, email, in_app }) => (
              <div
                key={label}
                className="flex items-center justify-between py-2.5 border-b"
                style={{ borderColor: 'rgba(0,40,20,0.06)' }}
              >
                <span className="text-sm" style={{ color: '#5A6E62' }}>{label}</span>
                <div className="flex items-center gap-6">
                  <div className={cn('w-8 h-4 rounded-full relative cursor-pointer transition-colors', email ? 'bg-[#16A34A]' : 'bg-[rgba(0,40,20,0.10)]')}>
                    <div className={cn('absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform', email ? 'translate-x-4' : 'translate-x-0.5')} />
                  </div>
                  <div className={cn('w-8 h-4 rounded-full relative cursor-pointer transition-colors', in_app ? 'bg-[#16A34A]' : 'bg-[rgba(0,40,20,0.10)]')}>
                    <div className={cn('absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform', in_app ? 'translate-x-4' : 'translate-x-0.5')} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      ))}
    </div>
  );
}

// -- Page -----------------------------------------

export function Settings() {
  const [activeTab, setActiveTab] = useState<Tab>('general');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold" style={{ color: '#1A2E23' }}>Settings</h1>

      {/* Tab bar */}
      <div className="flex gap-1 overflow-x-auto pb-1 border-b" style={{ borderColor: 'rgba(0,40,20,0.08)' }}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap"
            style={{
              color: activeTab === id ? '#2D7A4F' : '#5A6E62',
              borderBottom: activeTab === id ? '2px solid #2D7A4F' : '2px solid transparent',
              marginBottom: '-1px',
            }}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'general' && <GeneralTab />}
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'teams' && <TeamsTab />}
        {activeTab === 'categories' && <CategoriesTab />}
        {activeTab === 'spend_codes' && <SpendCodesTab />}
        {activeTab === 'notifications' && <NotificationsTab />}
      </div>
    </div>
  );
}
