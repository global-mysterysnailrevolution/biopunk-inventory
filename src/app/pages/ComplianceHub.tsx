import {
  Shield,
  AlertTriangle,
  Flame,
  Lock,
  Trash2,
  ClipboardList,
  Calendar,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

// ── Compliance Gauge ──────────────────────────

function ComplianceGauge({ score }: { score: number }) {
  const radius = 80;
  const circumference = Math.PI * radius;
  const progress = (score / 100) * circumference;

  const getColor = (s: number) => {
    if (s >= 90) return '#16A34A';
    if (s >= 70) return '#CA8A04';
    return '#DC2626';
  };

  return (
    <div className="flex flex-col items-center">
      <svg width="200" height="120" viewBox="0 0 200 120">
        {/* Background arc */}
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="rgba(0,40,20,0.08)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Progress arc */}
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke={getColor(score)}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${progress} ${circumference}`}
          style={{ transition: 'stroke-dasharray 1s ease-in-out' }}
        />
        {/* Score text */}
        <text
          x="100"
          y="85"
          textAnchor="middle"
          style={{ fill: getColor(score) }}
          fontSize="36"
          fontWeight="700"
          fontFamily="Inter, system-ui, sans-serif"
        >
          {score}
        </text>
        <text
          x="100"
          y="105"
          textAnchor="middle"
          style={{ fill: '#8A9B90' }}
          fontSize="12"
          fontFamily="Inter, system-ui, sans-serif"
        >
          Compliance Score
        </text>
      </svg>
    </div>
  );
}

// ── Mock Data ─────────────────────────────────

interface ComplianceArea {
  regulation: string;
  description: string;
  status: 'compliant' | 'gaps' | 'attention';
  itemCount: number;
  lastReport: string;
  icon: React.ReactNode;
}

const complianceAreas: ComplianceArea[] = [
  {
    regulation: 'OSHA / GHS',
    description: 'Hazard Communication Standard (HCS 2012)',
    status: 'compliant',
    itemCount: 342,
    lastReport: 'Feb 28, 2026',
    icon: <Shield size={24} />,
  },
  {
    regulation: 'EPCRA / Tier II',
    description: 'Emergency Planning & Community Right-to-Know',
    status: 'compliant',
    itemCount: 18,
    lastReport: 'Mar 1, 2026',
    icon: <AlertTriangle size={24} />,
  },
  {
    regulation: 'RCRA Waste',
    description: 'Resource Conservation and Recovery Act',
    status: 'attention',
    itemCount: 7,
    lastReport: 'Jan 15, 2026',
    icon: <Trash2 size={24} />,
  },
  {
    regulation: 'DEA Controlled',
    description: 'Controlled Substances Act, Schedules I-V',
    status: 'compliant',
    itemCount: 4,
    lastReport: 'Mar 5, 2026',
    icon: <Lock size={24} />,
  },
  {
    regulation: 'Fire Code / NFPA',
    description: 'NFPA 30 / IFC — Flammable Storage Limits',
    status: 'gaps',
    itemCount: 56,
    lastReport: 'Feb 10, 2026',
    icon: <Flame size={24} />,
  },
  {
    regulation: 'Audit Trail',
    description: '21 CFR Part 11 — Electronic Records',
    status: 'compliant',
    itemCount: 12849,
    lastReport: 'Mar 13, 2026',
    icon: <ClipboardList size={24} />,
  },
];

interface Deadline {
  regulation: string;
  report: string;
  dueDate: string;
  daysLeft: number;
  status: 'upcoming' | 'due_soon' | 'overdue';
}

const deadlines: Deadline[] = [
  { regulation: 'EPCRA', report: 'Tier II Annual Report', dueDate: 'Mar 1, 2027', daysLeft: 353, status: 'upcoming' },
  { regulation: 'RCRA', report: 'Biennial Report', dueDate: 'Mar 1, 2027', daysLeft: 353, status: 'upcoming' },
  { regulation: 'DEA', report: 'Biennial Inventory', dueDate: 'May 1, 2026', daysLeft: 49, status: 'due_soon' },
  { regulation: 'TRI', report: 'Form R Submission', dueDate: 'Jul 1, 2026', daysLeft: 110, status: 'upcoming' },
  { regulation: 'OSHA', report: 'Annual SDS Review', dueDate: 'Apr 15, 2026', daysLeft: 33, status: 'due_soon' },
];

// ── Helpers ───────────────────────────────────

function StatusBadge({ status }: { status: 'compliant' | 'gaps' | 'attention' }) {
  const config = {
    compliant: { label: 'Compliant', className: 'badge-ok', icon: <CheckCircle2 size={12} /> },
    gaps: { label: 'Gaps Found', className: 'badge-warn', icon: <AlertCircle size={12} /> },
    attention: { label: 'Needs Attention', className: 'badge-danger', icon: <AlertTriangle size={12} /> },
  };
  const c = config[status];
  return (
    <span className={`${c.className} inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium`}>
      {c.icon}
      {c.label}
    </span>
  );
}

function DeadlineStatusBadge({ status }: { status: 'upcoming' | 'due_soon' | 'overdue' }) {
  const config = {
    upcoming: { label: 'Upcoming', className: 'badge-info' },
    due_soon: { label: 'Due Soon', className: 'badge-warn' },
    overdue: { label: 'Overdue', className: 'badge-danger' },
  };
  const c = config[status];
  return (
    <span className={`${c.className} px-2 py-0.5 rounded-full text-xs font-medium`}>
      {c.label}
    </span>
  );
}

// ── Page ──────────────────────────────────────

export function ComplianceHub() {
  return (
    <div className="space-y-6">
      {/* Gauge */}
      <div className="glass p-6 flex flex-col items-center">
        <ComplianceGauge score={78} />
        <p className="text-sm mt-2" style={{ color: '#5A6E62' }}>
          2 areas need attention &middot; 1 area has gaps &middot; 3 areas fully compliant
        </p>
      </div>

      {/* Compliance Area Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {complianceAreas.map((area) => (
          <div key={area.regulation} className="glass p-5 flex flex-col gap-3 cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span
                  className="p-2 rounded-xl"
                  style={{
                    background: '#E8F5EC',
                    color: '#2D7A4F',
                  }}
                >
                  {area.icon}
                </span>
                <div>
                  <h3 className="text-sm font-semibold" style={{ color: '#1A2E23' }}>
                    {area.regulation}
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: '#8A9B90' }}>
                    {area.description}
                  </p>
                </div>
              </div>
            </div>
            <div
              className="flex items-center justify-between mt-auto pt-2 border-t"
              style={{ borderColor: 'rgba(0,40,20,0.06)' }}
            >
              <StatusBadge status={area.status} />
              <div className="text-right">
                <p className="text-xs" style={{ color: '#8A9B90' }}>
                  {area.itemCount.toLocaleString()} items
                </p>
                <p className="text-xs" style={{ color: '#8A9B90' }}>
                  Last: {area.lastReport}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upcoming Deadlines */}
      <div className="glass overflow-hidden">
        <div
          className="px-5 py-4 border-b"
          style={{ borderColor: 'rgba(0,40,20,0.06)' }}
        >
          <h2
            className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2"
            style={{ color: '#5A6E62' }}
          >
            <Calendar size={16} />
            Upcoming Deadlines
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="glass-table w-full text-left">
            <thead>
              <tr>
                <th>Regulation</th>
                <th>Report</th>
                <th>Due Date</th>
                <th>Days Left</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {deadlines.map((d) => (
                <tr key={d.report}>
                  <td>
                    <span className="text-sm font-medium" style={{ color: '#2D7A4F' }}>
                      {d.regulation}
                    </span>
                  </td>
                  <td>
                    <span className="text-sm" style={{ color: '#1A2E23' }}>
                      {d.report}
                    </span>
                  </td>
                  <td>
                    <span className="text-sm" style={{ color: '#5A6E62' }}>
                      {d.dueDate}
                    </span>
                  </td>
                  <td>
                    <span
                      className="text-sm font-medium"
                      style={{
                        color: d.daysLeft <= 30 ? '#DC2626' : d.daysLeft <= 60 ? '#CA8A04' : '#5A6E62',
                      }}
                    >
                      {d.daysLeft} days
                    </span>
                  </td>
                  <td>
                    <DeadlineStatusBadge status={d.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
