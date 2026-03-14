// ═══════════════════════════════════════════════
// BioPunk IMS — SearchBar Component
// ═══════════════════════════════════════════════

import { Search, ScanBarcode } from 'lucide-react';
import { cn } from '@app/lib/utils';

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** If provided, shows a barcode scan toggle button */
  onScan?: () => void;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search inventory...',
  onScan,
  className,
}: SearchBarProps) {
  return (
    <div className={cn('relative flex items-center', className)}>
      {/* Search icon */}
      <Search
        size={18}
        className="absolute left-3.5 pointer-events-none"
        style={{ color: '#8A9B90' }}
      />

      {/* Input */}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'w-full pl-10 py-2.5 rounded-xl',
          'bg-white/70 backdrop-blur-sm',
          'border',
          'text-sm placeholder:text-[#8A9B90]',
          'focus:outline-none',
          'transition-colors',
          onScan ? 'pr-12' : 'pr-4'
        )}
        style={{
          color: '#1A2E23',
          borderColor: 'rgba(0, 40, 20, 0.10)',
        }}
        onFocus={(e) => (e.currentTarget.style.borderColor = 'rgba(45,122,79,0.4)')}
        onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(0,40,20,0.10)')}
      />

      {/* Barcode scan button */}
      {onScan && (
        <button
          type="button"
          onClick={onScan}
          className="absolute right-2 p-1.5 rounded-lg transition-colors"
          style={{ color: '#8A9B90' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#2D7A4F';
            e.currentTarget.style.background = '#E8F5EC';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#8A9B90';
            e.currentTarget.style.background = 'transparent';
          }}
          title="Scan barcode"
          aria-label="Scan barcode"
        >
          <ScanBarcode size={18} />
        </button>
      )}
    </div>
  );
}
