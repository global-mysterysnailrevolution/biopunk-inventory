import { useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { SideNav } from './SideNav';
import { TopBar } from './TopBar';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/inventory': 'Inventory',
  '/locations': 'Locations',
  '/procurement': 'Procurement',
  '/analytics': 'Spend Analytics',
  '/compliance': 'Compliance Hub',
  '/compliance/waste': 'Waste Management',
  '/compliance/controlled': 'Controlled Substances',
  '/compliance/audit': 'Audit Trail',
  '/compliance/sds': 'SDS Library',
  '/settings': 'Settings',
};

export function AppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();

  const title =
    pageTitles[location.pathname] ??
    location.pathname
      .split('/')
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(' / ');

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: '#FAFBF8' }}
    >
      <SideNav
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title={title} />
        <main
          className="flex-1 overflow-y-auto p-6"
          style={{ background: 'transparent' }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
