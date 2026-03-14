// ═══════════════════════════════════════════════
// BioPunk IMS — Utility Functions
// ═══════════════════════════════════════════════

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge class names with Tailwind conflict resolution.
 * Combines clsx (conditional classes) with tailwind-merge (deduplication).
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format a date string or Date object into a human-readable string.
 * Returns relative format for recent dates, absolute for older ones.
 */
export function formatDate(
  date: string | Date | null | undefined,
  options?: { relative?: boolean; includeTime?: boolean }
): string {
  if (!date) return '--';

  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '--';

  if (options?.relative) {
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  }

  const formatOpts: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(options?.includeTime && { hour: '2-digit', minute: '2-digit' }),
  };

  return d.toLocaleDateString('en-US', formatOpts);
}

/**
 * Format a number as currency (USD by default).
 */
export function formatCurrency(
  amount: number | null | undefined,
  currency: string = 'USD'
): string {
  if (amount == null) return '--';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format a quantity with its unit, handling precision appropriately.
 */
export function formatQuantity(
  quantity: number | null | undefined,
  unit?: string | null
): string {
  if (quantity == null) return '--';

  const formatted =
    quantity >= 1000
      ? new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(quantity)
      : quantity % 1 === 0
        ? quantity.toString()
        : quantity.toFixed(2);

  return unit ? `${formatted} ${unit}` : formatted;
}

/**
 * Generate a unique ID using crypto.randomUUID.
 */
export function generateId(): string {
  return crypto.randomUUID();
}
