// =============================================
// BioPunk IMS -- Grid Cell Tooltip Component
// =============================================

import { StatusBadge } from '@app/components/ui/StatusBadge';
import type { BadgeStatus } from '@app/components/ui/StatusBadge';

export interface TooltipItem {
  id: string;
  name: string;
  cas_number?: string | null;
  quantity?: number;
  unit?: string;
  status: string;
  ghs_pictograms?: string[];
}

export interface GridCellTooltipProps {
  item: TooltipItem;
  /** Position above the cell (default) */
  placement?: 'top' | 'bottom';
}

function statusToBadge(status: string): { status: BadgeStatus; label: string } {
  switch (status) {
    case 'active':
      return { status: 'ok', label: 'Active' };
    case 'expired':
      return { status: 'danger', label: 'Expired' };
    case 'depleted':
      return { status: 'warn', label: 'Depleted' };
    case 'quarantined':
      return { status: 'danger', label: 'Quarantined' };
    default:
      return { status: 'info', label: status };
  }
}

export function GridCellTooltip({ item, placement = 'top' }: GridCellTooltipProps) {
  const badge = statusToBadge(item.status);

  return (
    <div
      className="absolute left-1/2 -translate-x-1/2 z-50 pointer-events-none"
      style={
        placement === 'top'
          ? { bottom: 'calc(100% + 8px)' }
          : { top: 'calc(100% + 8px)' }
      }
      role="tooltip"
    >
      {/* Card */}
      <div
        className="glass-static rounded-lg px-3 py-2.5 text-xs"
        style={{ minWidth: 180, maxWidth: 240 }}
      >
        {/* Name */}
        <p
          className="font-semibold truncate mb-1"
          style={{ color: '#1A2E23' }}
        >
          {item.name}
        </p>

        {/* CAS number */}
        {item.cas_number && (
          <p className="mb-1" style={{ color: '#8A9B90' }}>
            CAS: {item.cas_number}
          </p>
        )}

        {/* Quantity */}
        {item.quantity != null && item.unit && (
          <p className="mb-1.5" style={{ color: '#5A6E62' }}>
            {item.quantity} {item.unit}
          </p>
        )}

        {/* Status badge */}
        <div className="flex items-center justify-between">
          <StatusBadge status={badge.status} label={badge.label} size="sm" />
          <span
            className="italic"
            style={{ color: '#8A9B90' }}
          >
            Click to view
          </span>
        </div>
      </div>

      {/* Arrow */}
      {placement === 'top' && (
        <div
          className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0"
          style={{
            borderLeft: '5px solid transparent',
            borderRight: '5px solid transparent',
            borderTop: '5px solid rgba(0,40,20,0.08)',
          }}
          aria-hidden="true"
        />
      )}
      {placement === 'bottom' && (
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-full w-0 h-0"
          style={{
            borderLeft: '5px solid transparent',
            borderRight: '5px solid transparent',
            borderBottom: '5px solid rgba(0,40,20,0.08)',
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
