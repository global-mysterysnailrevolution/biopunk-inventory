// ===================================================
// BioPunk IMS -- Spend Analytics (/analytics)
// ===================================================

import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  DollarSign,
  TrendingUp,
  ShoppingCart,
  Building2,
} from 'lucide-react';
import { GlassCard, MetricCard, DataTable } from '@app/components/ui';
import type { Column } from '@app/components/ui';
import { formatCurrency } from '@app/lib/utils';

// -- Chart Colors ---------------------------------

const LEAF_COLORS = ['#2D7A4F', '#1B5E3A', '#4A9B6A', '#7BA68C', '#D4A03C', '#5BA4CF'];

const tooltipStyle = {
  background: '#FFFFFF',
  border: '1px solid rgba(0,40,20,0.10)',
  borderRadius: '10px',
  color: '#1A2E23',
  fontSize: '12px',
  boxShadow: '0 4px 16px rgba(0,40,20,0.08)',
};

// -- Mock Data ------------------------------------

const monthlySpend = [
  { month: 'Oct', amount: 15800 },
  { month: 'Nov', amount: 13200 },
  { month: 'Dec', amount: 18600 },
  { month: 'Jan', amount: 16900 },
  { month: 'Feb', amount: 14200 },
  { month: 'Mar', amount: 11300 },
];

const vendorSpend = [
  { name: 'Thermo Fisher', value: 28400 },
  { name: 'Sigma-Aldrich', value: 19800 },
  { name: 'VWR International', value: 14500 },
  { name: 'New England Biolabs', value: 12200 },
  { name: 'Bio-Rad', value: 8600 },
  { name: 'Others', value: 6500 },
];

const categorySpend = [
  { category: 'Chemicals', amount: 24800 },
  { category: 'Reagents', amount: 31200 },
  { category: 'Consumables', amount: 18400 },
  { category: 'Equipment', amount: 12600 },
  { category: 'Biologicals', amount: 3000 },
];

interface TopPurchase {
  item: string;
  vendor: string;
  total_spent: number;
  order_count: number;
  avg_price: number;
}

const topPurchases: TopPurchase[] = [
  { item: 'SYBR Green PCR Master Mix', vendor: 'Thermo Fisher', total_spent: 5820, order_count: 12, avg_price: 485 },
  { item: 'Phusion HF DNA Polymerase', vendor: 'New England Biolabs', total_spent: 4992, order_count: 8, avg_price: 624 },
  { item: 'Ethanol 200 Proof (4L)', vendor: 'Decon Labs', total_spent: 3480, order_count: 12, avg_price: 290 },
  { item: 'Pipette Tips 200uL', vendor: 'Rainin', total_spent: 3100, order_count: 10, avg_price: 310 },
  { item: 'Nitrile Gloves (L)', vendor: 'VWR International', total_spent: 2940, order_count: 12, avg_price: 245 },
  { item: 'dNTP Mix (10mM each)', vendor: 'Thermo Fisher', total_spent: 2670, order_count: 6, avg_price: 445 },
  { item: 'T4 DNA Ligase (2000U)', vendor: 'New England Biolabs', total_spent: 1752, order_count: 24, avg_price: 73 },
  { item: 'Agar Powder (500g)', vendor: 'BD Difco', total_spent: 1650, order_count: 10, avg_price: 165 },
];

interface BudgetItem {
  code: string;
  label: string;
  budget: number;
  spent: number;
}

const budgetItems: BudgetItem[] = [
  { code: 'NIH-R01-2025', label: 'NIH R01 - Genomics Core', budget: 50000, spent: 32400 },
  { code: 'NSF-MCB-2024', label: 'NSF MCB - Cell Biology', budget: 35000, spent: 18900 },
  { code: 'LAB-OPS-2026', label: 'Lab Operations Fund', budget: 25000, spent: 22100 },
  { code: 'DARPA-BP-2025', label: 'DARPA BioPunk Program', budget: 75000, spent: 16600 },
];

// -- Table Columns --------------------------------

const purchaseColumns: Column<TopPurchase>[] = [
  {
    key: 'item',
    header: 'Item',
    sortable: true,
    render: (row) => <span className="font-medium" style={{ color: '#1A2E23' }}>{row.item}</span>,
  },
  {
    key: 'vendor',
    header: 'Vendor',
    sortable: true,
    render: (row) => <span style={{ color: '#5A6E62' }}>{row.vendor}</span>,
  },
  {
    key: 'total_spent',
    header: 'Total Spent',
    sortable: true,
    render: (row) => <span className="font-medium" style={{ color: '#1A2E23' }}>{formatCurrency(row.total_spent)}</span>,
  },
  {
    key: 'order_count',
    header: 'Orders',
    sortable: true,
    render: (row) => <span style={{ color: '#5A6E62' }}>{row.order_count}</span>,
  },
  {
    key: 'avg_price',
    header: 'Avg Price',
    sortable: true,
    render: (row) => <span style={{ color: '#5A6E62' }}>{formatCurrency(row.avg_price)}</span>,
  },
];

