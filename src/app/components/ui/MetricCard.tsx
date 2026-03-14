// ═══════════════════════════════════════════════
// BioPunk IMS — MetricCard Component
// ═══════════════════════════════════════════════

import { TrendingUp, TrendingDown, Minus, type LucideIcon } from 'lucide-react';
import { cn } from '@app/lib/utils';
import { GlassCard } from './GlassCard';

export type Trend = 'up' | 'down' | 'flat';

export interface MetricCardProps {
  title: string;
  value: string | number;
  /** Percentage change (e.g., +12.5 or -3.2) */
  change?: number;
  icon: LucideIcon;
  trend?: Trend;
  className?: string;
}

const trendConfig: Record<Trend, { icon: LucideIcon; color: string }> = {
  up: { icon: TrendingUp, color: 'text-green-600' },
  down: { icon: TrendingDown, color: 'text-red-500' },
  flat: { icon: Minus, color: 'text-[#9B8E7E]' },
};

export function MetricCard({
  title,
  value,
  change,
  icon: Icon,
  trend = 'flat',
  className,
}: MetricCardProps) {
  const trendInfo = trendConfig[trend];
  const TrendIcon = trendInfo.icon;

  return (
    <GlassCard className={cn('flex items-start gap-4', className)} hoverable={false}>
      {/* Icon in brass-tinted circle */}
      <div
        className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl"
        style={{
          background: 'linear-gradient(135deg, rgba(212,168,67,0.12), rgba(184,134,11,0.08))',
          border: '1px solid rgba(184,134,11,0.1)',
        }}
      >
        <Icon size={22} style={{ color: '#B8860B' }} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p
          className="text-xs font-medium uppercase tracking-wide truncate"
          style={{ color: '#6B5D4F' }}
        >
          {title}
        </p>
        <p
          className="text-2xl font-bold mt-1 leading-tight"
          style={{ color: '#2C2418' }}
        >
          {value}
        </p>

        {change != null && (
          <div className="flex items-center gap-1 mt-1.5">
            <TrendIcon size={14} className={trendInfo.color} />
            <span className={cn('text-xs font-medium', trendInfo.color)}>
              {change > 0 ? '+' : ''}
              {change.toFixed(1)}%
            </span>
          </div>
        )}
      </div>
    </GlassCard>
  );
}
