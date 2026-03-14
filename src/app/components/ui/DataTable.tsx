// ═══════════════════════════════════════════════
// BioPunk IMS — DataTable Component (Generic)
// ═══════════════════════════════════════════════

import { useState, useMemo, useCallback, type ReactNode } from 'react';
import { ArrowUp, ArrowDown, ArrowUpDown, Search, Inbox } from 'lucide-react';
import { cn } from '@app/lib/utils';

// ── Types ──

export interface Column<T> {
  /** Property key on T (or arbitrary string if using render) */
  key: string;
  /** Column header text */
  header: string;
  /** Custom render function for the cell */
  render?: (row: T, index: number) => ReactNode;
  /** Allow sorting on this column (default: false) */
  sortable?: boolean;
  /** CSS width (e.g., '120px', '20%') */
  width?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  /** Callback when a row is clicked */
  onRowClick?: (row: T, index: number) => void;
  /** Enable the search bar (default: false) */
  searchable?: boolean;
  /** Message when data is empty */
  emptyMessage?: string;
  /** Additional class for the wrapper */
  className?: string;
}

type SortDirection = 'asc' | 'desc';

interface SortState {
  key: string;
  direction: SortDirection;
}

// ── Helpers ──

function getNestedValue(obj: unknown, key: string): unknown {
  if (obj == null || typeof obj !== 'object') return undefined;
  const record = obj as Record<string, unknown>;
  if (key in record) return record[key];
  return key.split('.').reduce<unknown>((acc, part) => {
    if (acc == null || typeof acc !== 'object') return undefined;
    return (acc as Record<string, unknown>)[part];
  }, obj);
}

function stringifyValue(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(stringifyValue).join(' ');
  return JSON.stringify(value);
}

// ── Component ──

export function DataTable<T>({
  data,
  columns,
  onRowClick,
  searchable = false,
  emptyMessage = 'No data found',
  className,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState | null>(null);
  const [search, setSearch] = useState('');

  const handleSort = useCallback((key: string) => {
    setSort((prev) => {
      if (prev?.key === key) {
        return prev.direction === 'asc'
          ? { key, direction: 'desc' }
          : null;
      }
      return { key, direction: 'asc' };
    });
  }, []);

  const processedData = useMemo(() => {
    let result = [...data];

    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter((row) =>
        columns.some((col) => {
          const val = getNestedValue(row, col.key);
          return stringifyValue(val).toLowerCase().includes(query);
        })
      );
    }

    if (sort) {
      result.sort((a, b) => {
        const aVal = getNestedValue(a, sort.key);
        const bVal = getNestedValue(b, sort.key);

        if (aVal == null && bVal == null) return 0;
        if (aVal == null) return 1;
        if (bVal == null) return -1;

        let comparison = 0;
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          comparison = aVal - bVal;
        } else {
          comparison = String(aVal).localeCompare(String(bVal));
        }

        return sort.direction === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }, [data, columns, search, sort]);

  const SortIcon = ({ columnKey }: { columnKey: string }) => {
    if (sort?.key !== columnKey) {
      return <ArrowUpDown size={12} style={{ color: '#8A9B90' }} className="ml-1" />;
    }
    return sort.direction === 'asc' ? (
      <ArrowUp size={12} style={{ color: '#2D7A4F' }} className="ml-1" />
    ) : (
      <ArrowDown size={12} style={{ color: '#2D7A4F' }} className="ml-1" />
    );
  };

  return (
    <div className={cn('glass-static rounded-xl overflow-hidden', className)}>
      {/* Search bar */}
      {searchable && (
        <div
          className="p-4 border-b"
          style={{ borderColor: 'rgba(0, 40, 20, 0.06)' }}
        >
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: '#5A6E62' }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className={cn(
                'w-full pl-9 pr-4 py-2 rounded-lg text-sm',
                'placeholder:text-[#8A9B90]',
                'focus:outline-none',
                'transition-colors'
              )}
              style={{
                background: 'rgba(255,255,255,0.7)',
                border: '1px solid rgba(0,40,20,0.10)',
                color: '#1A2E23',
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = 'rgba(45,122,79,0.4)')}
              onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(0,40,20,0.10)')}
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="glass-table w-full text-left">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={col.width ? { width: col.width } : undefined}
                  className={cn(
                    col.sortable && 'cursor-pointer select-none'
                  )}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                >
                  <span className="inline-flex items-center">
                    {col.header}
                    {col.sortable && <SortIcon columnKey={col.key} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {processedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="text-center py-12"
                >
                  <div className="flex flex-col items-center gap-2" style={{ color: '#5A6E62' }}>
                    <Inbox size={32} style={{ color: '#8A9B90' }} />
                    <span className="text-sm">{emptyMessage}</span>
                  </div>
                </td>
              </tr>
            ) : (
              processedData.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className={cn(
                    onRowClick && 'cursor-pointer',
                    'transition-colors'
                  )}
                  onClick={onRowClick ? () => onRowClick(row, rowIndex) : undefined}
                >
                  {columns.map((col) => (
                    <td key={col.key} className="text-sm" style={{ color: '#1A2E23' }}>
                      {col.render
                        ? col.render(row, rowIndex)
                        : stringifyValue(getNestedValue(row, col.key))}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