// -- Page -----------------------------------------

export function SpendAnalytics() {
  const totalYTD = monthlySpend.reduce((sum, m) => sum + m.amount, 0);
  const thisMonth = monthlySpend[monthlySpend.length - 1].amount;
  const avgOrder = Math.round(totalYTD / 42);
  const topVendor = vendorSpend[0].name;

  return (
    <div className="space-y-6">
      {/* Header */}
      <h1 className="text-2xl font-bold" style={{ color: '#1A2E23' }}>Spend Analytics</h1>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Spend YTD"
          value={formatCurrency(totalYTD)}
          icon={DollarSign}
          change={-5.3}
          trend="down"
        />
        <MetricCard
          title="This Month"
          value={formatCurrency(thisMonth)}
          icon={TrendingUp}
          change={-20.4}
          trend="down"
        />
        <MetricCard
          title="Avg Order Value"
          value={formatCurrency(avgOrder)}
          icon={ShoppingCart}
          change={3.1}
          trend="up"
        />
        <MetricCard
          title="Top Vendor"
          value={topVendor}
          icon={Building2}
          trend="flat"
        />
      </div>

      {/* Monthly Spend Trend */}
      <GlassCard hoverable={false}>
        <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#5A6E62' }}>
          Monthly Spend Trend
        </h2>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={monthlySpend}>
            <defs>
              <linearGradient id="spendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2D7A4F" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#2D7A4F" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,40,20,0.05)" />
            <XAxis
              dataKey="month"
              tick={{ fill: '#8A9B90', fontSize: 12 }}
              axisLine={{ stroke: 'rgba(0,40,20,0.06)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#8A9B90', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(value: number) => [formatCurrency(value), 'Spend']}
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="#2D7A4F"
              strokeWidth={2}
              fill="url(#spendAreaGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </GlassCard>

      {/* Pie + Bar Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spend by Vendor (Pie) */}
        <GlassCard hoverable={false}>
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#5A6E62' }}>
            Spend by Vendor
          </h2>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="55%" height={240}>
              <PieChart>
                <Pie
                  data={vendorSpend}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {vendorSpend.map((_, i) => (
                    <Cell key={i} fill={LEAF_COLORS[i % LEAF_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: number) => [formatCurrency(value), 'Spend']}
                />
              </PieChart>
            </ResponsiveContainer>
            <ul className="space-y-2 flex-1">
              {vendorSpend.map((v, i) => (
                <li key={v.name} className="flex items-center gap-2 text-xs">
                  <span
                    className="w-3 h-3 rounded-sm flex-shrink-0"
                    style={{ background: LEAF_COLORS[i % LEAF_COLORS.length] }}
                  />
                  <span style={{ color: '#5A6E62' }} className="truncate flex-1">{v.name}</span>
                  <span style={{ color: '#1A2E23' }} className="font-medium whitespace-nowrap">
                    {formatCurrency(v.value)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </GlassCard>

        {/* Spend by Category (Bar) */}
        <GlassCard hoverable={false}>
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#5A6E62' }}>
            Spend by Category
          </h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={categorySpend} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,40,20,0.05)" />
              <XAxis
                dataKey="category"
                tick={{ fill: '#8A9B90', fontSize: 11 }}
                axisLine={{ stroke: 'rgba(0,40,20,0.06)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#8A9B90', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value: number) => [formatCurrency(value), 'Spend']}
              />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                {categorySpend.map((_, i) => (
                  <Cell key={i} fill={LEAF_COLORS[i % LEAF_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* Top Purchases Table */}
      <GlassCard hoverable={false} padding="p-0">
        <div className="px-6 pt-6 pb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
            Top Purchases
          </h2>
        </div>
        <DataTable
          data={topPurchases}
          columns={purchaseColumns}
          searchable
        />
      </GlassCard>

      {/* Budget Tracker */}
      <GlassCard hoverable={false}>
        <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#5A6E62' }}>
          Budget Tracker
        </h2>
        <div className="space-y-4">
          {budgetItems.map((item) => {
            const pct = Math.round((item.spent / item.budget) * 100);
            const barColor =
              pct >= 90
                ? '#DC2626'
                : pct >= 70
                  ? '#CA8A04'
                  : '#2D7A4F';

            return (
              <div key={item.code} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium" style={{ color: '#1A2E23' }}>{item.label}</p>
                    <p className="text-xs font-mono" style={{ color: '#8A9B90' }}>{item.code}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium" style={{ color: '#1A2E23' }}>
                      {formatCurrency(item.spent)} <span style={{ color: '#8A9B90' }}>/ {formatCurrency(item.budget)}</span>
                    </p>
                    <p className="text-xs" style={{ color: barColor }}>
                      {pct}% used
                    </p>
                  </div>
                </div>
                <div
                  className="h-2 rounded-full overflow-hidden"
                  style={{ background: 'rgba(0,40,20,0.06)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, background: barColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
