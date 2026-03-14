// ═══════════════════════════════════════════════
// BioPunk IMS — PrimaryButton Component
// (file kept as BrassButton.tsx for import compat)
// ═══════════════════════════════════════════════

import type { ReactNode, ButtonHTMLAttributes } from 'react';
import { Loader2, type LucideIcon } from 'lucide-react';
import { cn } from '@app/lib/utils';

export type ButtonVariant = 'brass' | 'glass' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface BrassButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: LucideIcon;
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2.5',
};

const iconSizes: Record<ButtonSize, number> = {
  sm: 14,
  md: 16,
  lg: 18,
};

const variantClasses: Record<ButtonVariant, string> = {
  brass: 'btn-brass',
  glass: 'btn-glass',
  danger: [
    'bg-red-50 text-red-600 border border-red-200',
    'hover:bg-red-100 hover:border-red-300',
    'active:bg-red-200',
  ].join(' '),
  ghost: [
    'bg-transparent border border-transparent',
    'hover:bg-black/5',
    'active:bg-black/8',
  ].join(' '),
};

export function BrassButton({
  children,
  variant = 'brass',
  size = 'md',
  disabled = false,
  loading = false,
  icon: Icon,
  className,
  ...rest
}: BrassButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-medium rounded-xl',
        'transition-all duration-200',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf/50',
        sizeClasses[size],
        variantClasses[variant],
        isDisabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        className
      )}
      disabled={isDisabled}
      {...rest}
    >
      {loading ? (
        <Loader2 size={iconSizes[size]} className="animate-spin" />
      ) : Icon ? (
        <Icon size={iconSizes[size]} />
      ) : null}
      {children}
    </button>
  );
}

// Alias for new code
export const PrimaryButton = BrassButton;
