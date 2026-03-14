// ===================================================
// BioPunk IMS -- Location Detail Page (/locations/:id)
// ===================================================

import { useParams, useNavigate, Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import {
  ArrowLeft, Thermometer, Package, MapPin,
  Grid3x3, Lock, Wind, ChevronRight,
} from 'lucide-react';
import { GlassCard, StatusBadge, LocationBreadcrumb } from '@app/components/ui';
import { formatDate } from '@app/lib/utils';
import type { Location } from '@shared/types/inventory';

// -- Mock Data ------------------------------------

const mockLocation: Location & { children: Location[] } = {
  id: 'loc-main-lab',
  name: 'Main Lab',
  parent_id: 'loc-biopunk-lab',
  type: 'room',
  description: 'Primary laboratory space with benches, fume hood, and cold storage.',
  floor_plan_image_id: null,
  grid_rows: null,
  grid_cols: null,
  temp_min: 18,
  temp_max: 25,
  humidity_min: 30,
  humidity_max: 60,
  compatibility_group: null,
  ventilation_required: true,
  access_restricted: false,
  qr_code: 'LOC-MAIN-001',
  status: 'active',
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
  item_count: 34,
  path: 'BioPunk Lab > Main Lab',
  children: [
    {
      id: 'loc-fume-hood',
      name: 'Fume Hood',
      parent_id: 'loc-main-lab',
      type: 'zone',
      description: 'Chemical fume hood with HEPA filtration',
      floor_plan_image_id: null,
      grid_rows: null,
      grid_cols: null,
      temp_min: null,
      temp_max: null,
      humidity_min: null,
      humidity_max: null,
      compatibility_group: 'volatile',
      ventilation_required: true,
      access_restricted: false,
      qr_code: null,
      status: 'active',
      created_at: '2025-01-01T00:00:00Z',
      updated_at: '2025-01-01T00:00:00Z',
      item_count: 3,
      path: 'BioPunk Lab > Main Lab > Fume Hood',
    },
    {
      id: 'loc-freezer-20',
      name: 'Freezer -20\u00B0C',
      parent_id: 'loc-main-lab',
      type: 'unit',
      description: 'Standard -20C freezer for reagent storage',
      floor_plan_image_id: null,
      grid_rows: 9,
      grid_cols: 9,
      temp_min: -22,
      temp_max: -18,
      humidity_min: null,
      humidity_max: null,
      compatibility_group: 'frozen',
      ventilation_required: false,
      access_restricted: false,
      qr_code: 'LOC-FRZ20-001',
      status: 'active',
      created_at: '2025-01-01T00:00:00Z',
      updated_at: '2025-01-01T00:00:00Z',
      item_count: 6,
      path: 'BioPunk Lab > Main Lab > Freezer -20\u00B0C',
    },
  ],
};

const mockItems = [
  { id: 'ITM-001', name: 'Ethanol (200 proof)', quantity: 2500, unit: 'mL', status: 'active', cas_number: '64-17-5' },
  { id: 'ITM-005', name: 'DMSO (ACS Grade)', quantity: 950, unit: 'mL', status: 'active', cas_number: '67-68-5' },
  { id: 'ITM-003', name: 'Sodium Hydroxide (5M)', quantity: 450, unit: 'mL', status: 'active', cas_number: '1310-73-2' },
  { id: 'ITM-015', name: 'Methanol (HPLC Grade)', quantity: 0, unit: 'mL', status: 'depleted', cas_number: '67-56-1' },
];

// -- Helpers --------------------------------------

const typeLabels: Record<string, string> = {
  building: 'Building',
  floor: 'Floor',
  room: 'Room',
  zone: 'Zone',
  unit: 'Unit',
  shelf: 'Shelf',
  rack: 'Rack',
  box: 'Box',
  position: 'Position',
};

function ChildLocationCard({ location, onNavigate }: { location: Location; onNavigate: (id: string) => void }) {
  const hasGrid = (location.grid_rows ?? 0) > 0 && (location.grid_cols ?? 0) > 0;

  return (
    <GlassCard
      padding="p-4"
      onClick={() => onNavigate(location.id)}
    >
      <div className="flex items-center gap-3">
        <span
          className="p-2 rounded-lg flex-shrink-0"
          style={{ background: '#E8F5EC', color: '#2D7A4F' }}
        >
          {location.type === 'unit' ? <Thermometer size={16} /> :
           location.type === 'shelf' || location.type === 'rack' ? <Package size={16} /> :
           <MapPin size={16} />}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium truncate" style={{ color: '#1A2E23' }}>
              {location.name}
            </p>
            <span className="text-xs px-1.5 py-0.5 rounded badge-info flex-shrink-0">
              {typeLabels[location.type] ?? location.type}
            </span>
          </div>
          <p className="text-xs mt-0.5" style={{ color: '#8A9B90' }}>
            {location.item_count ?? 0} items
            {hasGrid ? ` · ${location.grid_rows}×${location.grid_cols} grid` : ''}
            {location.temp_min !== null ? ` · ${location.temp_min}°C to ${location.temp_max}°C` : ''}
          </p>
        </div>
        <ChevronRight size={14} style={{ color: '#8A9B90' }} className="flex-shrink-0" />
      </div>
    </GlassCard>
  );
}

// -- Page -----------------------------------------

export function LocationDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: location = mockLocation } = useQuery<Location>({
    queryKey: ['location', id],
    queryFn: async () => {
      const res = await fetch(`/api/locations/${id}`);
      if (!res.ok) return mockLocation;
      return res.json();
    },
    placeholderData: mockLocation,
  });

  const loc = location as typeof mockLocation;
  const hasGrid = (loc.grid_rows ?? 0) > 0 && (loc.grid_cols ?? 0) > 0;
  const pathSegments = (loc.path ?? loc.name).split(' > ');

  return (
    <div className="space-y-5">
      {/* Back nav */}
      <button
        onClick={() => navigate('/locations')}
        className="flex items-center gap-2 text-sm transition-colors"
        style={{ color: '#5A6E62' }}
      >
        <ArrowLeft size={16} />
        Back to Locations
      </button>

      {/* Breadcrumb */}
      <LocationBreadcrumb
        path={pathSegments}
        onNavigate={(i) => {
          if (i < pathSegments.length - 1) navigate('/locations');
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold" style={{ color: '#1A2E23' }}>
              {loc.name}
            </h1>
            <span className="badge-info px-2 py-0.5 rounded-full text-xs font-medium">
              {typeLabels[loc.type] ?? loc.type}
            </span>
            {loc.access_restricted && (
              <span className="badge-warn px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1">
                <Lock size={10} /> Restricted
              </span>
            )}
          </div>
          {loc.description && (
            <p className="text-sm mt-1" style={{ color: '#5A6E62' }}>{loc.description}</p>
          )}
        </div>
        {hasGrid && (
          <Link
            to={`/locations/${loc.id}/grid`}
            className="btn-brass flex items-center gap-1.5 px-3 py-2 text-sm"
          >
            <Grid3x3 size={14} /> Freezer Grid
          </Link>
        )}
      </div>

      {/* Properties Card */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
      >
        <GlassCard hoverable={false}>
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: '#5A6E62' }}>
            Properties
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#8A9B90' }}>Type</p>
              <p className="text-sm font-medium capitalize" style={{ color: '#1A2E23' }}>
                {typeLabels[loc.type] ?? loc.type}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#8A9B90' }}>Items</p>
              <p className="text-sm font-medium" style={{ color: '#1A2E23' }}>{loc.item_count ?? 0}</p>
            </div>
            {loc.temp_min !== null && (
              <div>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#8A9B90' }}>
                  Temperature
                </p>
                <div className="flex items-center gap-1.5">
                  <Thermometer size={13} style={{ color: '#2563EB' }} />
                  <p className="text-sm font-medium" style={{ color: '#1A2E23' }}>
                    {loc.temp_min}°C to {loc.temp_max}°C
                  </p>
                </div>
              </div>
            )}
            {loc.humidity_min !== null && (
              <div>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#8A9B90' }}>
                  Humidity
                </p>
                <p className="text-sm font-medium" style={{ color: '#1A2E23' }}>
                  {loc.humidity_min}–{loc.humidity_max}%
                </p>
              </div>
            )}
            {loc.compatibility_group && (
              <div>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#8A9B90' }}>
                  Compatibility Group
                </p>
                <p className="text-sm font-medium capitalize" style={{ color: '#1A2E23' }}>
                  {loc.compatibility_group}
                </p>
              </div>
            )}
            {loc.qr_code && (
              <div>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#8A9B90' }}>
                  QR Code
                </p>
                <p className="text-sm font-mono" style={{ color: '#1A2E23' }}>{loc.qr_code}</p>
              </div>
            )}
            <div>
              <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#8A9B90' }}>Status</p>
              <StatusBadge
                status={loc.status === 'active' ? 'ok' : loc.status === 'maintenance' ? 'warn' : 'danger'}
                label={loc.status.charAt(0).toUpperCase() + loc.status.slice(1)}
                size="sm"
              />
            </div>
            {loc.ventilation_required && (
              <div>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#8A9B90' }}>
                  Ventilation
                </p>
                <div className="flex items-center gap-1.5">
                  <Wind size={13} style={{ color: '#2563EB' }} />
                  <p className="text-sm" style={{ color: '#2563EB' }}>Required</p>
                </div>
              </div>
            )}
          </div>
          <div className="mt-4 pt-4 border-t flex gap-6 text-xs" style={{ borderColor: 'rgba(0,40,20,0.06)', color: '#8A9B90' }}>
            <span>Created: {formatDate(loc.created_at)}</span>
            <span>Updated: {formatDate(loc.updated_at)}</span>
          </div>
        </GlassCard>
      </motion.div>

      {/* Children grid */}
      {loc.children && loc.children.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#5A6E62' }}>
            Sub-Locations ({loc.children.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {loc.children.map((child) => (
              <ChildLocationCard
                key={child.id}
                location={child}
                onNavigate={(cid) => navigate(`/locations/${cid}`)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Items at this location */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider mb-3" style={{ color: '#5A6E62' }}>
          Items at this Location ({mockItems.length})
        </h2>
        <div className="glass overflow-hidden">
          <table className="glass-table w-full text-left">
            <thead>
              <tr>
                <th>Name</th>
                <th>CAS #</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {mockItems.map((item) => (
                <tr
                  key={item.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/inventory/${item.id}`)}
                >
                  <td>
                    <div>
                      <p className="text-sm font-medium" style={{ color: '#1A2E23' }}>{item.name}</p>
                      <p className="text-xs" style={{ color: '#8A9B90' }}>{item.id}</p>
                    </div>
                  </td>
                  <td>
                    <span className="text-sm font-mono" style={{ color: '#5A6E62' }}>
                      {item.cas_number ?? '--'}
                    </span>
                  </td>
                  <td>
                    <span
                      className="text-sm font-medium"
                      style={{ color: item.quantity === 0 ? '#DC2626' : '#16A34A' }}
                    >
                      {item.quantity.toLocaleString()} {item.unit}
                    </span>
                  </td>
                  <td>
                    <StatusBadge
                      status={item.status === 'active' ? 'ok' : item.status === 'depleted' ? 'danger' : 'warn'}
                      label={item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                      size="sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
