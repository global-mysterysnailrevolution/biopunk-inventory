// ═══════════════════════════════════════════════
// BioPunk IMS — HazardBadge Component
// ═══════════════════════════════════════════════

import type { GHSPictogram } from '@shared/types/inventory';
import { cn } from '@app/lib/utils';

export type HazardBadgeSize = 'sm' | 'md' | 'lg';

export interface HazardBadgeProps {
  pictogram: GHSPictogram;
  size?: HazardBadgeSize;
  className?: string;
}

interface PictogramInfo {
  symbol: string;
  label: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
}

const pictogramMap: Record<GHSPictogram, PictogramInfo> = {
  explosive: {
    symbol: '\u{1F4A5}',
    label: 'EXP',
    colorClass: 'text-danger',
    bgClass: 'bg-danger/15',
    borderClass: 'border-danger/30',
  },
  flammable: {
    symbol: '\u{1F525}',
    label: 'FLM',
    colorClass: 'text-hazard-flammable',
    bgClass: 'bg-hazard-flammable/15',
    borderClass: 'border-hazard-flammable/30',
  },
  oxidizer: {
    symbol: '\u{1F4A8}',
    label: 'OXD',
    colorClass: 'text-hazard-oxidizer',
    bgClass: 'bg-hazard-oxidizer/15',
    borderClass: 'border-hazard-oxidizer/30',
  },
  'compressed-gas': {
    symbol: '\u{1FAD9}',
    label: 'GAS',
    colorClass: 'text-hazard-compressed',
    bgClass: 'bg-hazard-compressed/15',
    borderClass: 'border-hazard-compressed/30',
  },
  corrosive: {
    symbol: '\u{2622}\u{FE0F}',
    label: 'COR',
    colorClass: 'text-hazard-corrosive',
    bgClass: 'bg-hazard-corrosive/15',
    borderClass: 'border-hazard-corrosive/30',
  },
  toxic: {
    symbol: '\u{2620}\u{FE0F}',
    label: 'TOX',
    colorClass: 'text-hazard-toxic',
    bgClass: 'bg-hazard-toxic/15',
    borderClass: 'border-hazard-toxic/30',
  },
  irritant: {
    symbol: '\u{26A0}\u{FE0F}',
    label: 'IRR',
    colorClass: 'text-warn',
    bgClass: 'bg-warn/15',
    borderClass: 'border-warn/30',
  },
  'health-hazard': {
    symbol: '\u{1F3E5}',
    label: 'HLT',
    colorClass: 'text-danger',
    bgClass: 'bg-danger/15',
    borderClass: 'border-danger/30',
  },
  environment: {
    symbol: '\u{1F333}',
    label: 'ENV',
    colorClass: 'text-bio',
    bgClass: 'bg-bio/15',
    borderClass: 'border-bio/30',
  },
};

const sizeClasses: Record<HazardBadgeSize, { badge: string; symbol: string; label: string }> = {
  sm: { badge: 'px-1.5 py-0.5 gap-1', symbol: 'text-xs', label: 'text-[9px]' },
  md: { badge: 'px-2 py-1 gap-1.5', symbol: 'text-sm', label: 'text-[10px]' },
  lg: { badge: 'px-2.5 py-1.5 gap-2', symbol: 'text-base', label: 'text-xs' },
};

export function HazardBadge({
  pictogram,
  size = 'md',
  className,
}: HazardBadgeProps) {
  const info = pictogramMap[pictogram];
  const sizes = sizeClasses[size];

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border font-mono font-semibold',
        info.bgClass,
        info.borderClass,
        info.colorClass,
        sizes.badge,
        className
      )}
      title={pictogram}
    >
      <span className={sizes.symbol} role="img" aria-label={pictogram}>
        {info.symbol}
      </span>
      <span className={cn(sizes.label, 'uppercase tracking-wider')}>
        {info.label}
      </span>
    </span>
  );
}
