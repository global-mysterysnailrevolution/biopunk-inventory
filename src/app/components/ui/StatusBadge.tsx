// ═══════════════════════════════════════════════
// BioPunk IMS — StatusBadge Component
// ═══════════════════════════════════════════════

import { cn } from '@app/lib/utils';

export type BadgeStatus = 'ok' | 'warn' | 'danger' | 'info';
export type BadgeSize = 'sm' | 'md';

export interface StatusBadgeProps {
  status: BadgeStatus;
  label: string;
  size?: BadgeSize;
  className?: string;
}

const badgeClasses: Record<BadgeStatus, string> = {
  ok: 'badge-ok',
  warn: 'badge-warn',
  danger: 'badge-danger',
  info: 'badge-info',
};

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-2.5 py-1 text-xs',
};

export function StatusBadge({
  status,
  label,
  size = 'md',
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium leading-none whitespace-nowrap',
        badgeClasses[status],
        sizeClasses[size],
        className
      )}
    >
      {label}
    </span>
  );
}
