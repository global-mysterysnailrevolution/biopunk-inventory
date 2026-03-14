// ===================================================
// BioPunk IMS -- Order Dashboard (/procurement)
// ===================================================

import { useState } from 'react';
import {
  ShoppingCart,
  Clock,
  Truck,
  CheckCircle2,
  Plus,
  Package,
} from 'lucide-react';
import { GlassCard, MetricCard, StatusBadge, BrassButton } from '@app/components/ui';
import { cn } from '@app/lib/utils';
import { formatCurrency, formatDate } from '@app/lib/utils';
import type { OrderStatus } from '@shared/types/inventory';

// -- Mock Data ------------------------------------

interface MockOrder {
  id: string;
  item_name: string;
  vendor: string;
  quantity: number;
  unit: string;
  unit_price: number;
  total_price: number;
  requested_by: string;
  approved_by: string | null;
  status: OrderStatus;
  grant_code: string;
  tracking_number: string | null;
  estimated_delivery: string | null;
  created_at: string;
}

const mockOrders: MockOrder[] = [
  {
    id: 'PO-2026-0352',
    item_name: 'dNTP Mix (10mM each)',
    vendor: 'Thermo Fisher',
    quantity: 5,
    unit: 'packs',
    unit_price: 89.0,
    total_price: 445.0,
    requested_by: 'Dr. Tanaka',
    approved_by: null,
    status: 'requested',
    grant_code: 'NIH-R01-2025',
    tracking_number: null,
    estimated_delivery: null,
    created_at: '2026-03-12T10:30:00Z',
  },
  {
    id: 'PO-2026-0351',
    item_name: 'Phusion HF DNA Polymerase',
    vendor: 'New England Biolabs',
    quantity: 2,
    unit: 'vials',
    unit_price: 312.0,
    total_price: 624.0,
    requested_by: 'A. Chen',
    approved_by: null,
    status: 'requested',
    grant_code: 'NSF-MCB-2024',
    tracking_number: null,
    estimated_delivery: null,
    created_at: '2026-03-11T14:15:00Z',
  },
  {
    id: 'PO-2026-0349',
    item_name: 'Nitrile Gloves (L) 100ct',
    vendor: 'VWR International',
    quantity: 10,
    unit: 'boxes',
    unit_price: 24.50,
    total_price: 245.0,
    requested_by: 'M. Rodriguez',
    approved_by: 'Dr. Tanaka',
    status: 'approved',
    grant_code: 'LAB-OPS-2026',
    tracking_number: null,
    estimated_delivery: null,
    created_at: '2026-03-10T09:00:00Z',
  },
  {
    id: 'PO-2026-0347',
    item_name: 'SYBR Green PCR Master Mix',
    vendor: 'Thermo Fisher',
    quantity: 3,
    unit: 'kits',
    unit_price: 485.0,
    total_price: 1455.0,
    requested_by: 'K. Okonkwo',
    approved_by: 'Dr. Tanaka',
    status: 'ordered',
    grant_code: 'NIH-R01-2025',
    tracking_number: null,
    estimated_delivery: '2026-03-18',
    created_at: '2026-03-08T11:20:00Z',
  },
  {
    id: 'PO-2026-0345',
    item_name: 'Pipette Tips 200uL (960ct)',
    vendor: 'Rainin',
    quantity: 5,
    unit: 'racks',
    unit_price: 62.0,
    total_price: 310.0,
    requested_by: 'A. Chen',
    approved_by: 'Dr. Tanaka',
    status: 'ordered',
    grant_code: 'LAB-OPS-2026',
    tracking_number: null,
    estimated_delivery: '2026-03-16',
    created_at: '2026-03-06T15:45:00Z',
  },
  {
    id: 'PO-2026-0341',
    item_name: 'Sodium Hydroxide (5M, 1L)',
    vendor: 'Sigma-Aldrich',
    quantity: 4,
    unit: 'bottles',
    unit_price: 38.50,
    total_price: 154.0,
    requested_by: 'M. Rodriguez',
    approved_by: 'Dr. Tanaka',
    status: 'shipped',
    grant_code: 'NIH-R01-2025',
    tracking_number: '1Z999AA10123456784',
    estimated_delivery: '2026-03-15',
    created_at: '2026-03-04T08:30:00Z',
  },
  {
    id: 'PO-2026-0339',
    item_name: 'Ethanol 200 Proof (4L)',
    vendor: 'Decon Labs',
    quantity: 2,
    unit: 'jugs',
    unit_price: 145.0,
    total_price: 290.0,
    requested_by: 'Dr. Tanaka',
    approved_by: 'Dr. Tanaka',
    status: 'shipped',
    grant_code: 'LAB-OPS-2026',
    tracking_number: '9400111899223100012',
    estimated_delivery: '2026-03-14',
    created_at: '2026-03-02T10:00:00Z',
  },
  {
    id: 'PO-2026-0335',
    item_name: 'T4 DNA Ligase (2000U)',
    vendor: 'New England Biolabs',
    quantity: 1,
    unit: 'vial',
    unit_price: 73.0,
    total_price: 73.0,
    requested_by: 'K. Okonkwo',
    approved_by: 'Dr. Tanaka',
    status: 'received',
    grant_code: 'NSF-MCB-2024',
    tracking_number: '1Z999AA10123456781',
    estimated_delivery: '2026-03-05',
    created_at: '2026-02-27T09:15:00Z',
  },
  {
    id: 'PO-2026-0330',
    item_name: 'Agar Powder (500g)',
    vendor: 'BD Difco',
    quantity: 3,
    unit: 'bottles',
    unit_price: 165.0,
    total_price: 495.0,
    requested_by: 'A. Chen',
    approved_by: 'Dr. Tanaka',
    status: 'received',
    grant_code: 'NIH-R01-2025',
    tracking_number: '9400111899223100009',
    estimated_delivery: '2026-03-01',
    created_at: '2026-02-24T13:30:00Z',
  },
  {
    id: 'PO-2026-0325',
    item_name: 'PCR Tubes 0.2mL (1000ct)',
    vendor: 'Axygen',
    quantity: 4,
    unit: 'packs',
    unit_price: 42.0,
    total_price: 168.0,
    requested_by: 'M. Rodriguez',
    approved_by: 'Dr. Tanaka',
    status: 'received',
    grant_code: 'LAB-OPS-2026',
    tracking_number: '1Z999AA10123456778',
    estimated_delivery: '2026-02-28',
    created_at: '2026-02-20T11:00:00Z',
  },
];

