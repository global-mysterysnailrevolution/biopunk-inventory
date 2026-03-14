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
      className="h-16 flex items-center justify-between px-6 border-b flex-shrink-0"
      style={{
        background: 'rgba(250, 251, 248, 0.85)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderColor: 'rgba(0, 40, 20, 0.07)',
      }}
    >
      {/* Left: Page title */}
      <h1
        className="text-lg font-semibold"
        style={{ color: '#1A2E23' }}
      >
        {title}
      </h1>

      {/* Center: Search */}
      <div className="flex-1 max-w-md mx-8">
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
          style={{
            background: 'rgba(255, 255, 255, 0.7)',
            border: '1px solid rgba(0, 40, 20, 0.08)',
          }}
        >
          <Search size={16} style={{ color: '#8A9B90' }} />
          <input
            type="text"
            placeholder="Search items, locations, CAS numbers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none"
            style={{ color: '#1A2E23' }}
          />
          <kbd
            className="hidden sm:inline-block text-xs px-1.5 py-0.5 rounded"
            style={{
              background: 'rgba(0, 40, 20, 0.04)',
              color: '#8A9B90',
              border: '1px solid rgba(0, 40, 20, 0.08)',
            }}
          >
            /
          </kbd>
        </div>
      </div>

      {/* Right: Notifications + Avatar */}
      <div className="flex items-center gap-4">
        {/* Notification bell */}
        <button
          className="relative p-2 rounded-lg transition-colors"
          style={{ color: '#5A6E62' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(45,122,79,0.06)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Bell size={20} />
          {notificationCount > 0 && (
            <span
              className="absolute -top-0.5 -right-0.5 flex items-center justify-center font-bold rounded-full"
              style={{
                background: '#DC2626',
                color: 'white',
                fontSize: '10px',
                minWidth: '18px',
                height: '18px',
              }}
            >
              {notificationCount}
            </span>
          )}
        </button>

        {/* User avatar */}
        <button
          className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
          style={{
            background: '#2D7A4F',
            color: '#FFFFFF',
          }}
        >
          <User size={16} />
        </button>
      </div>
    </header>
  );
}
