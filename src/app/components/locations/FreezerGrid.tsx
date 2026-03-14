// =============================================
// BioPunk IMS -- Freezer Grid Editor Component
// =============================================

import { useState, useMemo } from 'react';
import { cn } from '@app/lib/utils';
import { GridCellTooltip } from './GridCellTooltip';
import { GridLegend } from './GridLegend';

// ── Types ────────────────────────────────────

/** Minimal grid item shape consumed by FreezerGrid */
export interface FreezerGridItem {
  id: string;
  name: string;
  grid_position: string;
  status: string;
  ghs_pictograms: string[];
  // Optional enrichment used by tooltip
  cas_number?: string | null;
  quantity?: number;
  unit?: string;
}

/**
 * Legacy alias kept so LocationGridPage (which exports GridItem separately)
 * can still import the same type name from this file.
 */
export interface GridItem {
  id: string;
  name: string;
  grid_position: string | null;
  quantity: number;
  unit: string;
  status: 'active' | 'depleted' | 'expired' | 'quarantined' | 'disposed';
  expiration_date: string | null;
}

export interface FreezerGridProps {
  rows: number;
  cols: number;
  locationId: string;
  items: FreezerGridItem[];
  onCellClick?: (position: string, item?: FreezerGridItem) => void;
  onDrop?: (itemId: string, position: string) => void;
}

// ── Helpers ──────────────────────────────────

/**
 * Convert 0-based column index to letter label: 0→A, 25→Z, 26→AA, …
 */
function colLabel(index: number): string {
  let label = '';
  let n = index;
  while (n >= 0) {
    label = String.fromCharCode(65 + (n % 26)) + label;
    n = Math.floor(n / 26) - 1;
  }
  return label;
}

type CellVariant = 'empty' | 'occupied' | 'hazardous' | 'selected';

function getCellVariant(
  item: FreezerGridItem | undefined,
  isSelected: boolean
): CellVariant {
  if (isSelected) return 'selected';
  if (!item) return 'empty';
  if (item.ghs_pictograms && item.ghs_pictograms.length > 0) return 'hazardous';
  return 'occupied';
}

function getCellStyle(variant: CellVariant): React.CSSProperties {
  switch (variant) {
    case 'empty':
      return {
        background: 'rgba(0,40,20,0.02)',
        borderColor: 'rgba(0,40,20,0.12)',
        borderStyle: 'dashed',
      };
    case 'occupied':
      return {
        background: 'rgba(0,40,20,0.04)',
        borderColor: 'rgba(45,122,79,0.4)',
        borderStyle: 'solid',
        boxShadow: 'inset 0 0 6px rgba(45,122,79,0.06)',
      };
    case 'hazardous':
      return {
        background: 'rgba(248, 113, 113, 0.12)',
        borderColor: 'rgba(248, 113, 113, 0.5)',
        borderStyle: 'solid',
        boxShadow: 'inset 0 0 6px rgba(248, 113, 113, 0.1)',
      };
    case 'selected':
      return {
        background: 'rgba(45,122,79,0.10)',
        borderColor: 'rgba(45,122,79,0.7)',
        borderStyle: 'solid',
        boxShadow:
          '0 0 0 2px rgba(45,122,79,0.25), 0 0 12px rgba(45,122,79,0.15), inset 0 0 8px rgba(45,122,79,0.06)',
      };
  }
}

// ── Main Component ───────────────────────────

