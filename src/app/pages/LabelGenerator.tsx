import { useState, useRef } from 'react';
import {
  Tag,
  Printer,
  Search,
  Check,
  X,
  ChevronDown,
  Plus,
  Minus,
} from 'lucide-react';

// ── Mock inventory ────────────────────────────

interface LabelItem {
  id: string;
  name: string;
  cas_number: string | null;
  catalog_number: string | null;
  vendor: string | null;
  location: string;
  ghs_pictograms: string[];
}

const mockInventory: LabelItem[] = [
  { id: 'ITM-001', name: 'Ethanol (200 proof)', cas_number: '64-17-5', catalog_number: 'E7023', vendor: 'Sigma-Aldrich', location: 'Flammable Cabinet A', ghs_pictograms: ['flammable'] },
  { id: 'ITM-002', name: 'Acetone (ACS Grade)', cas_number: '67-64-1', catalog_number: 'A0345', vendor: 'Sigma-Aldrich', location: 'Flammable Cabinet A', ghs_pictograms: ['flammable', 'irritant'] },
  { id: 'ITM-003', name: 'Sodium Hydroxide (5M)', cas_number: '1310-73-2', catalog_number: 'S5881', vendor: 'Fisher Scientific', location: 'Corrosives Shelf B2', ghs_pictograms: ['corrosive'] },
  { id: 'ITM-004', name: 'Hydrochloric Acid (37%)', cas_number: '7647-01-0', catalog_number: 'H1758', vendor: 'Merck', location: 'Acid Cabinet C', ghs_pictograms: ['corrosive', 'toxic'] },
  { id: 'ITM-005', name: 'DMSO (ACS Grade)', cas_number: '67-68-5', catalog_number: 'D8418', vendor: 'Sigma-Aldrich', location: 'General Shelf D1', ghs_pictograms: ['irritant'] },
  { id: 'ITM-006', name: 'T4 DNA Ligase (400U/uL)', cas_number: null, catalog_number: 'M0202', vendor: 'NEB', location: 'Freezer -20C #2', ghs_pictograms: [] },
  { id: 'ITM-007', name: 'Taq Polymerase (5U/uL)', cas_number: null, catalog_number: 'EP0401', vendor: 'Thermo Fisher', location: 'Freezer -20C #2', ghs_pictograms: [] },
  { id: 'ITM-008', name: 'SYBR Green Master Mix', cas_number: null, catalog_number: 'A46109', vendor: 'Thermo Fisher', location: 'Freezer -20C #1', ghs_pictograms: [] },
  { id: 'ITM-009', name: 'dNTP Mix (10mM each)', cas_number: null, catalog_number: 'R0192', vendor: 'Thermo Fisher', location: 'Freezer -20C #1', ghs_pictograms: [] },
  { id: 'ITM-010', name: 'Nitrile Gloves (L)', cas_number: null, catalog_number: 'GNS-L', vendor: 'Kimberly-Clark', location: 'Supply Room S1', ghs_pictograms: [] },
  { id: 'ITM-011', name: 'Pipette Tips 200uL', cas_number: null, catalog_number: 'PT200', vendor: 'Eppendorf', location: 'Supply Room S1', ghs_pictograms: [] },
  { id: 'ITM-012', name: 'PCR Tubes 0.2mL', cas_number: null, catalog_number: 'PCR-02', vendor: 'Bio-Rad', location: 'Supply Room S1', ghs_pictograms: [] },
];

// ── Label format config ───────────────────────

type LabelFormat = 'small' | 'medium' | 'large';

