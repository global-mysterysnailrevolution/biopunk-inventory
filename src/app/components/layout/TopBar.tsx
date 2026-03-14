import { Bell, Search, User } from 'lucide-react';
import { useState } from 'react';

interface TopBarProps {
  title: string;
}

export function TopBar({ title }: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const notificationCount = 3;

  return (
    <header
      className="h-14 flex items-center justify-between px-6 flex-shrink-0"
      style={{
        background: 'rgba(255, 255, 255, 0.4)',
        backdropFilter: 'blur(16px) saturate(120%)',
        WebkitBackdropFilter: 'blur(16px) saturate(120%)',
        borderBottom: '1px solid rgba(180, 160, 120, 0.12)',
        boxShadow: '0 1px 3px rgba(120, 100, 60, 0.03)',
      }}
    >
      {/* Page title */}
      <h1 className="text-base font-semibold" style={{ color: '#2C2418' }}>
        {title}
      </h1>

      {/* Search */}
      <div className="flex-1 max-w-md mx-8">
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-input"
        >
          <Search size={15} style={{ color: '#9B8E7E' }} />
          <input
            type="text"
            placeholder="Search items, CAS numbers, locations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: '#2C2418' }}
          />
          <kbd
            className="hidden sm:inline-block text-[10px] px-1.5 py-0.5 rounded font-mono"
            style={{
              background: 'rgba(180, 160, 120, 0.08)',
              color: '#9B8E7E',
              border: '1px solid rgba(180, 160, 120, 0.15)',
            }}
          >
            /
          </kbd>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <button
          className="relative p-2 rounded-xl transition-colors"
          style={{ color: '#6B5D4F' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(184,134,11,0.06)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Bell size={18} />
          {notificationCount > 0 && (
            <span
              className="absolute -top-0.5 -right-0.5 flex items-center justify-center font-bold rounded-full"
              style={{
                background: 'linear-gradient(135deg, #D4A843, #B8860B)',
                color: 'white',
                fontSize: '9px',
                minWidth: '16px',
                height: '16px',
                boxShadow: '0 2px 6px rgba(184,134,11,0.3)',
              }}
            >
              {notificationCount}
            </span>
          )}
        </button>

        <button
          className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
          style={{
            background: 'linear-gradient(135deg, #D4A843, #B8860B)',
            color: '#FFFFFF',
            boxShadow: '0 2px 8px rgba(184,134,11,0.25)',
          }}
        >
          <User size={14} />
        </button>
      </div>
    </header>
  );
}
