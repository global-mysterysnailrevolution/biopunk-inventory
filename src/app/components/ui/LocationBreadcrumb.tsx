// ═══════════════════════════════════════════════
// BioPunk IMS — LocationBreadcrumb Component
// ═══════════════════════════════════════════════

import { ChevronRight, MapPin } from 'lucide-react';
import type { Location } from '@shared/types/inventory';
import { cn } from '@app/lib/utils';

export interface BreadcrumbSegment {
  label: string;
  id?: string;
}

export interface LocationBreadcrumbProps {
  /** Path as string array or Location objects */
  path: string[] | Location[];
  /** Callback when a segment is clicked, receives the segment index */
  onNavigate?: (index: number, segment: BreadcrumbSegment) => void;
  className?: string;
}

function toSegments(path: string[] | Location[]): BreadcrumbSegment[] {
  if (path.length === 0) return [];
  if (typeof path[0] === 'string') {
    return (path as string[]).map((label) => ({ label }));
  }
  return (path as Location[]).map((loc) => ({ label: loc.name, id: loc.id }));
}

export function LocationBreadcrumb({
  path,
  onNavigate,
  className,
}: LocationBreadcrumbProps) {
  const segments = toSegments(path);

  if (segments.length === 0) {
    return (
      <span className={cn('text-sm italic', className)} style={{ color: '#8A9B90' }}>
        No location assigned
      </span>
    );
  }

  return (
    <nav
      className={cn('flex items-center gap-1 text-sm flex-wrap', className)}
      aria-label="Location breadcrumb"
    >
      <MapPin size={14} className="flex-shrink-0" style={{ color: '#2D7A4F' }} />

      {segments.map((segment, index) => {
        const isLast = index === segments.length - 1;
        const isClickable = !!onNavigate;

        return (
          <span key={index} className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={
                isClickable
                  ? () => onNavigate(index, segment)
                  : undefined
              }
              disabled={!isClickable}
              className={cn(
                'transition-colors',
                isClickable
                  ? 'cursor-pointer focus-visible:outline-none focus-visible:underline'
                  : 'cursor-default',
              )}
              style={{
                color: isLast ? '#1A2E23' : '#5A6E62',
                fontWeight: isLast ? 500 : 400,
              }}
              onMouseEnter={(e) => {
                if (isClickable) e.currentTarget.style.color = '#2D7A4F';
              }}
              onMouseLeave={(e) => {
                if (isClickable) e.currentTarget.style.color = isLast ? '#1A2E23' : '#5A6E62';
              }}
            >
              {segment.label}
            </button>

            {!isLast && (
              <ChevronRight
                size={12}
                className="flex-shrink-0"
                style={{ color: 'rgba(45, 122, 79, 0.4)' }}
              />
            )}
          </span>
        );
      })}
    </nav>
  );
}