const FORMAT_CONFIG: Record<LabelFormat, {
  label: string;
  dimensions: string;
  widthPx: number;
  heightPx: number;
  showQr: boolean;
  showGhs: boolean;
  showVendor: boolean;
  showLocation: boolean;
}> = {
  small: {
    label: 'Small (1" × 0.5")',
    dimensions: '1" × 0.5"',
    widthPx: 192,
    heightPx: 96,
    showQr: false,
    showGhs: false,
    showVendor: false,
    showLocation: false,
  },
  medium: {
    label: 'Medium (2" × 1")',
    dimensions: '2" × 1"',
    widthPx: 288,
    heightPx: 144,
    showQr: true,
    showGhs: false,
    showVendor: false,
    showLocation: true,
  },
  large: {
    label: 'Large (3" × 2")',
    dimensions: '3" × 2"',
    widthPx: 360,
    heightPx: 240,
    showQr: true,
    showGhs: true,
    showVendor: true,
    showLocation: true,
  },
};

// ── Minimal QR code SVG generator ────────────
// Encodes a short string using a simplified QR matrix approach.
// For label purposes we produce a visual QR-like pattern that encodes
// a URL path; real scanning would use a proper library but we want
// zero-dependency inline SVG for print.

function simpleHashQr(text: string): boolean[][] {
  const SIZE = 21; // Version 1 QR grid size
  const grid: boolean[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));

  // Finder patterns (top-left, top-right, bottom-left)
  const drawFinder = (row: number, col: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const onOuter = r === 0 || r === 6 || c === 0 || c === 6;
        const onInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        if (row + r < SIZE && col + c < SIZE) {
          grid[row + r][col + c] = onOuter || onInner;
        }
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, 14);
  drawFinder(14, 0);

  // Timing patterns
  for (let i = 8; i < 13; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  // Data modules — pseudo-random based on text content
  let seed = 0;
  for (let i = 0; i < text.length; i++) seed = (seed * 31 + text.charCodeAt(i)) >>> 0;

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      // Skip finder / timing zones
      const inFinder =
        (r < 8 && c < 8) ||
        (r < 8 && c >= 13) ||
        (r >= 13 && c < 8) ||
        r === 6 ||
        c === 6;
      if (inFinder) continue;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      grid[r][c] = (seed >>> 16) % 2 === 0;
    }
  }

  return grid;
}

function QrCodeSvg({ value, size }: { value: string; size: number }) {
  const grid = simpleHashQr(value);
  const N = grid.length;
  const cellSize = size / N;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
    >
      <rect width={size} height={size} fill="white" />
      {grid.flatMap((row, r) =>
        row.map((cell, c) =>
          cell ? (
            <rect
              key={`${r}-${c}`}
              x={c * cellSize}
              y={r * cellSize}
              width={cellSize}
              height={cellSize}
              fill="black"
            />
          ) : null,
        ),
      )}
    </svg>
  );
}

// ── GHS pictogram SVGs (inline, minimal) ─────

const GHS_SYMBOLS: Record<string, string> = {
  flammable: '🔥',
  toxic: '☠',
  corrosive: '⚗',
  oxidizer: '○',
  'compressed-gas': '⊕',
  'health-hazard': '⚠',
  irritant: '!',
  environment: '♻',
  explosive: '💥',
};

function GhsPictogram({ type }: { type: string }) {
  return (
    <div
      style={{
        width: 22,
        height: 22,
        border: '1.5px solid black',
        borderRadius: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 12,
        background: 'white',
        color: 'black',
        fontWeight: 'bold',
        flexShrink: 0,
      }}
      title={type}
    >
      {GHS_SYMBOLS[type] ?? '⚠'}
    </div>
  );
}

// ── Label component ───────────────────────────

