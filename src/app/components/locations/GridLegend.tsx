// =============================================
// BioPunk IMS -- Freezer Grid Legend Component
// =============================================

interface LegendEntry {
  label: string;
  background: string;
  border: string;
  dashed?: boolean;
}

const LEGEND_ENTRIES: LegendEntry[] = [
  {
    label: 'Empty',
    background: 'rgba(0,40,20,0.02)',
    border: 'rgba(0,40,20,0.12)',
    dashed: true,
  },
  {
    label: 'Occupied',
    background: 'rgba(0,40,20,0.04)',
    border: 'rgba(45,122,79,0.4)',
  },
  {
    label: 'Hazardous',
    background: 'rgba(248, 113, 113, 0.12)',
    border: 'rgba(248, 113, 113, 0.5)',
  },
  {
    label: 'Selected',
    background: 'rgba(45,122,79,0.10)',
    border: 'rgba(45,122,79,0.7)',
  },
];

export interface GridLegendProps {
  className?: string;
}

export function GridLegend({ className }: GridLegendProps) {
  return (
    <div
      className={`flex flex-wrap items-center gap-4 ${className ?? ''}`}
      aria-label="Grid legend"
    >
      {LEGEND_ENTRIES.map((entry) => (
        <div key={entry.label} className="flex items-center gap-2">
          <span
            className="w-4 h-4 rounded-sm flex-shrink-0"
            style={{
              background: entry.background,
              border: `1px ${entry.dashed ? 'dashed' : 'solid'} ${entry.border}`,
            }}
            aria-hidden="true"
          />
          <span className="text-xs" style={{ color: '#5A6E62' }}>
            {entry.label}
          </span>
        </div>
      ))}
    </div>
  );
}