export function FreezerGrid({
  rows,
  cols,
  items,
  onCellClick,
  onDrop,
}: FreezerGridProps) {
  const [hoveredPosition, setHoveredPosition] = useState<string | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<string | null>(null);

  // Build position → item lookup
  const itemMap = useMemo(() => {
    const map = new Map<string, FreezerGridItem>();
    for (const item of items) {
      if (item.grid_position) {
        map.set(item.grid_position, item);
      }
    }
    return map;
  }, [items]);

  // Stats
  const total = rows * cols;
  const occupied = items.filter((i) => i.grid_position).length;
  const hazardous = items.filter(
    (i) => i.grid_position && i.ghs_pictograms && i.ghs_pictograms.length > 0
  ).length;
  const pct = total > 0 ? Math.round((occupied / total) * 100) : 0;

  const colLabels = Array.from({ length: cols }, (_, i) => colLabel(i));

  const handleCellClick = (position: string) => {
    setSelectedPosition(position === selectedPosition ? null : position);
    const item = itemMap.get(position);
    onCellClick?.(position, item);
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (onDrop) e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, position: string) => {
    if (!onDrop) return;
    e.preventDefault();
    const itemId = e.dataTransfer.getData('text/plain');
    if (itemId) onDrop(itemId, position);
  };

  return (
    <div className="glass-static p-5 flex flex-col gap-4">
      {/* Header with occupancy stat */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h3
            className="text-sm font-semibold uppercase tracking-wider"
            style={{ color: '#5A6E62' }}
          >
            Grid Layout
          </h3>
          <p className="text-xs mt-0.5" style={{ color: '#8A9B90' }}>
            {rows} &times; {cols} &middot;{' '}
            <span style={{ color: '#2D7A4F' }}>
              {occupied}/{total} positions filled ({pct}%)
            </span>
            {hazardous > 0 && (
              <span style={{ color: '#DC2626' }}>
                {' '}&middot; {hazardous} hazardous
              </span>
            )}
          </p>
        </div>
        {selectedPosition && (
          <span
            className="text-sm font-mono px-2.5 py-1 rounded-md"
            style={{
              background: 'rgba(45,122,79,0.10)',
              color: '#2D7A4F',
            }}
          >
            {selectedPosition}
          </span>
        )}
      </div>

      {/* Grid */}
      <div className="overflow-auto">
        <div className="inline-block select-none">
          {/* Column headers (1, 2, 3, …) */}
          <div className="flex">
            <div className="w-8 h-8 flex-shrink-0" aria-hidden="true" />
            {colLabels.map((_, ci) => (
              <div
                key={ci}
                className="w-10 h-8 flex items-center justify-center text-xs font-mono font-medium flex-shrink-0"
                style={{ color: '#5A6E62' }}
                aria-label={`Column ${ci + 1}`}
              >
                {ci + 1}
              </div>
            ))}
          </div>

          {/* Rows: row label = A, B, C, … */}
          {Array.from({ length: rows }, (_, rowIdx) => {
            const rowLetter = colLabel(rowIdx);
            return (
              <div key={rowLetter} className="flex">
                {/* Row header */}
                <div
                  className="w-8 h-10 flex items-center justify-center text-xs font-mono font-medium flex-shrink-0"
                  style={{ color: '#5A6E62' }}
                  aria-label={`Row ${rowLetter}`}
                >
                  {rowLetter}
                </div>

                {/* Cells */}
                {colLabels.map((_, ci) => {
                  const position = `${rowLetter}${ci + 1}`;
                  const item = itemMap.get(position);
                  const isSelected = selectedPosition === position;
                  const isHovered = hoveredPosition === position;
                  const variant = getCellVariant(item, isSelected);

                  return (
                    <div
                      key={position}
                      className="relative w-10 h-10 flex-shrink-0 p-0.5"
                    >
                      <button
                        type="button"
                        className={cn(
                          'w-full h-full rounded-sm border cursor-pointer',
                          'transition-all duration-150',
                          'hover:brightness-95 hover:scale-105',
                          'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#2D7A4F]',
                        )}
                        style={getCellStyle(variant)}
                        onClick={() => handleCellClick(position)}
                        onMouseEnter={() => setHoveredPosition(position)}
                        onMouseLeave={() => setHoveredPosition(null)}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, position)}
                        aria-label={
                          item
                            ? `${position}: ${item.name}${item.ghs_pictograms?.length ? ' (hazardous)' : ''}`
                            : `${position}: Empty cell`
                        }
                        aria-pressed={isSelected}
                      >
                        {/* Content dot for occupied cells */}
                        {item && (
                          <span
                            className="block w-2 h-2 rounded-full mx-auto"
                            style={{
                              background:
                                item.ghs_pictograms?.length
                                  ? '#DC2626'
                                  : '#2D7A4F',
                            }}
                            aria-hidden="true"
                          />
                        )}
                      </button>

                      {/* Hover tooltip */}
                      {isHovered && item && (
                        <GridCellTooltip item={item} placement="top" />
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend + stats */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t"
        style={{ borderColor: 'rgba(0,40,20,0.06)' }}
      >
        <GridLegend />
        <span className="text-xs" style={{ color: '#8A9B90' }}>
          {occupied}/{total} positions filled ({pct}%)
        </span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Legacy adapter: wraps new FreezerGrid using the old Location-based props
// so LocationGridPage can continue to work without changes.
// ─────────────────────────────────────────────

import type { Location } from '@shared/types/inventory';

export interface LegacyFreezerGridProps {
  location: Location;
  items: GridItem[];
  onCellClick: (position: string) => void;
  onItemDrop?: (itemId: string, position: string) => void;
}

/** @deprecated Use FreezerGrid directly. */
export function LegacyFreezerGrid({
  location,
  items,
  onCellClick,
  onItemDrop,
}: LegacyFreezerGridProps) {
  const adapted: FreezerGridItem[] = items.map((it) => ({
    id: it.id,
    name: it.name,
    grid_position: it.grid_position ?? '',
    status: it.status,
    ghs_pictograms: [],
    quantity: it.quantity,
    unit: it.unit,
  }));

  return (
    <FreezerGrid
      rows={location.grid_rows ?? 9}
      cols={location.grid_cols ?? 9}
      locationId={location.id}
      items={adapted.filter((i) => i.grid_position)}
      onCellClick={(pos, item) => onCellClick(pos)}
      onDrop={onItemDrop}
    />
  );
}
