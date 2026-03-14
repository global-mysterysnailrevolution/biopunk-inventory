// ===================================================
// BioPunk IMS -- CSV/Excel Import Wizard (/inventory/import)
// 4-step: Upload → Column Mapping → Validation → Confirm & Import
// Light Solarpunk theme: leaf green #2D7A4F, #FAFBF8 canvas
// ===================================================

import { useState, useRef, useCallback } from 'react';
import { useNavigate, Link } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Upload,
  Table,
  ShieldCheck,
  Download,
  AlertTriangle,
  AlertCircle,
  Info,
  FileText,
  X,
  Loader2,
} from 'lucide-react';
import { cn } from '@app/lib/utils';

// ── Types ────────────────────────────────────────

type OwnerType = 'common' | 'team' | 'individual';

interface ParsedRow {
  [key: string]: string;
}

interface MappedItem {
  name: string;
  cas_number?: string;
  catalog_number?: string;
  vendor?: string;
  manufacturer?: string;
  quantity?: number;
  unit?: string;
  location?: string;
  category?: string;
  lot_number?: string;
  expiration_date?: string;
  storage_conditions?: string;
  notes?: string;
  [key: string]: string | number | undefined;
}

interface ValidationResult {
  row: number;
  item: MappedItem;
  errors: string[];
  warnings: string[];
}

interface ImportError {
  row: number;
  error: string;
}

// ── Wizard step config ───────────────────────────

const STEPS = [
  { label: 'Upload', icon: Upload },
  { label: 'Map Columns', icon: Table },
  { label: 'Validate', icon: ShieldCheck },
  { label: 'Import', icon: Download },
];

// ── Field definitions ────────────────────────────

const ITEM_FIELDS = [
  { value: '', label: '-- Skip --' },
  { value: 'name', label: 'Name *' },
  { value: 'cas_number', label: 'CAS Number' },
  { value: 'catalog_number', label: 'Catalog Number' },
  { value: 'vendor', label: 'Vendor' },
  { value: 'manufacturer', label: 'Manufacturer' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'unit', label: 'Unit' },
  { value: 'location', label: 'Location' },
  { value: 'category', label: 'Category' },
  { value: 'lot_number', label: 'Lot Number' },
  { value: 'expiration_date', label: 'Expiration Date' },
  { value: 'storage_conditions', label: 'Storage Conditions' },
  { value: 'notes', label: 'Notes' },
];

// ── Auto-detect header → field mappings ─────────

const HEADER_ALIASES: Record<string, string> = {
  // name
  name: 'name',
  'item name': 'name',
  'chemical name': 'name',
  chemical: 'name',
  substance: 'name',
  description: 'name',
  reagent: 'name',

  // cas_number
  cas: 'cas_number',
  'cas number': 'cas_number',
  'cas no': 'cas_number',
  'cas#': 'cas_number',
  casnumber: 'cas_number',

  // catalog_number
  catalog: 'catalog_number',
  'catalog number': 'catalog_number',
  'catalog no': 'catalog_number',
  'cat no': 'catalog_number',
  'cat#': 'catalog_number',
  'part number': 'catalog_number',
  sku: 'catalog_number',

  // vendor
  vendor: 'vendor',
  supplier: 'vendor',
  source: 'vendor',
  distributor: 'vendor',

  // manufacturer
  manufacturer: 'manufacturer',
  mfr: 'manufacturer',
  brand: 'manufacturer',

  // quantity
  qty: 'quantity',
  quantity: 'quantity',
  amount: 'quantity',
  vol: 'quantity',
  volume: 'quantity',
  weight: 'quantity',

  // unit
  unit: 'unit',
  units: 'unit',
  uom: 'unit',
  'unit of measure': 'unit',

  // location
  location: 'location',
  storage: 'location',
  'storage location': 'location',
  'stored at': 'location',
  shelf: 'location',
  cabinet: 'location',

  // category
  category: 'category',
  type: 'category',
  class: 'category',

  // lot_number
  lot: 'lot_number',
  'lot number': 'lot_number',
  'lot no': 'lot_number',
  'lot#': 'lot_number',
  batch: 'lot_number',

  // expiration_date
  expiration: 'expiration_date',
  'expiration date': 'expiration_date',
  'exp date': 'expiration_date',
  'exp.': 'expiration_date',
  expires: 'expiration_date',
  'expiry date': 'expiration_date',

  // storage_conditions
  'storage conditions': 'storage_conditions',
  conditions: 'storage_conditions',

  // notes
  notes: 'notes',
  comments: 'notes',
  remarks: 'notes',
};

