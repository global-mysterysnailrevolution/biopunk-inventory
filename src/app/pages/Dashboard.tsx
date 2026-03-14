import {
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Package,
  AlertTriangle,
  ShoppingCart,
  ShieldCheck,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

// ── Mock Data ─────────────────────────────────

const metrics = [
  {
    label: 'Total Items',
    value: 1_247,
    change: +12,
    trend: 'up' as const,
    icon: <Package size={20} />,
    color: '#2D7A4F',
  },
  {
    label: 'Low Stock Alerts',
    value: 8,
    change: +3,
    trend: 'up' as const,
    icon: <AlertTriangle size={20} />,
    color: '#CA8A04',
  },
  {
    label: 'Pending Orders',
    value: 14,
    change: -2,
    trend: 'down' as const,
    icon: <ShoppingCart size={20} />,
    color: '#2563EB',
  },
  {
    label: 'Compliance Score',
    value: 78,
    change: +5,
    trend: 'up' as const,
    icon: <ShieldCheck size={20} />,
    color: '#16A34A',
    suffix: '%',
  },
];

const recentActivity = [
  { id: '1', action: 'Received', item: 'Ethanol (200 proof)', user: 'Dr. Tanaka', time: '12 min ago' },
  { id: '2', action: 'Dispensed', item: 'T4 DNA Ligase', user: 'A. Chen', time: '34 min ago' },
  { id: '3', action: 'Updated', item: 'Sodium Hydroxide (5M)', user: 'Lab System', time: '1 hr ago' },
  { id: '4', action: 'Ordered', item: 'Pipette Tips 200uL', user: 'M. Rodriguez', time: '2 hr ago' },
  { id: '5', action: 'Disposed', item: 'Expired Taq Polymerase', user: 'Dr. Tanaka', time: '3 hr ago' },
  { id: '6', action: 'Transferred', item: 'DMSO (ACS Grade)', user: 'K. Okonkwo', time: '5 hr ago' },
];

const alerts = [
  { id: '1', severity: 'critical' as const, title: 'HCl below par level', message: 'Hydrochloric Acid (37%) is at 15% of par level. Reorder immediately.' },
  { id: '2', severity: 'warning' as const, title: 'Expiring in 7 days', message: 'SYBR Green Master Mix lot #SG-2024-08 expires Mar 20, 2026.' },
  { id: '3', severity: 'warning' as const, title: 'Waste accumulation timer', message: 'RCRA satellite container in Room 204 approaching 90-day limit.' },
  { id: '4', severity: 'info' as const, title: 'Order shipped', message: 'PO-2026-0341 (dNTP Mix, 10x) shipped via FedEx, ETA Mar 15.' },
];

const categoryData = [
  { name: 'Chemicals', value: 420, color: '#2D7A4F' },
  { name: 'Reagents', value: 310, color: '#4A9B6A' },
  { name: 'Consumables', value: 280, color: '#7BA68C' },
  { name: 'Samples', value: 145, color: '#D4A03C' },
  { name: 'Equipment', value: 92, color: '#5BA4CF' },
];

const spendData = [
  { month: 'Sep', amount: 12400 },
  { month: 'Oct', amount: 15800 },
  { month: 'Nov', amount: 13200 },
  { month: 'Dec', amount: 18600 },
  { month: 'Jan', amount: 16900 },
  { month: 'Feb', amount: 14200 },
  { month: 'Mar', amount: 11300 },
];

// ── Components ────────────────────────────────

function MetricCard({
  label,
  value,
  change,
  trend,
  icon,
  color,
  suffix = '',
}: (typeof metrics)[0]) {
  return (
    <div className="glass p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span style={{ color: '#5A6E62' }} className="text-sm font-medium">
          {label}
        </span>
        <span
          className="p-2 rounded-xl"
          style={{ background: `${color}18`, color }}
        >
          {icon}
        </span>
      </div>
      <div className="flex items-end gap-2">
        <span className="text-3xl font-bold" style={{ color: '#1A2E23' }}>
          {value.toLocaleString()}{suffix}
        </span>
        <span
          className="flex items-center gap-0.5 text-xs font-medium mb-1"
          style={{
            color: trend === 'up'
              ? (label === 'Low Stock Alerts' ? '#DC2626' : '#16A34A')
              : (label === 'Low Stock Alerts' ? '#16A34A' : '#DC2626'),
          }}
        >
          {trend === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {Math.abs(change)}
        </span>
      </div>
    </div>
  );
}

function SeverityDot({ severity }: { severity: string }) {
  const colors: Record<string, string> = {
    critical: '#DC2626',
    warning: '#CA8A04',
    info: '#2563EB',
  };
  return (
    <span
      className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5"
      style={{ background: colors[severity] ?? '#8A9B90' }}
    />
  );
}

// Tooltip style for charts
const tooltipStyle = {
  background: '#FFFFFF',
  border: '1px solid rgba(0,40,20,0.10)',
  borderRadius: '10px',
  color: '#1A2E23',
  fontSize: '12px',
  boxShadow: '0 4px 16px rgba(0,40,20,0.08)',
};

// ── Page ──────────────────────────────────────

export function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Metric cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <MetricCard key={m.label} {...m} />
        ))}
      </div>

      {/* Activity + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Activity */}
        <div className="glass p-5">
          <h2
            className="text-sm font-semibold uppercase tracking-wider mb-4"
            style={{ color: '#5A6E62' }}
          >
            Recent Activity
          </h2>
          <ul className="space-y-3">
            {recentActivity.map((entry) => (
              <li key={entry.id} className="flex items-start gap-3">
                <Clock
                  size={14}
                  className="mt-0.5 flex-shrink-0"
                  style={{ color: '#8A9B90' }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm" style={{ color: '#1A2E23' }}>
                    <span style={{ color: '#2D7A4F' }} className="font-medium">
                      {entry.action}
                    </span>{' '}
                    {entry.item}
                  </p>
                  <p className="text-xs" style={{ color: '#8A9B90' }}>
                    {entry.user} &middot; {entry.time}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Alerts */}
        <div className="glass p-5">
          <h2
            className="text-sm font-semibold uppercase tracking-wider mb-4"
            style={{ color: '#5A6E62' }}
          >
            Alerts
          </h2>
          <ul className="space-y-3">
            {alerts.map((alert) => (
              <li key={alert.id} className="flex items-start gap-3">
                <SeverityDot severity={alert.severity} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium" style={{ color: '#1A2E23' }}>
                    {alert.title}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: '#8A9B90' }}>
                    {alert.message}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Inventory by Category (Pie) */}
        <div className="glass p-5">
          <h2
            className="text-sm font-semibold uppercase tracking-wider mb-4"
            style={{ color: '#5A6E62' }}
          >
            Inventory by Category
          </h2>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <ul className="space-y-2">
              {categoryData.map((cat) => (
                <li key={cat.name} className="flex items-center gap-2 text-sm">
                  <span
                    className="w-3 h-3 rounded-sm"
                    style={{ background: cat.color }}
                  />
                  <span style={{ color: '#5A6E62' }}>{cat.name}</span>
                  <span style={{ color: '#1A2E23' }} className="font-medium ml-auto">
                    {cat.value}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Monthly Spend (Area) */}
        <div className="glass p-5">
          <h2
            className="text-sm font-semibold uppercase tracking-wider mb-4"
            style={{ color: '#5A6E62' }}
          >
            Monthly Spend
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={spendData}>
              <defs>
                <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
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
                formatter={(value: number) => [`$${value.toLocaleString()}`, 'Spend']}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="#2D7A4F"
                strokeWidth={2}
                fill="url(#spendGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
