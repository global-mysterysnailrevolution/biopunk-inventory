// =============================================
// BioPunk IMS -- Location Tree Component
// =============================================

import { useState, useCallback } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Building,
  MapPin,
  Thermometer,
  Box,
  Layers,
  Grid3x3,
} from 'lucide-react';
import type { Location, LocationType } from '@shared/types/inventory';
import { cn } from '@app/lib/utils';

// ── Props ────────────────────────────────────

export interface LocationTreeProps {
  locations: Location[];
  selectedId: string | null;
  onSelect: (location: Location) => void;
}

// ── Icon Mapping ─────────────────────────────

function LocationIcon({ type, size = 16 }: { type: LocationType; size?: number }) {
  const props = { size, className: 'flex-shrink-0' };
  switch (type) {
    case 'building':
      return <Building {...props} />;
    case 'floor':
    case 'room':
      return <MapPin {...props} />;
    case 'unit':
      return <Thermometer {...props} />;
    case 'box':
      return <Box {...props} />;
    case 'shelf':
    case 'rack':
      return <Layers {...props} />;
    case 'zone':
      return <Grid3x3 {...props} />;
    case 'position':
      return <MapPin {...props} />;
    default:
      return <MapPin {...props} />;
  }
}

// ── Tree Node ────────────────────────────────

interface TreeNodeProps {
  location: Location;
  selectedId: string | null;
  onSelect: (location: Location) => void;
  level: number;
  defaultExpanded?: boolean;
}

function TreeNode({
  location,
  selectedId,
  onSelect,
  level,
  defaultExpanded = false,
}: TreeNodeProps) {
  const [expanded, setExpanded] = useState(
    defaultExpanded || level < 2
  );

  const hasChildren = location.children && location.children.length > 0;
  const isSelected = selectedId === location.id;

  const handleToggle = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (hasChildren) {
        setExpanded((prev) => !prev);
      }
    },
    [hasChildren]
  );

  const handleSelect = useCallback(() => {
    onSelect(location);
  }, [location, onSelect]);

  return (
    <div>
      {/* Node row */}
      <button
        type="button"
        onClick={handleSelect}
        className={cn(
          'w-full flex items-center gap-2 py-2 px-2 rounded-lg text-left',
          'transition-all duration-150',
          'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[rgba(45,122,79,0.40)]',
        )}
        style={{
          paddingLeft: `${level * 20 + 8}px`,
          borderLeft: isSelected
            ? '3px solid #2D7A4F'
            : '3px solid transparent',
          color: isSelected ? '#2D7A4F' : '#1A2E23',
          background: isSelected ? 'rgba(45,122,79,0.06)' : undefined,
        }}
        onMouseEnter={(e) => {
          if (!isSelected) {
            (e.currentTarget as HTMLElement).style.background = 'rgba(0,40,20,0.03)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isSelected) {
            (e.currentTarget as HTMLElement).style.background = '';
          }
        }}
      >
        {/* Expand/collapse chevron */}
        <span
          className={cn(
            'w-4 h-4 flex items-center justify-center flex-shrink-0 cursor-pointer',
            !hasChildren && 'invisible'
          )}
          onClick={handleToggle}
          style={{ color: '#8A9B90' }}
        >
          {hasChildren ? (
            expanded ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )
          ) : null}
        </span>

        {/* Icon */}
        <span
          style={{
            color: isSelected ? '#2D7A4F' : '#5A6E62',
          }}
        >
          <LocationIcon type={location.type} />
        </span>

        {/* Name */}
        <span className="flex-1 text-sm font-medium truncate">
          {location.name}
        </span>

        {/* Item count badge */}
        {location.item_count != null && location.item_count > 0 && (
          <span
            className="text-[10px] font-medium px-1.5 py-0.5 rounded-full flex-shrink-0"
            style={{
              background: 'rgba(45,122,79,0.10)',
              color: '#2D7A4F',
            }}
          >
            {location.item_count}
          </span>
        )}

        {/* Grid indicator */}
        {location.grid_rows && location.grid_cols && (
          <span
            className="text-[10px] font-mono px-1 py-0.5 rounded flex-shrink-0"
            style={{
              background: 'rgba(45,122,79,0.10)',
              color: '#2D7A4F',
            }}
          >
            {location.grid_rows}x{location.grid_cols}
          </span>
        )}
      </button>

      {/* Children */}
      {hasChildren && expanded && (
        <div>
          {location.children!.map((child) => (
            <TreeNode
              key={child.id}
              location={child}
              selectedId={selectedId}
              onSelect={onSelect}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Component ───────────────────────────

export function LocationTree({
  locations,
  selectedId,
  onSelect,
}: LocationTreeProps) {
  return (
    <div className="py-1">
      {locations.map((loc) => (
        <TreeNode
          key={loc.id}
          location={loc}
          selectedId={selectedId}
          onSelect={onSelect}
          level={0}
          defaultExpanded
        />
      ))}
    </div>
  );
}
