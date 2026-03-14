import { useLocation } from 'react-router';
import { Construction } from 'lucide-react';

const featureLists: Record<string, string[]> = {
  '/inventory': [
    'Full item CRUD with batch/lot tracking',
    'QR/barcode scanning for quick lookups',
    'Chemical compatibility validation',
    'SDS document management',
  ],
  '/locations': [
    'Hierarchical location tree (building > room > shelf > position)',
    'Interactive floor plan grid view',
    'Temperature & humidity monitoring',
    'Capacity and compatibility tracking',
  ],
  '/procurement': [
    'Purchase order creation and approval workflow',
    'Vendor management and price comparison',
    'Budget tracking by grant/project code',
    'Delivery tracking and receiving workflow',
  ],
  '/analytics': [
    'Spend analysis by vendor, category, and grant code',
    'Consumption trends and forecasting',
    'Waste reduction analytics',
    'Custom report builder',
  ],
  '/compliance/waste': [
    'RCRA waste stream tracking',
    'Satellite accumulation timers',
    'Manifest generation and tracking',
    'Disposal facility records',
  ],
  '/compliance/controlled': [
    'DEA Schedule I-V substance log',
    'Dispensing with dual-witness verification',
    'Biennial inventory preparation',
    'Chain-of-custody audit trail',
  ],
  '/compliance/audit': [
    'Complete audit trail with 21 CFR Part 11 compliance',
    'Electronic signatures with SHA-256 hashing',
    'Filterable event log',
    'Export for regulatory submission',
  ],
  '/compliance/sds': [
    'Searchable SDS document library',
    'Version tracking and update alerts',
    'GHS pictogram viewer',
    'NFPA diamond generator',
  ],
  '/settings': [
    'User and team management',
    'Notification preferences',
    'Integration settings (ERP, LIMS)',
    'Backup and data export',
  ],
};

export function Placeholder() {
  const location = useLocation();
  const pageName = location.pathname
    .split('/')
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' / ') || 'Page';

  const features = featureLists[location.pathname] ?? [
    'Feature details coming soon',
    'Check back for updates',
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
      <div
        className="p-4 rounded-2xl"
        style={{ background: '#E8F5EC' }}
      >
        <Construction size={48} style={{ color: '#2D7A4F' }} />
      </div>

      <div className="text-center">
        <h2
          className="text-2xl font-bold mb-2"
          style={{ color: '#1A2E23' }}
        >
          {pageName}
        </h2>
        <p
          className="text-lg font-medium"
          style={{ color: '#2D7A4F' }}
        >
          Coming Soon
        </p>
      </div>

      <div className="glass p-6 w-full max-w-md">
        <h3
          className="text-sm font-semibold uppercase tracking-wider mb-4"
          style={{ color: '#5A6E62' }}
        >
          Planned Features
        </h3>
        <ul className="space-y-2.5">
          {features.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2 text-sm"
              style={{ color: '#5A6E62' }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                style={{ background: '#2D7A4F' }}
              />
              {feature}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
