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
  FileSpreadsheet,
  ScanBarcode,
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
      { to: '/compliance/reports', label: 'Reports', icon: <FileSpreadsheet size={16} /> },
    ],
  },
  { to: '/inventory/scan', label: 'Scanner', icon: <ScanBarcode size={20} /> },
  { to: '/settings', label: 'Settings', icon: <Settings size={20} /> },
];

export function SideNav({ collapsed, onToggle }: SideNavProps) {
  const [complianceOpen, setComplianceOpen] = useState(false);
  const location = useLocation();
  const isComplianceActive = location.pathname.startsWith('/compliance');

  return (
    <aside
      style={{ width: collapsed ? 64 : 248 }}
      className="h-screen flex flex-col transition-all duration-300 ease-in-out flex-shrink-0"
    >
      <div
        className="h-full flex flex-col"
        style={{
          background: 'rgba(255, 255, 255, 0.35)',
          backdropFilter: 'blur(24px) saturate(120%)',
          WebkitBackdropFilter: 'blur(24px) saturate(120%)',
          borderRight: '1px solid rgba(180, 160, 120, 0.15)',
          boxShadow: 'inset -1px 0 0 rgba(255,255,255,0.5)',
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center justify-between px-4 py-5"
          style={{ borderBottom: '1px solid rgba(180, 160, 120, 0.12)' }}
        >
          {!collapsed && (
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
                style={{
                  background: 'linear-gradient(135deg, #D4A843, #B8860B)',
                  color: '#fff',
                  boxShadow: '0 2px 8px rgba(184,134,11,0.25)',
                }}
              >
                B
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-wide" style={{ color: '#2C2418' }}>
                  BIOPUNK
                </h1>
                <span className="text-[10px] tracking-[0.2em] font-medium" style={{ color: '#B8860B' }}>
                  INVENTORY
                </span>
              </div>
            </div>
          )}
          {collapsed && (
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold mx-auto"
              style={{
                background: 'linear-gradient(135deg, #D4A843, #B8860B)',
                color: '#fff',
                boxShadow: '0 2px 8px rgba(184,134,11,0.25)',
              }}
            >
              B
            </div>
          )}
          {!collapsed && (
            <button
              onClick={onToggle}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: '#9B8E7E' }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(184,134,11,0.08)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
            >
              <ChevronLeft size={14} />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            onClick={onToggle}
            className="mx-auto mt-3 p-1.5 rounded-lg transition-colors"
            style={{ color: '#9B8E7E' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(184,134,11,0.08)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <ChevronRight size={14} />
          </button>
        )}

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto">
          <ul className="space-y-0.5 px-2">
            {navItems.map((item) => {
              if (item.children) {
                return (
                  <li key={item.label}>
                    <button
                      onClick={() => setComplianceOpen(!complianceOpen)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200"
                      style={{
                        color: isComplianceActive ? '#B8860B' : '#6B5D4F',
                        background: isComplianceActive ? 'rgba(184, 134, 11, 0.08)' : 'transparent',
                      }}
                      onMouseEnter={(e) => { if (!isComplianceActive) e.currentTarget.style.background = 'rgba(184, 134, 11, 0.05)'; }}
                      onMouseLeave={(e) => { if (!isComplianceActive) e.currentTarget.style.background = 'transparent'; }}
                      title={collapsed ? item.label : undefined}
                    >
                      <span className="flex-shrink-0">{item.icon}</span>
                      {!collapsed && (
                        <>
                          <span className="flex-1 text-left text-sm font-medium">{item.label}</span>
                          {complianceOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </>
                      )}
                    </button>
                    {!collapsed && complianceOpen && (
                      <ul className="ml-5 mt-1 space-y-0.5 border-l" style={{ borderColor: 'rgba(184,134,11,0.12)' }}>
                        {item.children.map((child) => (
                          <li key={child.to}>
                            <NavLink
                              to={child.to}
                              end={child.to === '/compliance'}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200"
                              style={({ isActive }) => ({
                                color: isActive ? '#B8860B' : '#6B5D4F',
                                background: isActive ? 'rgba(184, 134, 11, 0.08)' : 'transparent',
                                fontWeight: isActive ? 500 : 400,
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
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200"
                    style={({ isActive }) => ({
                      color: isActive ? '#B8860B' : '#6B5D4F',
                      background: isActive ? 'rgba(184, 134, 11, 0.08)' : 'transparent',
                      fontWeight: isActive ? 500 : 400,
                      boxShadow: isActive ? 'inset 3px 0 0 #B8860B' : 'none',
                    })}
                    title={collapsed ? item.label : undefined}
                  >
                    <span className="flex-shrink-0">{item.icon}</span>
                    {!collapsed && <span className="text-sm">{item.label}</span>}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="px-4 py-3" style={{ borderTop: '1px solid rgba(180,160,120,0.12)' }}>
            <p className="text-[10px] tracking-wider font-medium" style={{ color: '#9B8E7E' }}>
              v1.0.0 &middot; Crystal Glass &amp; Brass
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
