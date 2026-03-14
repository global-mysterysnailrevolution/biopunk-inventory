// ═══════════════════════════════════════════════
// BioPunk IMS — Report View (/compliance/reports/:type)
// Printable report layout with download/print actions
// ═══════════════════════════════════════════════

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, Printer, Download, AlertCircle, Loader2 } from 'lucide-react';

// ── Types (mirrors report-generator.ts shapes) ─

interface TierIIChemical {
  id: string;
  name: string;
  cas_number: string | null;
  quantity: number;
  unit: string;
  location_name: string | null;
  is_ehs: boolean;
  nfpa_health: number | null;
  nfpa_flammability: number | null;
  nfpa_instability: number | null;
  physical_state: string | null;
  storage_conditions: string | null;
  ghs_signal_word: string | null;
}

interface RCRAWasteStream {
  id: string;
  waste_code: string;
  waste_description: string;
  quantity: number;
  unit: string;
  accumulation_start: string;
  days_accumulating: number;
  container_type: string | null;
  location_name: string | null;
  status: string;
  manifest_number: string | null;
  disposal_date: string | null;
}

interface DEAItem {
  id: string;
  name: string;
  cas_number: string | null;
  dea_schedule: string;
  quantity: number;
  unit: string;
  location_name: string | null;
  vendor: string | null;
  lot_number: string | null;
  date_received: string | null;
  usage_count: number;
}

interface HMMPItem {
  id: string;
  name: string;
  cas_number: string | null;
  quantity: number;
  unit: string;
  location_name: string | null;
  nfpa_health: number | null;
  nfpa_flammability: number | null;
  nfpa_instability: number | null;
  nfpa_special: string | null;
  storage_conditions: string | null;
  dot_hazard_class: string | null;
  dot_un_number: string | null;
}

interface SDSGapItem {
  id: string;
  name: string;
  cas_number: string | null;
  vendor: string | null;
  category_name: string | null;
  has_sds: boolean;
}

interface InventoryItem {
  id: string;
  name: string;
  cas_number: string | null;
  catalog_number: string | null;
  vendor: string | null;
  category_name: string | null;
  quantity: number;
  unit: string;
  location_name: string | null;
  status: string;
  expiration_date: string | null;
  is_ehs: boolean;
  is_controlled: boolean;
  dea_schedule: string | null;
}

type ReportData = Record<string, unknown>;

// ── CSV Utility ───────────────────────────────

