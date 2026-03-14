// ═══════════════════════════════════════════════
// BioPunk IMS — Report Generator (/compliance/reports)
// Light Solarpunk theme: leaf green accents, clean cards
// ═══════════════════════════════════════════════

import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  FileText,
  Download,
  Eye,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Loader2,
  Leaf,
} from 'lucide-react';

// ── Report Configuration ──────────────────────

type ReportKey = 'tier-ii' | 'rcra' | 'dea' | 'hmmp' | 'sds-gap' | 'inventory';

interface ReportConfig {
  key: ReportKey;
  title: string;
  regulation: string;
  description: string;
  dueMonth: number | null; // 1-12 or null if no fixed due date
  dueDay: number | null;
  icon: React.ReactNode;
}

const REPORTS: ReportConfig[] = [
  {
    key: 'tier-ii',
    title: 'Tier II Annual Report',
    regulation: 'EPCRA §312',
    description:
      'Emergency and Hazardous Chemical Inventory — annual submission to SERC, LEPC, and local fire department.',
    dueMonth: 3,
    dueDay: 1,
    icon: <Leaf size={22} />,
  },
  {
    key: 'rcra',
    title: 'RCRA Waste Report',
    regulation: 'RCRA / 40 CFR 262',
    description:
      'Hazardous waste generation, accumulation, and disposal records. Biennial report for generators.',
    dueMonth: 3,
    dueDay: 1,
    icon: <FileText size={22} />,
  },
  {
    key: 'dea',
    title: 'DEA Controlled Substance Inventory',
    regulation: '21 CFR 1304',
    description:
      'Biennial physical inventory of all DEA Schedule I-V controlled substances on hand.',
    dueMonth: 5,
    dueDay: 1,
    icon: <FileText size={22} />,
  },
  {
    key: 'hmmp',
    title: 'Hazardous Materials Management Plan',
    regulation: 'Cal Fire / NFPA 30',
    description:
      'Inventory of all hazardous materials by location with NFPA ratings, quantities, and storage conditions.',
    dueMonth: null,
    dueDay: null,
    icon: <FileText size={22} />,
  },
  {
    key: 'sds-gap',
    title: 'SDS Coverage Report',
    regulation: 'OSHA HCS / 29 CFR 1910.1200',
    description:
      'Safety Data Sheet gap analysis — items missing SDS documentation flagged for remediation.',
    dueMonth: 4,
    dueDay: 15,
    icon: <FileText size={22} />,
  },
  {
    key: 'inventory',
    title: 'Full Inventory Export',
    regulation: 'Internal / All Frameworks',
    description:
      'Complete chemical inventory with all metadata. Suitable for regulatory submissions or internal audits.',
    dueMonth: null,
    dueDay: null,
    icon: <FileText size={22} />,
  },
];

// ── Due Date Logic ────────────────────────────

type DueStatus = 'upcoming' | 'due_soon' | 'overdue';

function getDueStatus(
  dueMonth: number | null,
  dueDay: number | null
): { label: string; status: DueStatus } | null {
  if (!dueMonth || !dueDay) return null;

  const now = new Date();
  const currentYear = now.getFullYear();
  let dueDate = new Date(currentYear, dueMonth - 1, dueDay);

  // If already past this year's due date, show next year
  if (dueDate < now) {
    dueDate = new Date(currentYear + 1, dueMonth - 1, dueDay);
  }

  const diffMs = dueDate.getTime() - now.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  const monthNames = [
    '', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  const label = `Due ${monthNames[dueMonth]} ${dueDay}`;
  const status: DueStatus =
    daysLeft < 0 ? 'overdue' : daysLeft <= 30 ? 'due_soon' : 'upcoming';

  return { label, status };
}

// ── CSV Export Utility ────────────────────────

function flattenForCSV(data: Record<string, unknown>): Record<string, unknown>[] {
  // Try common array fields for each report type
  const arrayFields = [
    'ehs_chemicals', 'non_ehs_chemicals',
    'waste_streams',
    'controlled_substances',
    'hazardous_materials',
    'missing_items', 'items_with_sds_list',
    'items',
  ];

  for (const field of arrayFields) {
    if (Array.isArray(data[field])) {
      return data[field] as Record<string, unknown>[];
    }
  }

  // Fallback: wrap the whole object
  return [data];
}

function toCSV(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h];
          if (val === null || val === undefined) return '';
          const str = Array.isArray(val) ? val.join('; ') : String(val);
          // Escape quotes and wrap if needed
          if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        })
        .join(',')
    ),
  ];
  return lines.join('\n');
}