// -- Helpers --------------------------------------

type PipelineStatus = 'requested' | 'approved' | 'ordered' | 'shipped' | 'received';

const pipelineStatuses: PipelineStatus[] = ['requested', 'approved', 'ordered', 'shipped', 'received'];

const statusConfig: Record<PipelineStatus, { label: string; badge: 'info' | 'warn' | 'ok' | 'danger' }> = {
  requested: { label: 'Requested', badge: 'info' },
  approved: { label: 'Approved', badge: 'warn' },
  ordered: { label: 'Ordered', badge: 'info' },
  shipped: { label: 'In Transit', badge: 'warn' },
  received: { label: 'Received', badge: 'ok' },
};

// -- Page -----------------------------------------

export function OrderDashboard() {
  const [activeTab, setActiveTab] = useState<PipelineStatus | 'all'>('all');

  const counts = pipelineStatuses.reduce<Record<string, number>>((acc, s) => {
    acc[s] = mockOrders.filter((o) => o.status === s).length;
    return acc;
  }, {});

  const receivedThisMonth = mockOrders.filter(
    (o) => o.status === 'received' && new Date(o.created_at) >= new Date('2026-03-01')
  ).length;

  const filteredOrders =
    activeTab === 'all'
      ? mockOrders
      : mockOrders.filter((o) => o.status === activeTab);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ color: '#1A2E23' }}>Procurement</h1>
        <BrassButton variant="brass" size="md" icon={Plus}>
          New Request
        </BrassButton>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Orders"
          value={mockOrders.length}
          icon={ShoppingCart}
          change={8.2}
          trend="up"
        />
        <MetricCard
          title="Pending Approval"
          value={counts['requested'] ?? 0}
          icon={Clock}
          change={-15.0}
          trend="down"
        />
        <MetricCard
          title="In Transit"
          value={counts['shipped'] ?? 0}
          icon={Truck}
          change={0}
          trend="flat"
        />
        <MetricCard
          title="Received This Month"
          value={receivedThisMonth}
          icon={CheckCircle2}
          change={25.0}
          trend="up"
        />
      </div>

      {/* Status Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('all')}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
            activeTab === 'all'
              ? 'text-white'
              : 'btn-glass'
          )}
          style={
            activeTab === 'all'
              ? { background: '#2D7A4F', color: '#FFFFFF' }
              : { color: '#5A6E62' }
          }
        >
          All ({mockOrders.length})
        </button>
        {pipelineStatuses.map((s) => (
          <button
            key={s}
            onClick={() => setActiveTab(s)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
              activeTab === s
                ? 'text-white'
                : 'btn-glass'
            )}
            style={
              activeTab === s
                ? { background: '#2D7A4F', color: '#FFFFFF' }
                : { color: '#5A6E62' }
            }
          >
            {statusConfig[s].label} ({counts[s] ?? 0})
          </button>
        ))}
      </div>

      {/* Order Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredOrders.map((order) => (
          <GlassCard key={order.id} className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: '#1A2E23' }}>{order.item_name}</p>
                <p className="text-xs font-mono" style={{ color: '#8A9B90' }}>{order.id}</p>
              </div>
              <StatusBadge
                status={statusConfig[order.status as PipelineStatus]?.badge ?? 'info'}
                label={statusConfig[order.status as PipelineStatus]?.label ?? order.status}
                size="sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span style={{ color: '#8A9B90' }}>Vendor</span>
                <p style={{ color: '#5A6E62' }}>{order.vendor}</p>
              </div>
              <div>
                <span style={{ color: '#8A9B90' }}>Quantity</span>
                <p style={{ color: '#5A6E62' }}>{order.quantity} {order.unit}</p>
              </div>
              <div>
                <span style={{ color: '#8A9B90' }}>Price</span>
                <p className="font-medium" style={{ color: '#1A2E23' }}>{formatCurrency(order.total_price)}</p>
              </div>
              <div>
                <span style={{ color: '#8A9B90' }}>Requester</span>
                <p style={{ color: '#5A6E62' }}>{order.requested_by}</p>
              </div>
            </div>

            <div
              className="flex items-center justify-between pt-2 border-t text-xs"
              style={{ borderColor: 'rgba(0,40,20,0.06)', color: '#8A9B90' }}
            >
              <span>{formatDate(order.created_at)}</span>
              <span className="font-mono">{order.grant_code}</span>
            </div>

            {order.tracking_number && (
              <div
                className="flex items-center gap-2 text-xs rounded-lg px-3 py-2"
                style={{ background: 'rgba(0,40,20,0.03)' }}
              >
                <Package size={12} style={{ color: '#2563EB' }} />
                <span className="font-mono truncate" style={{ color: '#5A6E62' }}>{order.tracking_number}</span>
              </div>
            )}
          </GlassCard>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <div className="text-center py-12" style={{ color: '#5A6E62' }}>
          <ShoppingCart size={48} className="mx-auto mb-3" style={{ color: '#8A9B90' }} />
          <p className="text-sm">No orders in this status</p>
        </div>
      )}
    </div>
  );
}