function autoDetectMapping(headers: string[]): Record<string, string> {
  const mapping: Record<string, string> = {};
  for (const h of headers) {
    const key = h.toLowerCase().trim();
    mapping[h] = HEADER_ALIASES[key] ?? '';
  }
  return mapping;
}

// ── CSV Parsing ──────────────────────────────────

function parseCSV(text: string): { headers: string[]; rows: ParsedRow[] } {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  if (lines.length === 0) return { headers: [], rows: [] };

  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let inQuotes = false;
    let current = '';
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = parseLine(lines[0]);
  const rows: ParsedRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const values = parseLine(line);
    const row: ParsedRow = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? '';
    });
    rows.push(row);
  }

  return { headers, rows };
}

// ── Mapping → MappedItem ─────────────────────────

function applyMapping(rows: ParsedRow[], mapping: Record<string, string>): MappedItem[] {
  return rows.map((row) => {
    const item: MappedItem = { name: '' };
    for (const [header, field] of Object.entries(mapping)) {
      if (!field) continue;
      const rawVal = row[header] ?? '';
      if (field === 'quantity') {
        const n = parseFloat(rawVal);
        item.quantity = isNaN(n) ? undefined : n;
      } else {
        if (rawVal) {
          (item as Record<string, string | number | undefined>)[field] = rawVal;
        }
      }
    }
    return item;
  });
}

// ── Validation ───────────────────────────────────

function validateItems(items: MappedItem[]): ValidationResult[] {
  // Track CAS+lot for duplicate detection
  const casLotSeen = new Set<string>();

  return items.map((item, i) => {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!item.name || !item.name.toString().trim()) {
      errors.push('Name is required');
    }

    if (item.quantity !== undefined && isNaN(item.quantity)) {
      errors.push('Quantity must be a number');
    }

    if (item.cas_number && item.lot_number) {
      const key = `${item.cas_number}::${item.lot_number}`;
      if (casLotSeen.has(key)) {
        errors.push(`Duplicate CAS+lot combination (${item.cas_number} / ${item.lot_number})`);
      } else {
        casLotSeen.add(key);
      }
    }

    if (!item.cas_number) warnings.push('CAS number missing');
    if (!item.location) warnings.push('Storage location missing');
    if (!item.vendor) warnings.push('Vendor missing');

    return { row: i + 2, item, errors, warnings };
  });
}

// ── Shared input styles ──────────────────────────

const inputCls = cn(
  'w-full px-3 py-2 rounded-lg text-sm',
  'bg-white border border-[#D1D8CF] text-[#1A2E23]',
  'placeholder:text-[#8FA89B]',
  'focus:outline-none focus:border-[#2D7A4F] focus:ring-1 focus:ring-[#2D7A4F]/30',
  'transition-colors'
);

// ── Step indicator ───────────────────────────────

