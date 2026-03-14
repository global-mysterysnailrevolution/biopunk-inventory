// ═══════════════════════════════════════════════
// BioPunk IMS — GlassCard Component
// ═══════════════════════════════════════════════

import type { ReactNode, MouseEvent } from 'react';
import { cn } from '@app/lib/utils';

export interface GlassCardProps {
  children: ReactNode;
  className?: string;
  /** Enable hover effects (default: true) */
  hoverable?: boolean;
  /** Padding class (default: 'p-6') */
  padding?: string;
  /** Click handler — makes the card interactive */
  onClick?: (e: MouseEvent<HTMLDivElement>) => void;
}

export function GlassCard({
  children,
  className,
  hoverable = true,
  padding = 'p-6',
  onClick,
}: GlassCardProps) {
  const isClickable = !!onClick;

  return (
    <div
      className={cn(
        hoverable ? 'glass' : 'glass-static',
        padding,
        'transition-all duration-200',
        isClickable && 'cursor-pointer',
        className
      )}
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.(e as unknown as MouseEvent<HTMLDivElement>);
              }
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}