function downloadCSV(csv: string, filename: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

// ── Report Card ────────────────────────────────

interface ReportCardProps {
  config: ReportConfig;
  onGenerate: (key: ReportKey) => void;
  onDownloadCSV: (key: ReportKey) => void;
  isLoading: boolean;
}

function ReportCard({ config, onGenerate, onDownloadCSV, isLoading }: ReportCardProps) {
  const due = getDueStatus(config.dueMonth, config.dueDay);

  const dueBadge = due ? (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
      style={{
        background:
          due.status === 'overdue'
            ? 'rgba(248,113,113,0.15)'
            : due.status === 'due_soon'
            ? 'rgba(251,191,36,0.15)'
            : 'rgba(74,164,128,0.12)',
        color:
          due.status === 'overdue'
            ? '#f87171'
            : due.status === 'due_soon'
            ? '#fbbf24'
            : '#4aa47f',
      }}
    >
      {due.status === 'overdue' ? (
        <AlertCircle size={11} />
      ) : due.status === 'due_soon' ? (
        <Clock size={11} />
      ) : (
        <Calendar size={11} />
      )}
      {due.label}
    </span>
  ) : (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ background: 'rgba(74,164,128,0.1)', color: '#4aa47f' }}
    >
      <CheckCircle2 size={11} />
      On-demand
    </span>
  );

  return (
    <div
      className="flex flex-col gap-4 rounded-xl p-5 border transition-all duration-200"
      style={{
        background: 'rgba(74,124,89,0.04)',
        borderColor: 'rgba(74,124,89,0.18)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
      }}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <div
          className="p-2.5 rounded-lg shrink-0"
          style={{
            background: 'rgba(74,124,89,0.12)',
            color: '#4A7C59',
          }}
        >
          {config.icon}
        </div>
        <div className="flex-1 min-w-0">
          <h3
            className="text-sm font-semibold"
            style={{ color: '#1a2e1f' }}
          >
            {config.title}
          </h3>
          <p
            className="text-xs mt-0.5 font-mono"
            style={{ color: '#5a7a5f' }}
          >
            {config.regulation}
          </p>
        </div>
        {dueBadge}
      </div>

      {/* Description */}
      <p className="text-xs leading-relaxed" style={{ color: '#4a5e4d' }}>
        {config.description}
      </p>

      {/* Actions */}
      <div className="flex gap-2 mt-auto">
        <button
          onClick={() => onGenerate(config.key)}
          disabled={isLoading}
          className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150"
          style={{
            background: isLoading ? 'rgba(74,124,89,0.3)' : '#4A7C59',
            color: '#fff',
            border: 'none',
            cursor: isLoading ? 'not-allowed' : 'pointer',
          }}
        >
          {isLoading ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Eye size={15} />
          )}
          {isLoading ? 'Loading…' : 'Generate'}
        </button>
        <button
          onClick={() => onDownloadCSV(config.key)}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150"
          style={{
            background: 'transparent',
            color: '#4A7C59',
            border: '1px solid rgba(74,124,89,0.35)',
            cursor: isLoading ? 'not-allowed' : 'pointer',
          }}
        >
          <Download size={15} />
          CSV
        </button>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────

export function ReportGenerator() {
  const navigate = useNavigate();
  const [loadingKey, setLoadingKey] = useState<ReportKey | null>(null);

  async function fetchReport(key: ReportKey): Promise<Record<string, unknown>> {
    const res = await fetch(`/api/reports/${key}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json() as Promise<Record<string, unknown>>;
  }

  async function handleGenerate(key: ReportKey) {
    setLoadingKey(key);
    try {
      // Store data in sessionStorage and navigate to report view
      const data = await fetchReport(key);
      sessionStorage.setItem(`report_${key}`, JSON.stringify(data));
      navigate(`/compliance/reports/${key}`);
    } catch (err) {
      console.error('Report fetch failed:', err);
      alert('Failed to generate report. Is the API server running?');
    } finally {
      setLoadingKey(null);
    }
  }

  async function handleDownloadCSV(key: ReportKey) {
    setLoadingKey(key);
    try {
      const data = await fetchReport(key);
      const rows = flattenForCSV(data);
      const csv = toCSV(rows);
      const config = REPORTS.find((r) => r.key === key)!;
      const date = new Date().toISOString().split('T')[0];
      downloadCSV(csv, `biopunk-${key}-${date}.csv`);
    } catch (err) {
      console.error('CSV export failed:', err);
      alert('Failed to export CSV. Is the API server running?');
    } finally {
      setLoadingKey(null);
    }
  }

  return (
    <div
      className="min-h-screen p-6 space-y-6"
      style={{ background: '#f6faf7' }}
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/compliance')}
          className="inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          style={{ color: '#4A7C59', background: 'none', border: 'none', cursor: 'pointer' }}
        >
          <ArrowLeft size={16} />
          Compliance
        </button>
        <span style={{ color: '#aacaaf' }}>/</span>
        <span className="text-sm font-medium" style={{ color: '#1a2e1f' }}>
          Report Generator
        </span>
      </div>

      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#1a2e1f' }}>
          Compliance Report Generator
        </h1>
        <p className="text-sm mt-1" style={{ color: '#5a7a5f' }}>
          Generate regulatory reports from live inventory data. Download as CSV or view printable format.
        </p>
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {REPORTS.map((config) => (
          <ReportCard
            key={config.key}
            config={config}
            onGenerate={handleGenerate}
            onDownloadCSV={handleDownloadCSV}
            isLoading={loadingKey === config.key}
          />
        ))}
      </div>

      {/* Info Note */}
      <div
        className="rounded-xl p-4 flex items-start gap-3"
        style={{
          background: 'rgba(74,124,89,0.07)',
          border: '1px solid rgba(74,124,89,0.15)',
        }}
      >
        <AlertCircle size={16} style={{ color: '#4A7C59', marginTop: 1 }} className="shrink-0" />
        <p className="text-xs leading-relaxed" style={{ color: '#4a5e4d' }}>
          Reports are generated from the current live database state. All data reflects active
          inventory as of the generation timestamp. For official submissions, review with your
          Environmental Health &amp; Safety officer before filing.
        </p>
      </div>
    </div>
  );
}