function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2">
      {STEPS.map((step, i) => {
        const Icon = step.icon;
        const done = i < current;
        const active = i === current;
        return (
          <div key={step.label} className="flex items-center gap-2 flex-shrink-0">
            <div
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                done && 'bg-[#DCFCE7] text-[#15803D]',
                active && 'bg-[#2D7A4F] text-white shadow-sm',
                !done && !active && 'bg-[#F0F4EF] text-[#5A6E62]'
              )}
            >
              {done ? <Check size={14} /> : <Icon size={14} />}
              {step.label}
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn('w-8 h-px', i < current ? 'bg-[#2D7A4F]/40' : 'bg-[#D1D8CF]')} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Step 1: Upload ───────────────────────────────

function StepUpload({
  onParsed,
}: {
  onParsed: (headers: string[], rows: ParsedRow[], fileName: string) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [parsed, setParsed] = useState<{ fileName: string; rowCount: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      setError('');
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!['csv', 'xlsx', 'json'].includes(ext ?? '')) {
        setError('Unsupported file type. Please upload a .csv, .xlsx, or .json file.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          let headers: string[] = [];
          let rows: ParsedRow[] = [];

          if (ext === 'json') {
            const data = JSON.parse(text);
            const arr = Array.isArray(data) ? data : data.items ?? data.data ?? [];
            if (arr.length === 0) {
              setError('JSON file is empty or has no items array.');
              return;
            }
            headers = Object.keys(arr[0]);
            rows = arr.map((item: Record<string, unknown>) => {
              const row: ParsedRow = {};
              headers.forEach((h) => {
                row[h] = item[h] != null ? String(item[h]) : '';
              });
              return row;
            });
          } else if (ext === 'xlsx') {
            // Basic XLSX: parse as CSV-like text (common xlsx exports as text)
            // For real xlsx support a lib is needed; we parse as CSV from text content
            const csvFallback = text.replace(/\t/g, ',');
            const parsed2 = parseCSV(csvFallback);
            headers = parsed2.headers;
            rows = parsed2.rows;
            if (rows.length === 0) {
              setError('Could not parse XLSX as text. Try exporting as CSV instead.');
              return;
            }
          } else {
            const parsed2 = parseCSV(text);
            headers = parsed2.headers;
            rows = parsed2.rows;
          }

          if (headers.length === 0 || rows.length === 0) {
            setError('File appears to be empty or has no data rows.');
            return;
          }

          setParsed({ fileName: file.name, rowCount: rows.length });
          onParsed(headers, rows, file.name);
        } catch (err) {
          setError(`Failed to parse file: ${(err as Error).message}`);
        }
      };
      reader.readAsText(file);
    },
    [onParsed]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[#1A2E23] mb-1">Upload Inventory File</h2>
        <p className="text-sm text-[#5A6E62]">
          Upload a CSV, Excel (.xlsx), or JSON file containing your inventory items.
        </p>
      </div>

      {/* Drop zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'glass-static relative flex flex-col items-center justify-center gap-3',
          'rounded-xl border-2 border-dashed px-8 py-14 cursor-pointer transition-all',
          dragging
            ? 'border-[#2D7A4F] bg-[#DCFCE7]/40'
            : 'border-[#C8D8C4] bg-white/55 hover:border-[#2D7A4F]/50 hover:bg-[#F0FAF4]/60'
        )}
      >
        <div className={cn(
          'w-14 h-14 rounded-full flex items-center justify-center transition-colors',
          dragging ? 'bg-[#DCFCE7]' : 'bg-[#F0F4EF]'
        )}>
          <Upload size={24} className={dragging ? 'text-[#2D7A4F]' : 'text-[#5A6E62]'} />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-[#1A2E23]">
            {dragging ? 'Drop file here' : 'Drag & drop your file here'}
          </p>
          <p className="text-xs text-[#5A6E62] mt-1">or click to browse</p>
          <p className="text-xs text-[#8FA89B] mt-2">Supported formats: .csv, .xlsx, .json</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.json"
          className="hidden"
          onChange={onFileChange}
        />
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-[#FEE2E2] border border-[#FCA5A5]">
          <AlertCircle size={16} className="text-[#DC2626] flex-shrink-0 mt-0.5" />
          <p className="text-sm text-[#DC2626]">{error}</p>
        </div>
      )}

      {/* Success preview */}
      {parsed && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-[#DCFCE7] border border-[#86EFAC]">
          <div className="w-8 h-8 rounded-full bg-[#2D7A4F] flex items-center justify-center flex-shrink-0">
            <Check size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-[#15803D]">{parsed.fileName}</p>
            <p className="text-xs text-[#166534] mt-0.5">
              {parsed.rowCount} data {parsed.rowCount === 1 ? 'row' : 'rows'} detected
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setParsed(null); onParsed([], [], ''); }}
            className="ml-auto text-[#15803D] hover:text-[#166534]"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

// ── Step 2: Column Mapping ───────────────────────

function StepMapping({
  headers,
  rows,
  mapping,
  onChange,
}: {
  headers: string[];
  rows: ParsedRow[];
  mapping: Record<string, string>;
  onChange: (m: Record<string, string>) => void;
}) {
  const preview = rows.slice(0, 3);

  const setField = (header: string, field: string) => {
    onChange({ ...mapping, [header]: field });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-[#1A2E23] mb-1">Map Columns to Fields</h2>
        <p className="text-sm text-[#5A6E62]">
          Match your file's columns to inventory fields. Common headers are auto-detected.
        </p>
      </div>

      {/* Preview table */}
      <div className="overflow-x-auto rounded-lg border border-[#D1D8CF]">
        <table className="min-w-full text-xs">
          <thead>
            <tr className="bg-[#F0F4EF]">
              {headers.map((h) => (
                <th key={h} className="px-3 py-2 text-left font-medium text-[#5A6E62] whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {preview.map((row, i) => (
              <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-[#FAFBF8]'}>
                {headers.map((h) => (
                  <td key={h} className="px-3 py-2 text-[#1A2E23] whitespace-nowrap max-w-[180px] truncate">
                    {row[h] || <span className="text-[#C4CFC0] italic">empty</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mapping rows */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#5A6E62] uppercase tracking-wide">Column Mapping</p>
        <div className="space-y-2">
          {headers.map((h) => (
            <div key={h} className="flex items-center gap-3">
              <div className="w-40 flex-shrink-0">
                <div className="px-3 py-2 rounded-lg bg-[#F0F4EF] border border-[#D1D8CF] text-sm text-[#1A2E23] truncate">
                  {h}
                </div>
              </div>
              <div className="text-[#C4CFC0]">→</div>
              <div className="flex-1 max-w-xs">
                <select
                  value={mapping[h] ?? ''}
                  onChange={(e) => setField(h, e.target.value)}
                  className={inputCls}
                >
                  {ITEM_FIELDS.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              {mapping[h] === 'name' && (
                <span className="text-xs text-[#DC2626] font-medium">Required</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Reminder */}
      <div className="flex items-start gap-2 p-3 rounded-lg bg-[#FEF9C3] border border-[#FDE68A]">
        <Info size={15} className="text-[#A16207] flex-shrink-0 mt-0.5" />
        <p className="text-xs text-[#92400E]">
          The <strong>Name</strong> field is required. Unmapped columns (set to "-- Skip --") will be ignored.
        </p>
      </div>
    </div>
  );
}

// ── Step 3: Validation ───────────────────────────

function StepValidation({ results }: { results: ValidationResult[] }) {
  const [expanded, setExpanded] = useState(false);

  const valid = results.filter((r) => r.errors.length === 0 && r.warnings.length === 0);
  const withWarnings = results.filter((r) => r.errors.length === 0 && r.warnings.length > 0);
  const withErrors = results.filter((r) => r.errors.length > 0);

  const problemItems = [...withErrors, ...withWarnings];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-[#1A2E23] mb-1">Validation Results</h2>
        <p className="text-sm text-[#5A6E62]">
          Review issues before importing. Items with errors will not be imported.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-3">
          <p className="text-2xl font-bold text-[#15803D]">{valid.length}</p>
          <p className="text-xs text-[#166534] mt-0.5">Valid</p>
        </div>
        <div className="rounded-xl border border-[#FDE68A] bg-[#FEF9C3] px-4 py-3">
          <p className="text-2xl font-bold text-[#A16207]">{withWarnings.length}</p>
          <p className="text-xs text-[#92400E] mt-0.5">With Warnings</p>
        </div>
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] px-4 py-3">
          <p className="text-2xl font-bold text-[#DC2626]">{withErrors.length}</p>
          <p className="text-xs text-[#991B1B] mt-0.5">With Errors</p>
        </div>
      </div>

      {withErrors.length > 0 && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-[#FEE2E2] border border-[#FCA5A5]">
          <AlertCircle size={15} className="text-[#DC2626] flex-shrink-0 mt-0.5" />
          <p className="text-xs text-[#DC2626]">
            {withErrors.length} {withErrors.length === 1 ? 'item has' : 'items have'} errors and will be skipped during import.
          </p>
        </div>
      )}

      {/* Issue list */}
      {problemItems.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-2 text-sm font-medium text-[#2D7A4F] hover:text-[#1E5C3A] transition-colors"
          >
            {expanded ? 'Hide' : 'Show'} {problemItems.length} issue{problemItems.length > 1 ? 's' : ''}
            <ArrowRight
              size={14}
              className={cn('transition-transform', expanded && 'rotate-90')}
            />
          </button>

          {expanded && (
            <div className="mt-3 space-y-2 max-h-72 overflow-y-auto pr-1">
              {problemItems.map((r) => (
                <div
                  key={r.row}
                  className={cn(
                    'rounded-lg border p-3 text-sm',
                    r.errors.length > 0
                      ? 'border-[#FCA5A5] bg-[#FFF5F5]'
                      : 'border-[#FDE68A] bg-[#FFFBEB]'
                  )}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {r.errors.length > 0 ? (
                      <AlertCircle size={14} className="text-[#DC2626]" />
                    ) : (
                      <AlertTriangle size={14} className="text-[#A16207]" />
                    )}
                    <span className="font-medium text-[#1A2E23]">
                      Row {r.row} — {r.item.name || '(unnamed)'}
                    </span>
                  </div>
                  {r.errors.map((e, i) => (
                    <p key={i} className="text-xs text-[#DC2626] ml-5">
                      Error: {e}
                    </p>
                  ))}
                  {r.warnings.map((w, i) => (
                    <p key={i} className="text-xs text-[#A16207] ml-5">
                      Warning: {w}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {problemItems.length === 0 && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-[#DCFCE7] border border-[#86EFAC]">
          <Check size={18} className="text-[#15803D]" />
          <p className="text-sm font-medium text-[#15803D]">All {results.length} items passed validation.</p>
        </div>
      )}
    </div>
  );
}

// ── Step 4: Confirm & Import ─────────────────────

function StepImport({
  validItems,
  totalRows,
  onImport,
  importing,
  progress,
  done,
  imported,
  importErrors,
}: {
  validItems: MappedItem[];
  totalRows: number;
  onImport: (ownerType: OwnerType) => void;
  importing: boolean;
  progress: number;
  done: boolean;
  imported: number;
  importErrors: ImportError[];
}) {
  const [ownerType, setOwnerType] = useState<OwnerType>('common');
  const skipped = totalRows - validItems.length;

  if (done) {
    return (
      <div className="flex flex-col items-center gap-5 py-8">
        <div className="w-16 h-16 rounded-full bg-[#DCFCE7] flex items-center justify-center">
          <Check size={28} className="text-[#15803D]" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-semibold text-[#1A2E23]">Import Complete</h2>
          <p className="text-[#5A6E62] mt-1">
            Successfully imported <strong>{imported}</strong> items.
            {importErrors.length > 0 && ` ${importErrors.length} failed.`}
          </p>
        </div>
        {importErrors.length > 0 && (
          <div className="w-full max-h-48 overflow-y-auto rounded-lg border border-[#FCA5A5] bg-[#FEE2E2] p-3 space-y-1">
            {importErrors.map((e, i) => (
              <p key={i} className="text-xs text-[#DC2626]">
                Row {e.row}: {e.error}
              </p>
            ))}
          </div>
        )}
        <Link
          to="/inventory"
          className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#2D7A4F] text-white text-sm font-medium hover:bg-[#1E5C3A] transition-colors shadow-sm"
        >
          View Inventory
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[#1A2E23] mb-1">Confirm & Import</h2>
        <p className="text-sm text-[#5A6E62]">
          Review the summary below, then start the import.
        </p>
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-[#D1D8CF] bg-[#FAFBF8] p-5 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-[#5A6E62]">Items ready to import</span>
          <span className="font-semibold text-[#1A2E23]">{validItems.length}</span>
        </div>
        {skipped > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-[#5A6E62]">Items skipped (errors)</span>
            <span className="font-semibold text-[#DC2626]">{skipped}</span>
          </div>
        )}
        <div className="border-t border-[#D1D8CF] pt-3 flex justify-between text-sm">
          <span className="text-[#5A6E62]">Total rows in file</span>
          <span className="font-semibold text-[#1A2E23]">{totalRows}</span>
        </div>
      </div>

      {/* Owner type */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-[#5A6E62] uppercase tracking-wide">
          Owner Type (applied to all imported items)
        </label>
        <div className="flex gap-3">
          {(['common', 'team', 'individual'] as OwnerType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setOwnerType(t)}
              disabled={importing}
              className={cn(
                'flex-1 py-2 rounded-lg text-sm font-medium capitalize border transition-all',
                ownerType === t
                  ? 'border-[#2D7A4F] bg-[#DCFCE7] text-[#15803D]'
                  : 'border-[#D1D8CF] bg-white text-[#5A6E62] hover:border-[#2D7A4F]/40'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Progress bar */}
      {importing && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-[#5A6E62]">
            <span>Importing...</span>
            <span>{Math.round(progress * 100)}%</span>
          </div>
          <div className="w-full bg-[#E8EDE7] rounded-full h-2">
            <div
              className="bg-[#2D7A4F] h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Import button */}
      {!importing && (
        <button
          type="button"
          onClick={() => onImport(ownerType)}
          disabled={validItems.length === 0}
          className={cn(
            'flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all shadow-sm',
            validItems.length > 0
              ? 'bg-[#2D7A4F] text-white hover:bg-[#1E5C3A]'
              : 'bg-[#D1D8CF] text-[#8FA89B] cursor-not-allowed'
          )}
        >
          <Download size={16} />
          Import {validItems.length} Items
        </button>
      )}
    </div>
  );
}

// ── Main wizard ──────────────────────────────────

export function ImportWizard() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  // Step 1
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState('');

  // Step 2
  const [mapping, setMapping] = useState<Record<string, string>>({});

  // Step 3
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([]);

  // Step 4
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [importedCount, setImportedCount] = useState(0);
  const [importErrors, setImportErrors] = useState<ImportError[]>([]);

  // ── Handlers ─────────────────────────────────

  const handleParsed = (h: string[], r: ParsedRow[], name: string) => {
    setHeaders(h);
    setRows(r);
    setFileName(name);
    setMapping(autoDetectMapping(h));
  };

  const canAdvance = (): boolean => {
    if (step === 0) return rows.length > 0;
    if (step === 1) {
      return Object.values(mapping).some((v) => v === 'name');
    }
    if (step === 2) {
      return validationResults.filter((r) => r.errors.length === 0).length > 0;
    }
    return false;
  };

  const handleNext = () => {
    if (step === 1) {
      // Run validation
      const mapped = applyMapping(rows, mapping);
      const results = validateItems(mapped);
      setValidationResults(results);
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleImport = async (ownerType: OwnerType) => {
    const validItems = validationResults
      .filter((r) => r.errors.length === 0)
      .map((r) => r.item);

    setImporting(true);
    setProgress(0);
    const errors: ImportError[] = [];
    let count = 0;

    for (let i = 0; i < validItems.length; i++) {
      const item = validItems[i];
      const rowNum = validationResults.find((r) => r.item === item)?.row ?? i + 2;

      try {
        const body = {
          name: item.name,
          cas_number: item.cas_number ?? null,
          catalog_number: item.catalog_number ?? null,
          vendor: item.vendor ?? null,
          manufacturer: item.manufacturer ?? null,
          quantity: item.quantity ?? 0,
          unit: item.unit ?? 'each',
          location_id: null, // location string → would need lookup; pass as notes
          lot_number: item.lot_number ?? null,
          expiration_date: item.expiration_date ?? null,
          storage_conditions: item.storage_conditions ?? null,
          notes: [
            item.notes,
            item.location ? `Location: ${item.location}` : null,
            item.category ? `Category: ${item.category}` : null,
          ]
            .filter(Boolean)
            .join(' | ') || null,
          owner_type: ownerType,
          created_by: 'import-wizard',
          user_name: 'Import Wizard',
          status: 'active',
          ghs_pictograms: [],
          ghs_hazard_statements: [],
          rcra_waste_codes: [],
          tags: ['imported'],
          custom_fields: {},
        };

        const res = await fetch('/api/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
          errors.push({ row: rowNum, error: err.error ?? `HTTP ${res.status}` });
        } else {
          count++;
        }
      } catch (err) {
        errors.push({ row: rowNum, error: (err as Error).message });
      }

      setProgress((i + 1) / validItems.length);
    }

    setImportedCount(count);
    setImportErrors(errors);
    setImporting(false);
    setDone(true);
  };

  // ── Valid items for step 4 ────────────────────

  const validItems = validationResults.filter((r) => r.errors.length === 0).map((r) => r.item);

  // ── Render ────────────────────────────────────

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Back nav */}
      <button
        onClick={() => navigate('/inventory')}
        className="flex items-center gap-2 text-sm text-[#5A6E62] hover:text-[#2D7A4F] transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Inventory
      </button>

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-[#DCFCE7] flex items-center justify-center">
          <FileText size={18} className="text-[#2D7A4F]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#1A2E23]">Import Wizard</h1>
          <p className="text-sm text-[#5A6E62]">Bulk-import items from CSV, Excel, or JSON</p>
        </div>
      </div>

      {/* Step bar */}
      <StepBar current={step} />

      {/* Card */}
      <div className="rounded-xl bg-white border border-[#D1D8CF] shadow-sm p-6">
        {step === 0 && <StepUpload onParsed={handleParsed} />}
        {step === 1 && (
          <StepMapping
            headers={headers}
            rows={rows}
            mapping={mapping}
            onChange={setMapping}
          />
        )}
        {step === 2 && <StepValidation results={validationResults} />}
        {step === 3 && (
          <StepImport
            validItems={validItems}
            totalRows={rows.length}
            onImport={handleImport}
            importing={importing}
            progress={progress}
            done={done}
            imported={importedCount}
            importErrors={importErrors}
          />
        )}

        {/* Navigation — hide on final step */}
        {!done && (
          <div className="flex items-center justify-between mt-8 pt-5 border-t border-[#E8EDE7]">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0 || importing}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all',
                step === 0 || importing
                  ? 'border-[#D1D8CF] text-[#C4CFC0] cursor-not-allowed'
                  : 'border-[#D1D8CF] bg-white text-[#5A6E62] hover:border-[#2D7A4F]/40 hover:text-[#2D7A4F]'
              )}
            >
              <ArrowLeft size={15} />
              Back
            </button>

            {step < STEPS.length - 1 && (
              <button
                type="button"
                onClick={handleNext}
                disabled={!canAdvance() || importing}
                className={cn(
                  'flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all shadow-sm',
                  canAdvance() && !importing
                    ? 'bg-[#2D7A4F] text-white hover:bg-[#1E5C3A]'
                    : 'bg-[#D1D8CF] text-[#8FA89B] cursor-not-allowed'
                )}
              >
                {importing ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
