import { useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import {
  LayoutDashboard,
  Package,
  MapPin,
  ShoppingCart,
  BarChart3,
  Shield,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Trash2,
  Lock,
  ClipboardList,
  FileText,
} from 'lucide-react';

interface SideNavProps {
  collapsed: boolean;
  onToggle: () => void;
}

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  children?: { to: string; label: string; icon: React.ReactNode }[];
}

const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { to: '/inventory', label: 'Inventory', icon: <Package size={20} /> },
  { to: '/locations', label: 'Locations', icon: <MapPin size={20} /> },
  { to: '/procurement', label: 'Procurement', icon: <ShoppingCart size={20} /> },
  { to: '/analytics', label: 'Analytics', icon: <BarChart3 size={20} /> },
  {
    to: '/compliance',
    label: 'Compliance',
    icon: <Shield size={20} />,
    children: [
      { to: '/compliance', label: 'Hub', icon: <Shield size={16} /> },
      { to: '/compliance/waste', label: 'Waste', icon: <Trash2 size={16} /> },
      { to: '/compliance/controlled', label: 'Controlled', icon: <Lock size={16} /> },
      { to: '/compliance/audit', label: 'Audit', icon: <ClipboardList size={16} /> },
      { to: '/compliance/sds', label: 'SDS', icon: <FileText size={16} /> },
    ],
  },
  { to: '/settings', label: 'Settings', icon: <Settings size={20} /> },
];

export function SideNav({ collapsed, onToggle }: SideNavProps) {
  const [complianceOpen, setComplianceOpen] = useState(false);
  const location = useLocation();
  const isComplianceActive = location.pathname.startsWith('/compliance');

  return (
    <aside
      style={{ width: collapsed ? 64 : 240 }}
      className="h-screen flex flex-col transition-all duration-300 ease-in-out flex-shrink-0"
    >
      <div
        className="h-full flex flex-col border-r"
        style={{
          background: 'rgba(245, 247, 242, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderColor: 'rgba(0, 40, 20, 0.08)',
        }}
      >
        {/* Logo area */}
        <div
          className="flex items-center justify-between px-4 py-5 border-b"
          style={{ borderColor: 'rgba(0, 40, 20, 0.06)' }}
        >
          {!collapsed && (
            <div>
              <h1
                className="text-xl font-bold tracking-wider"
                style={{ color: '#2D7A4F' }}
              >
                BIOPUNK
              </h1>
              <span
                className="text-xs tracking-widest"
                style={{ color: '#8A9B90' }}
              >
                IMS
              </span>
            </div>
          )}
          {collapsed && (
            <span
              className="text-lg font-bold mx-auto"
              style={{ color: '#2D7A4F' }}
            >
              B
            </span>
          )}
          <button
            onClick={onToggle}
            className="p-1 rounded transition-colors"
            style={{ color: '#8A9B90' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(45,122,79,0.08)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <ul className="space-y-1 px-2">
            {navItems.map((item) => {
              if (item.children) {
                return (
                  <li key={item.label}>
                    <button
                      onClick={() => setComplianceOpen(!complianceOpen)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200"
                      style={{
                        color: isComplianceActive ? '#2D7A4F' : '#5A6E62',
                        background: isComplianceActive ? '#E8F5EC' : 'transparent',
                        borderLeft: isComplianceActive
                          ? '3px solid #2D7A4F'
                          : '3px solid transparent',
                      }}
                      title={collapsed ? item.label : undefined}
                    >
                      <span className="flex-shrink-0">{item.icon}</span>
                      {!collapsed && (
                        <>
                          <span className="flex-1 text-left text-sm font-medium">
                            {item.label}
                          </span>
                          {complianceOpen ? (
                            <ChevronUp size={14} />
                          ) : (
                            <ChevronDown size={14} />
                          )}
                        </>
                      )}
                    </button>
                    {!collapsed && complianceOpen && (
                      <ul className="ml-6 mt-1 space-y-0.5">
                        {item.children.map((child) => (
                          <li key={child.to}>
                            <NavLink
                              to={child.to}
                              end={child.to === '/compliance'}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200"
                              style={({ isActive }) => ({
                                color: isActive ? '#2D7A4F' : '#5A6E62',
                                background: isActive ? '#E8F5EC' : 'transparent',
                              })}
                            >
                              {child.icon}
                              <span>{child.label}</span>
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              }

              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200"
                    style={({ isActive }) => ({
                      color: isActive ? '#2D7A4F' : '#5A6E62',
                      background: isActive ? '#E8F5EC' : 'transparent',
                      borderLeft: isActive
                        ? '3px solid #2D7A4F'
                        : '3px solid transparent',
                    })}
                    title={collapsed ? item.label : undefined}
                  >
                    <span className="flex-shrink-0">{item.icon}</span>
                    {!collapsed && (
                      <span className="text-sm font-medium">{item.label}</span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div
            className="px-4 py-3 border-t"
            style={{ borderColor: 'rgba(0, 40, 20, 0.06)' }}
          >
            <p className="text-xs" style={{ color: '#8A9B90' }}>
              v1.0.0 &middot; Solarpunk Glass
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