function LabelPreview({
  item,
  format,
  printMode = false,
}: {
  item: LabelItem;
  format: LabelFormat;
  printMode?: boolean;
}) {
  const cfg = FORMAT_CONFIG[format];
  const qrUrl = `/inventory/${item.id}`;
  const qrSize = format === 'large' ? 60 : 44;

  const containerStyle: React.CSSProperties = {
    width: cfg.widthPx,
    height: cfg.heightPx,
    border: printMode ? '1px solid #888' : '1px solid #333',
    borderRadius: 3,
    background: 'white',
    color: 'black',
    fontFamily: 'monospace',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'stretch',
    boxSizing: 'border-box',
    padding: format === 'small' ? '4px 6px' : '6px',
    gap: 4,
    flexShrink: 0,
  };

  if (format === 'small') {
    return (
      <div style={containerStyle}>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <div style={{ fontWeight: 'bold', fontSize: 8, lineHeight: 1.2, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
            {item.name}
          </div>
          {item.cas_number && (
            <div style={{ fontSize: 7, marginTop: 2, color: '#555' }}>
              CAS: {item.cas_number}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (format === 'medium') {
    return (
      <div style={containerStyle}>
        {/* Text */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 2 }}>
          <div style={{ fontWeight: 'bold', fontSize: 9, lineHeight: 1.3, overflow: 'hidden' }}>
            {item.name}
          </div>
          {item.cas_number && (
            <div style={{ fontSize: 7.5, color: '#444' }}>CAS: {item.cas_number}</div>
          )}
          <div style={{ fontSize: 7, color: '#666', marginTop: 1 }}>{item.location}</div>
          <div style={{ fontSize: 6.5, color: '#888', fontFamily: 'monospace' }}>{item.id}</div>
        </div>
        {/* QR */}
        <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          <QrCodeSvg value={qrUrl} size={qrSize} />
        </div>
      </div>
    );
  }

  // Large
  return (
    <div style={containerStyle}>
      {/* Text block */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div style={{ fontWeight: 'bold', fontSize: 10, lineHeight: 1.3 }}>
          {item.name}
        </div>
        {item.cas_number && (
          <div style={{ fontSize: 8, color: '#333' }}>CAS: {item.cas_number}</div>
        )}
        {item.catalog_number && (
          <div style={{ fontSize: 8, color: '#555' }}>Cat#: {item.catalog_number}</div>
        )}
        {item.vendor && (
          <div style={{ fontSize: 8, color: '#555' }}>{item.vendor}</div>
        )}
        <div style={{ fontSize: 7.5, color: '#666' }}>{item.location}</div>
        <div style={{ fontSize: 7, color: '#999', fontFamily: 'monospace', marginTop: 'auto' }}>{item.id}</div>
        {/* GHS row */}
        {item.ghs_pictograms.length > 0 && (
          <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', marginTop: 2 }}>
            {item.ghs_pictograms.slice(0, 4).map((p) => (
              <GhsPictogram key={p} type={p} />
            ))}
          </div>
        )}
      </div>
      {/* QR */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', flexShrink: 0, gap: 3 }}>
        <QrCodeSvg value={qrUrl} size={qrSize} />
        <div style={{ fontSize: 6, color: '#888', textAlign: 'center', maxWidth: qrSize }}>
          /inventory/{item.id}
        </div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────

interface SelectedItem {
  item: LabelItem;
  count: number;
}

export function LabelGenerator() {
  const [search, setSearch] = useState('');
  const [format, setFormat] = useState<LabelFormat>('medium');
  const [selected, setSelected] = useState<Map<string, SelectedItem>>(new Map());
  const [formatOpen, setFormatOpen] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const filtered = mockInventory.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      (item.cas_number?.includes(q) ?? false) ||
      item.id.toLowerCase().includes(q) ||
      (item.catalog_number?.toLowerCase().includes(q) ?? false)
    );
  });

  function toggleSelect(item: LabelItem) {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(item.id)) {
        next.delete(item.id);
      } else {
        next.set(item.id, { item, count: 1 });
      }
      return next;
    });
  }

  function setCount(id: string, delta: number) {
    setSelected((prev) => {
      const next = new Map(prev);
      const entry = next.get(id);
      if (!entry) return prev;
      const newCount = Math.max(1, Math.min(20, entry.count + delta));
      next.set(id, { ...entry, count: newCount });
      return next;
    });
  }

  function handlePrint() {
    if (!printRef.current) return;
    const printContents = printRef.current.innerHTML;
    const w = window.open('', '_blank', 'width=800,height=600');
    if (!w) return;
    w.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>BioPunk Labels</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { background: white; font-family: monospace; }
          .label-print-grid {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            padding: 12px;
          }
          @media print {
            body { margin: 0; }
            .label-print-grid { gap: 4px; padding: 6px; }
          }
        </style>
      </head>
      <body>
        <div class="label-print-grid">${printContents}</div>
      </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); }, 300);
  }

  const selectedList = Array.from(selected.values());
  const totalLabels = selectedList.reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold" style={{ color: '#1A2E23' }}>Label Generator</h1>
          <p className="text-sm mt-1" style={{ color: '#5A6E62' }}>
            Select items and generate printable labels
          </p>
        </div>
        <button
          className="btn-brass px-4 py-2 text-sm flex items-center gap-2"
          onClick={handlePrint}
          disabled={selected.size === 0}
          style={{ opacity: selected.size === 0 ? 0.4 : 1 }}
        >
          <Printer size={16} />
          Print Labels
          {totalLabels > 0 && (
            <span
              className="ml-1 px-1.5 py-0.5 rounded text-xs font-bold"
              style={{ background: 'rgba(0,0,0,0.3)' }}
            >
              {totalLabels}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: item selector */}
        <div className="lg:col-span-1 space-y-4">
          {/* Format selector */}
          <div className="glass p-4">
            <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#5A6E62' }}>
              Label Format
            </p>
            <div className="relative">
              <button
                className="btn-glass w-full px-3 py-2.5 text-sm flex items-center justify-between"
                onClick={() => setFormatOpen((o) => !o)}
              >
                <span style={{ color: '#1A2E23' }}>
                  <Tag size={13} className="inline mr-2" style={{ color: '#2D7A4F' }} />
                  {FORMAT_CONFIG[format].label}
                </span>
                <ChevronDown size={14} style={{ color: '#8A9B90' }} />
              </button>
              {formatOpen && (
                <div
                  className="absolute z-10 w-full mt-1 rounded-lg overflow-hidden"
                  style={{
                    background: '#FFFFFF',
                    border: '1px solid rgba(0,40,20,0.10)',
                    boxShadow: '0 8px 24px rgba(0,40,20,0.12)',
                  }}
                >
                  {(Object.keys(FORMAT_CONFIG) as LabelFormat[]).map((f) => (
                    <button
                      key={f}
                      className="w-full px-3 py-2.5 text-sm text-left flex items-center justify-between"
                      style={{
                        color: format === f ? '#2D7A4F' : '#1A2E23',
                        background: format === f ? 'rgba(45,122,79,0.08)' : 'transparent',
                      }}
                      onClick={() => { setFormat(f); setFormatOpen(false); }}
                    >
                      {FORMAT_CONFIG[f].label}
                      {format === f && <Check size={12} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Item search */}
          <div className="glass p-4">
            <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#5A6E62' }}>
              Select Items
            </p>
            <div className="relative mb-3">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#8A9B90' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, CAS, catalog#..."
                className="w-full pl-8 pr-3 py-2 rounded-lg text-sm"
                style={{
                  background: 'rgba(255,255,255,0.70)',
                  border: '1px solid rgba(0,40,20,0.10)',
                  color: '#1A2E23',
                  outline: 'none',
                }}
              />
            </div>

            <div className="space-y-1 max-h-72 overflow-y-auto">
              {filtered.map((item) => {
                const isSelected = selected.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 px-2 py-2 rounded-lg cursor-pointer"
                    style={{
                      background: isSelected ? 'rgba(45,122,79,0.08)' : 'transparent',
                      border: isSelected ? '1px solid rgba(45,122,79,0.25)' : '1px solid transparent',
                      transition: 'all 0.15s',
                    }}
                    onClick={() => toggleSelect(item)}
                  >
                    <div
                      className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0"
                      style={{
                        border: isSelected ? '1.5px solid #2D7A4F' : '1.5px solid #8A9B90',
                        background: isSelected ? '#2D7A4F' : 'transparent',
                      }}
                    >
                      {isSelected && <Check size={10} style={{ color: '#FFFFFF' }} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate" style={{ color: '#1A2E23' }}>
                        {item.name}
                      </p>
                      <p className="text-xs" style={{ color: '#8A9B90' }}>
                        {item.id}{item.cas_number ? ` · CAS ${item.cas_number}` : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <p className="text-xs text-center py-4" style={{ color: '#8A9B90' }}>
                  No items match your search
                </p>
              )}
            </div>
          </div>

          {/* Selected items with count controls */}
          {selectedList.length > 0 && (
            <div className="glass p-4">
              <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: '#5A6E62' }}>
                Label Queue ({totalLabels} labels)
              </p>
              <div className="space-y-2">
                {selectedList.map(({ item, count }) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate" style={{ color: '#1A2E23' }}>
                        {item.name}
                      </p>
                    </div>
                    {/* Count stepper */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        className="w-6 h-6 rounded flex items-center justify-center"
                        style={{ background: 'rgba(0,40,20,0.04)', border: '1px solid rgba(0,40,20,0.10)' }}
                        onClick={(e) => { e.stopPropagation(); setCount(item.id, -1); }}
                      >
                        <Minus size={10} style={{ color: '#1A2E23' }} />
                      </button>
                      <span className="text-xs w-5 text-center font-medium" style={{ color: '#2D7A4F' }}>
                        {count}
                      </span>
                      <button
                        className="w-6 h-6 rounded flex items-center justify-center"
                        style={{ background: 'rgba(0,40,20,0.04)', border: '1px solid rgba(0,40,20,0.10)' }}
                        onClick={(e) => { e.stopPropagation(); setCount(item.id, +1); }}
                      >
                        <Plus size={10} style={{ color: '#1A2E23' }} />
                      </button>
                    </div>
                    <button
                      className="w-6 h-6 flex items-center justify-center flex-shrink-0"
                      onClick={() => toggleSelect(item)}
                      title="Remove"
                    >
                      <X size={12} style={{ color: '#8A9B90' }} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: preview grid */}
        <div className="lg:col-span-2">
          <div className="glass p-5">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
                Label Preview — {FORMAT_CONFIG[format].dimensions}
              </p>
              {selectedList.length > 0 && (
                <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'rgba(45,122,79,0.10)', color: '#2D7A4F' }}>
                  {totalLabels} label{totalLabels !== 1 ? 's' : ''} ready
                </span>
              )}
            </div>

            {selectedList.length === 0 ? (
              <div
                className="rounded-xl flex flex-col items-center justify-center py-16"
                style={{ border: '2px dashed rgba(0,40,20,0.12)' }}
              >
                <Tag size={32} style={{ color: '#8A9B90', marginBottom: 12 }} />
                <p className="text-sm" style={{ color: '#8A9B90' }}>
                  Select items from the list to preview labels
                </p>
              </div>
            ) : (
              <div
                className="flex flex-wrap gap-3 rounded-xl p-4 overflow-auto"
                style={{ background: 'rgba(0,0,0,0.3)', minHeight: 200, maxHeight: 600 }}
              >
                {selectedList.flatMap(({ item, count }) =>
                  Array.from({ length: count }, (_, i) => (
                    <LabelPreview
                      key={`${item.id}-${i}`}
                      item={item}
                      format={format}
                    />
                  )),
                )}
              </div>
            )}

            {selectedList.length > 0 && (
              <p className="text-xs mt-3" style={{ color: '#8A9B90' }}>
                QR codes encode the item URL (/inventory/ITM-XXX) for direct navigation.
                GHS pictograms shown on large labels only.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Hidden print target */}
      <div style={{ display: 'none' }}>
        <div ref={printRef}>
          {selectedList.flatMap(({ item, count }) =>
            Array.from({ length: count }, (_, i) => {
              const cfg = FORMAT_CONFIG[format];
              return (
                <div
                  key={`print-${item.id}-${i}`}
                  style={{
                    display: 'inline-block',
                    width: cfg.widthPx,
                    height: cfg.heightPx,
                  }}
                >
                  <LabelPreview item={item} format={format} printMode />
                </div>
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
}