function flattenForCSV(data: ReportData): Record<string, unknown>[] {
  const arrayFields = [
    'ehs_chemicals', 'non_ehs_chemicals',
    'waste_streams',
    'controlled_substances',
    'hazardous_materials',
    'missing_items',
    'items',
  ];
  for (const field of arrayFields) {
    if (Array.isArray(data[field])) return data[field] as Record<string, unknown>[];
  }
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

// ── Report Renderers ──────────────────────────

function fmt(val: unknown): string {
  if (val === null || val === undefined || val === '') return '—';
  return String(val);
}

function fmtDate(val: unknown): string {
  if (!val) return '—';
  try {
    return new Date(val as string).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return String(val);
  }
}

function TierIIView({ data }: { data: ReportData }) {
  const ehs = (data.ehs_chemicals as TierIIChemical[]) ?? [];
  const nonEhs = (data.non_ehs_chemicals as TierIIChemical[]) ?? [];

  return (
    <>
      <div className="rpt-summary">
        <span>Facility: <strong>{fmt(data.facility_name)}</strong></span>
        <span>Address: <strong>{fmt(data.facility_address)}</strong></span>
        <span>Reporting Year: <strong>{fmt(data.reporting_year)}</strong></span>
        <span>EHS Chemicals: <strong>{ehs.length}</strong></span>
        <span>Total Chemicals: <strong>{fmt(data.total_chemicals)}</strong></span>
      </div>

      {ehs.length > 0 && (
        <>
          <h2>Section A — Extremely Hazardous Substances (EHS)</h2>
          <table>
            <thead>
              <tr>
                <th>Chemical Name</th>
                <th>CAS No.</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>State</th>
                <th>Location</th>
                <th>NFPA H/F/I</th>
                <th>Storage Conditions</th>
              </tr>
            </thead>
            <tbody>
              {ehs.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{fmt(c.cas_number)}</td>
                  <td>{c.quantity}</td>
                  <td>{c.unit}</td>
                  <td>{fmt(c.physical_state)}</td>
                  <td>{fmt(c.location_name)}</td>
                  <td>{c.nfpa_health ?? '—'}/{c.nfpa_flammability ?? '—'}/{c.nfpa_instability ?? '—'}</td>
                  <td>{fmt(c.storage_conditions)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {nonEhs.length > 0 && (
        <>
          <h2 className="rpt-page-break">Section B — Non-EHS Hazardous Chemicals</h2>
          <table>
            <thead>
              <tr>
                <th>Chemical Name</th>
                <th>CAS No.</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>State</th>
                <th>Location</th>
                <th>GHS Signal</th>
                <th>Storage Conditions</th>
              </tr>
            </thead>
            <tbody>
              {nonEhs.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{fmt(c.cas_number)}</td>
                  <td>{c.quantity}</td>
                  <td>{c.unit}</td>
                  <td>{fmt(c.physical_state)}</td>
                  <td>{fmt(c.location_name)}</td>
                  <td>{fmt(c.ghs_signal_word)}</td>
                  <td>{fmt(c.storage_conditions)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}

function RCRAView({ data }: { data: ReportData }) {
  const streams = (data.waste_streams as RCRAWasteStream[]) ?? [];
  const accumulating = streams.filter((s) => s.status === 'accumulating');
  const disposed = streams.filter((s) => s.status !== 'accumulating');

  return (
    <>
      <div className="rpt-summary">
        <span>Facility: <strong>{fmt(data.facility_name)}</strong></span>
        <span>Generator Status: <strong>{fmt(data.generator_status)}</strong></span>
        <span>Accumulating Streams: <strong>{fmt(data.accumulating_count)}</strong></span>
        <span>Overdue Streams: <strong>{fmt(data.overdue_count)}</strong></span>
        <span>Total Quantity: <strong>{fmt(data.total_quantity_kg)} kg</strong></span>
      </div>

      {accumulating.length > 0 && (
        <>
          <h2>Active Accumulation (Open Streams)</h2>
          <table>
            <thead>
              <tr>
                <th>Waste Code</th>
                <th>Description</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Container</th>
                <th>Location</th>
                <th>Accum. Start</th>
                <th>Days Acc.</th>
                <th>Overdue?</th>
              </tr>
            </thead>
            <tbody>
              {accumulating.map((s) => (
                <tr key={s.id} className={s.days_accumulating > 90 ? 'rpt-row-warn' : ''}>
                  <td><strong>{s.waste_code}</strong></td>
                  <td>{s.waste_description}</td>
                  <td>{s.quantity}</td>
                  <td>{s.unit}</td>
                  <td>{fmt(s.container_type)}</td>
                  <td>{fmt(s.location_name)}</td>
                  <td>{fmtDate(s.accumulation_start)}</td>
                  <td>{s.days_accumulating}</td>
                  <td>{s.days_accumulating > 90 ? 'YES' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {disposed.length > 0 && (
        <>
          <h2 className="rpt-page-break">Disposed / Manifested Streams</h2>
          <table>
            <thead>
              <tr>
                <th>Waste Code</th>
                <th>Description</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Status</th>
                <th>Manifest No.</th>
                <th>Disposal Date</th>
              </tr>
            </thead>
            <tbody>
              {disposed.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.waste_code}</strong></td>
                  <td>{s.waste_description}</td>
                  <td>{s.quantity}</td>
                  <td>{s.unit}</td>
                  <td>{s.status}</td>
                  <td>{fmt(s.manifest_number)}</td>
                  <td>{fmtDate(s.disposal_date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}

function DEAView({ data }: { data: ReportData }) {
  const substances = (data.controlled_substances as DEAItem[]) ?? [];
  const bySchedule = (data.by_schedule as Record<string, DEAItem[]>) ?? {};

  return (
    <>
      <div className="rpt-summary">
        <span>Facility: <strong>{fmt(data.facility_name)}</strong></span>
        <span>DEA Registration: <strong>{fmt(data.dea_registration)}</strong></span>
        <span>Inventory Date: <strong>{fmtDate(data.inventory_date)}</strong></span>
        <span>Total Items: <strong>{fmt(data.total_items)}</strong></span>
      </div>

      {Object.entries(bySchedule).map(([schedule, items]) => (
        <div key={schedule}>
          <h2 className={schedule !== Object.keys(bySchedule)[0] ? 'rpt-page-break' : ''}>
            Schedule {schedule} Controlled Substances
          </h2>
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th>CAS No.</th>
                <th>Schedule</th>
                <th>Qty on Hand</th>
                <th>Unit</th>
                <th>Location</th>
                <th>Vendor</th>
                <th>Lot No.</th>
                <th>Date Received</th>
                <th>Usage Events</th>
              </tr>
            </thead>
            <tbody>
              {items.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{fmt(s.cas_number)}</td>
                  <td>{s.dea_schedule}</td>
                  <td>{s.quantity}</td>
                  <td>{s.unit}</td>
                  <td>{fmt(s.location_name)}</td>
                  <td>{fmt(s.vendor)}</td>
                  <td>{fmt(s.lot_number)}</td>
                  <td>{fmtDate(s.date_received)}</td>
                  <td>{s.usage_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {substances.length === 0 && (
        <p className="rpt-empty">No DEA-scheduled substances found in active inventory.</p>
      )}
    </>
  );
}

function HMMPView({ data }: { data: ReportData }) {
  const byLocation = (data.by_location as Record<string, HMMPItem[]>) ?? {};

  return (
    <>
      <div className="rpt-summary">
        <span>Facility: <strong>{fmt(data.facility_name)}</strong></span>
        <span>Total Hazardous Items: <strong>{fmt(data.total_items)}</strong></span>
        <span>High Health Hazard (NFPA ≥3): <strong>{fmt(data.high_health_hazard)}</strong></span>
        <span>High Flammability (NFPA ≥3): <strong>{fmt(data.high_flammability)}</strong></span>
      </div>

      {Object.entries(byLocation).map(([location, items], idx) => (
        <div key={location}>
          <h2 className={idx > 0 ? 'rpt-page-break' : ''}>Location: {location}</h2>
          <table>
            <thead>
              <tr>
                <th>Chemical Name</th>
                <th>CAS No.</th>
                <th>Qty</th>
                <th>Unit</th>
                <th>NFPA H</th>
                <th>NFPA F</th>
                <th>NFPA I</th>
                <th>Special</th>
                <th>DOT Class</th>
                <th>UN No.</th>
                <th>Storage</th>
              </tr>
            </thead>
            <tbody>
              {items.map((m) => (
                <tr key={m.id}>
                  <td>{m.name}</td>
                  <td>{fmt(m.cas_number)}</td>
                  <td>{m.quantity}</td>
                  <td>{m.unit}</td>
                  <td>{fmt(m.nfpa_health)}</td>
                  <td>{fmt(m.nfpa_flammability)}</td>
                  <td>{fmt(m.nfpa_instability)}</td>
                  <td>{fmt(m.nfpa_special)}</td>
                  <td>{fmt(m.dot_hazard_class)}</td>
                  <td>{fmt(m.dot_un_number)}</td>
                  <td>{fmt(m.storage_conditions)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {Object.keys(byLocation).length === 0 && (
        <p className="rpt-empty">No hazardous materials meeting NFPA/DOT criteria found.</p>
      )}
    </>
  );
}

function SDSGapView({ data }: { data: ReportData }) {
  const missing = (data.missing_items as SDSGapItem[]) ?? [];
  const withSds = (data.items_with_sds_list as SDSGapItem[]) ?? [];

  return (
    <>
      <div className="rpt-summary">
        <span>Total Active Items: <strong>{fmt(data.total_active_items)}</strong></span>
        <span>Items with SDS: <strong>{fmt(data.items_with_sds)}</strong></span>
        <span>Items Missing SDS: <strong>{fmt(data.items_missing_sds)}</strong></span>
        <span>Coverage: <strong>{fmt(data.coverage_percentage)}%</strong></span>
      </div>

      {missing.length > 0 && (
        <>
          <h2>Items Missing SDS Documentation ({missing.length})</h2>
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th>CAS No.</th>
                <th>Vendor</th>
                <th>Category</th>
                <th>Action Required</th>
              </tr>
            </thead>
            <tbody>
              {missing.map((i) => (
                <tr key={i.id} className="rpt-row-warn">
                  <td>{i.name}</td>
                  <td>{fmt(i.cas_number)}</td>
                  <td>{fmt(i.vendor)}</td>
                  <td>{fmt(i.category_name)}</td>
                  <td>Obtain SDS from vendor</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {withSds.length > 0 && (
        <>
          <h2 className="rpt-page-break">Items with SDS on File ({withSds.length})</h2>
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th>CAS No.</th>
                <th>Vendor</th>
                <th>Category</th>
              </tr>
            </thead>
            <tbody>
              {withSds.map((i) => (
                <tr key={i.id}>
                  <td>{i.name}</td>
                  <td>{fmt(i.cas_number)}</td>
                  <td>{fmt(i.vendor)}</td>
                  <td>{fmt(i.category_name)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}

function InventoryView({ data }: { data: ReportData }) {
  const byCategory = (data.by_category as Record<string, InventoryItem[]>) ?? {};

  return (
    <>
      <div className="rpt-summary">
        <span>Total Items: <strong>{fmt(data.total_items)}</strong></span>
        <span>Active Items: <strong>{fmt(data.active_items)}</strong></span>
        <span>Categories: <strong>{Object.keys(byCategory).length}</strong></span>
      </div>

      {Object.entries(byCategory).map(([category, items], idx) => (
        <div key={category}>
          <h2 className={idx > 0 ? 'rpt-page-break' : ''}>{category} ({items.length})</h2>
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th>CAS No.</th>
                <th>Catalog No.</th>
                <th>Vendor</th>
                <th>Qty</th>
                <th>Unit</th>
                <th>Location</th>
                <th>Status</th>
                <th>Expiration</th>
                <th>EHS</th>
                <th>Controlled</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td>{i.name}</td>
                  <td>{fmt(i.cas_number)}</td>
                  <td>{fmt(i.catalog_number)}</td>
                  <td>{fmt(i.vendor)}</td>
                  <td>{i.quantity}</td>
                  <td>{i.unit}</td>
                  <td>{fmt(i.location_name)}</td>
                  <td>{i.status}</td>
                  <td>{fmtDate(i.expiration_date)}</td>
                  <td>{i.is_ehs ? 'Yes' : 'No'}</td>
                  <td>{i.is_controlled ? `Sch. ${i.dea_schedule}` : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}

// ── Report Title Map ───────────────────────────

const REPORT_TITLES: Record<string, string> = {
  'tier-ii': 'EPCRA Tier II Annual Chemical Inventory Report',
  'rcra': 'RCRA Hazardous Waste Report',
  'dea': 'DEA Controlled Substance Biennial Inventory',
  'hmmp': 'Hazardous Materials Management Plan',
  'sds-gap': 'SDS Coverage Gap Analysis',
  'inventory': 'Full Chemical Inventory Report',
};

// ── Page ──────────────────────────────────────

export function ReportView() {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!type) return;

    // Try session storage first (from ReportGenerator navigation)
    const cached = sessionStorage.getItem(`report_${type}`);
    if (cached) {
      try {
        setData(JSON.parse(cached) as ReportData);
        setLoading(false);
        return;
      } catch {
        // Fall through to fetch
      }
    }

    // Otherwise fetch directly
    fetch(`/api/reports/${type}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<ReportData>;
      })
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setLoading(false);
      });
  }, [type]);

  function handleDownloadCSV() {
    if (!data || !type) return;
    const rows = flattenForCSV(data);
    const csv = toCSV(rows);
    const date = new Date().toISOString().split('T')[0];
    downloadCSV(csv, `biopunk-${type}-${date}.csv`);
  }

  const title = REPORT_TITLES[type ?? ''] ?? 'Compliance Report';
  const generatedAt = data
    ? new Date(data.generated_at as string).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <>
      {/* ── Screen-only toolbar ── */}
      <div
        className="screen-toolbar flex items-center justify-between px-6 py-3 border-b sticky top-0 z-10"
        style={{
          background: '#f6faf7',
          borderColor: 'rgba(74,124,89,0.18)',
        }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/compliance/reports')}
            className="inline-flex items-center gap-1.5 text-sm font-medium"
            style={{ color: '#4A7C59', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            <ArrowLeft size={16} />
            Reports
          </button>
          <span style={{ color: '#aacaaf' }}>/</span>
          <span className="text-sm font-medium" style={{ color: '#1a2e1f' }}>
            {title}
          </span>
        </div>

        {!loading && !error && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium"
              style={{
                background: 'transparent',
                color: '#4A7C59',
                border: '1px solid rgba(74,124,89,0.35)',
                cursor: 'pointer',
              }}
            >
              <Download size={14} />
              Download CSV
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium"
              style={{
                background: '#4A7C59',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <Printer size={14} />
              Print
            </button>
          </div>
        )}
      </div>

      {/* ── Printable Report Area ── */}
      <div id="report-content" className="rpt-container">
        {loading && (
          <div className="flex items-center justify-center gap-3 py-24" style={{ color: '#4A7C59' }}>
            <Loader2 size={24} className="animate-spin" />
            <span>Generating report…</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 py-24 justify-center" style={{ color: '#dc2626' }}>
            <AlertCircle size={20} />
            <span>Failed to load report: {error}</span>
          </div>
        )}

        {data && !loading && !error && (
          <>
            {/* Letterhead */}
            <div className="rpt-letterhead">
              <div className="rpt-letterhead-name">BioPunk Lab</div>
              <div className="rpt-letterhead-sub">
                123 Innovation Drive, San Francisco, CA 94102 &bull; EIN: 94-1234567
              </div>
              <div className="rpt-letterhead-title">{title}</div>
              <div className="rpt-letterhead-meta">
                Generated: {generatedAt} &bull; Generated by: BioPunk IMS v1.0
              </div>
            </div>

            <hr className="rpt-rule" />

            {/* Report body by type */}
            {type === 'tier-ii' && <TierIIView data={data} />}
            {type === 'rcra' && <RCRAView data={data} />}
            {type === 'dea' && <DEAView data={data} />}
            {type === 'hmmp' && <HMMPView data={data} />}
            {type === 'sds-gap' && <SDSGapView data={data} />}
            {type === 'inventory' && <InventoryView data={data} />}

            {/* Signature block */}
            <div className="rpt-signature">
              <div>
                <div className="rpt-sig-line" />
                <div className="rpt-sig-label">Prepared by (Signature / Date)</div>
              </div>
              <div>
                <div className="rpt-sig-line" />
                <div className="rpt-sig-label">Reviewed by EHS Officer (Signature / Date)</div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ── Print + Screen styles ── */}
      <style>{`
        .rpt-container {
          max-width: 1100px;
          margin: 0 auto;
          padding: 32px 40px 64px;
          background: #fff;
          min-height: 100vh;
          color: #111;
          font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;
        }

        .rpt-letterhead {
          text-align: center;
          margin-bottom: 24px;
        }
        .rpt-letterhead-name {
          font-size: 22px;
          font-weight: 700;
          letter-spacing: 0.04em;
          color: #1a2e1f;
        }
        .rpt-letterhead-sub {
          font-size: 12px;
          color: #5a7a5f;
          margin-top: 2px;
        }
        .rpt-letterhead-title {
          font-size: 16px;
          font-weight: 600;
          margin-top: 14px;
          color: #1a2e1f;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .rpt-letterhead-meta {
          font-size: 11px;
          color: #888;
          margin-top: 4px;
        }
        .rpt-rule {
          border: none;
          border-top: 2px solid #2a4e30;
          margin: 20px 0;
        }

        .rpt-summary {
          display: flex;
          flex-wrap: wrap;
          gap: 8px 24px;
          background: #f6faf7;
          border: 1px solid #c8dece;
          border-radius: 6px;
          padding: 12px 16px;
          font-size: 12px;
          color: #333;
          margin-bottom: 20px;
        }
        .rpt-summary strong {
          color: #1a2e1f;
        }

        h2 {
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #2a4e30;
          margin: 20px 0 8px;
          border-bottom: 1px solid #d0e4d4;
          padding-bottom: 4px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
          margin-bottom: 16px;
        }
        thead tr {
          background: #2a4e30;
          color: #fff;
        }
        th {
          padding: 6px 8px;
          text-align: left;
          font-weight: 600;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          white-space: nowrap;
        }
        td {
          padding: 5px 8px;
          border-bottom: 1px solid #e8f0ea;
          color: #222;
        }
        tr:nth-child(even) td {
          background: #f9fcfa;
        }
        .rpt-row-warn td {
          background: #fff8e6 !important;
          color: #7a4a00;
        }

        .rpt-page-break {
          page-break-before: always;
        }

        .rpt-empty {
          font-size: 13px;
          color: #666;
          font-style: italic;
          padding: 12px 0;
        }

        .rpt-signature {
          margin-top: 48px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
        }
        .rpt-sig-line {
          border-bottom: 1px solid #333;
          margin-bottom: 4px;
          height: 32px;
        }
        .rpt-sig-label {
          font-size: 10px;
          color: #666;
        }

        @media print {
          .screen-toolbar {
            display: none !important;
          }
          .rpt-container {
            padding: 16px 24px;
            max-width: 100%;
          }
          .rpt-page-break {
            page-break-before: always;
          }
          body {
            background: #fff !important;
          }
          @page {
            margin: 0.75in;
          }
        }
      `}</style>
    </>
  );
}
