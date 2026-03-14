// =============================================
// BioPunk IMS -- Locations Page
// =============================================

import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router';
import {
  Plus,
  Thermometer,
  Package,
  MapPin,
  Grid3x3,
} from 'lucide-react';
import type { Location } from '@shared/types/inventory';
import { cn } from '@app/lib/utils';
import { formatDate } from '@app/lib/utils';
import { GlassCard } from '@app/components/ui/GlassCard';
import { BrassButton } from '@app/components/ui/BrassButton';
import { SearchBar } from '@app/components/ui/SearchBar';
import { StatusBadge } from '@app/components/ui/StatusBadge';
import { LocationTree } from '@app/components/locations/LocationTree';
import { FreezerGrid, type GridItem } from '@app/components/locations/FreezerGrid';

// ── Mock Location Data ───────────────────────

const mockLocations: Location[] = [
  {
    id: 'loc-biopunk-lab',
    name: 'BioPunk Lab',
    parent_id: null,
    type: 'building',
    description: 'Main BioPunk coworking lab facility',
    floor_plan_image_id: null,
    grid_rows: null,
    grid_cols: null,
    temp_min: null,
    temp_max: null,
    humidity_min: null,
    humidity_max: null,
    compatibility_group: null,
    ventilation_required: false,
    access_restricted: false,
    qr_code: null,
    status: 'active',
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    item_count: 42,
    path: 'BioPunk Lab',
    children: [
      {
        id: 'loc-main-lab',
        name: 'Main Lab',
        parent_id: 'loc-biopunk-lab',
        type: 'room',
        description: 'Primary laboratory space',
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
        qr_code: null,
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
            id: 'loc-chem-cabinet',
            name: 'Chemical Cabinet',
            parent_id: 'loc-main-lab',
            type: 'unit',
            description: 'Acid/base storage cabinet',
            floor_plan_image_id: null,
            grid_rows: null,
            grid_cols: null,
            temp_min: null,
            temp_max: null,
            humidity_min: null,
            humidity_max: null,
            compatibility_group: 'corrosive',
            ventilation_required: true,
            access_restricted: true,
            qr_code: null,
            status: 'active',
            created_at: '2025-01-01T00:00:00Z',
            updated_at: '2025-01-01T00:00:00Z',
            item_count: 5,
            path: 'BioPunk Lab > Main Lab > Chemical Cabinet',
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
          {
            id: 'loc-freezer-80',
            name: 'Freezer -80\u00B0C',
            parent_id: 'loc-main-lab',
            type: 'unit',
            description: 'Ultra-low temperature freezer for long-term storage',
            floor_plan_image_id: null,
            grid_rows: 9,
            grid_cols: 9,
            temp_min: -82,
            temp_max: -78,
            humidity_min: null,
            humidity_max: null,
            compatibility_group: 'ultra-cold',
            ventilation_required: false,
            access_restricted: true,
            qr_code: 'LOC-FRZ80-001',
            status: 'active',
            created_at: '2025-01-01T00:00:00Z',
            updated_at: '2025-01-01T00:00:00Z',
            item_count: 4,
            path: 'BioPunk Lab > Main Lab > Freezer -80\u00B0C',
          },
          {
            id: 'loc-shelf-a',
            name: 'Shelf A',
            parent_id: 'loc-main-lab',
            type: 'shelf',
            description: 'General reagent shelf',
            floor_plan_image_id: null,
            grid_rows: null,
            grid_cols: null,
            temp_min: null,
            temp_max: null,
            humidity_min: null,
            humidity_max: null,
            compatibility_group: null,
            ventilation_required: false,
            access_restricted: false,
            qr_code: null,
            status: 'active',
            created_at: '2025-01-01T00:00:00Z',
            updated_at: '2025-01-01T00:00:00Z',
            item_count: 12,
            path: 'BioPunk Lab > Main Lab > Shelf A',
          },
          {
            id: 'loc-shelf-b',
            name: 'Shelf B',
            parent_id: 'loc-main-lab',
            type: 'shelf',
            description: 'Consumables and supplies shelf',
            floor_plan_image_id: null,
            grid_rows: null,
            grid_cols: null,
            temp_min: null,
            temp_max: null,
            humidity_min: null,
            humidity_max: null,
            compatibility_group: null,
            ventilation_required: false,
            access_restricted: false,
            qr_code: null,
            status: 'active',
            created_at: '2025-01-01T00:00:00Z',
            updated_at: '2025-01-01T00:00:00Z',
            item_count: 8,
            path: 'BioPunk Lab > Main Lab > Shelf B',
          },
        ],
      },
      {
        id: 'loc-storage-room',
        name: 'Storage Room',
        parent_id: 'loc-biopunk-lab',
        type: 'room',
        description: 'Secondary storage for bulk and hazardous materials',
        floor_plan_image_id: null,
        grid_rows: null,
        grid_cols: null,
        temp_min: 15,
        temp_max: 30,
        humidity_min: null,
        humidity_max: null,
        compatibility_group: null,
        ventilation_required: true,
        access_restricted: true,
        qr_code: null,
        status: 'active',
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
        item_count: 8,
        path: 'BioPunk Lab > Storage Room',
        children: [
          {
            id: 'loc-flam-cabinet',
            name: 'Flammable Cabinet',
            parent_id: 'loc-storage-room',
            type: 'unit',
            description: 'NFPA-rated flammable liquid storage',
            floor_plan_image_id: null,
            grid_rows: null,
            grid_cols: null,
            temp_min: null,
            temp_max: null,
            humidity_min: null,
            humidity_max: null,
            compatibility_group: 'flammable',
            ventilation_required: true,
            access_restricted: true,
            qr_code: null,
            status: 'active',
            created_at: '2025-01-01T00:00:00Z',
            updated_at: '2025-01-01T00:00:00Z',
            item_count: 4,
            path: 'BioPunk Lab > Storage Room > Flammable Cabinet',
          },
          {
            id: 'loc-general-storage',
            name: 'General Storage',
            parent_id: 'loc-storage-room',
            type: 'shelf',
            description: 'Non-hazardous general supplies',
            floor_plan_image_id: null,
            grid_rows: null,
            grid_cols: null,
            temp_min: null,
            temp_max: null,
            humidity_min: null,
            humidity_max: null,
            compatibility_group: null,
            ventilation_required: false,
            access_restricted: false,
            qr_code: null,
            status: 'active',
            created_at: '2025-01-01T00:00:00Z',
            updated_at: '2025-01-01T00:00:00Z',
            item_count: 4,
            path: 'BioPunk Lab > Storage Room > General Storage',
          },
        ],
      },
    ],
  },
];

// ── Mock Grid Items ──────────────────────────

const freezer20Items: GridItem[] = [
  {
    id: 'item-taq-poly',
    name: 'Taq DNA Polymerase',
    grid_position: 'A1',
    quantity: 500,
    unit: 'U',
    status: 'active',
    expiration_date: '2026-08-15T00:00:00Z',
  },
  {
    id: 'item-t4-ligase',
    name: 'T4 DNA Ligase',
    grid_position: 'A3',
    quantity: 1000,
    unit: 'U',
    status: 'active',
    expiration_date: '2026-11-01T00:00:00Z',
  },
  {
    id: 'item-sybr-green',
    name: 'SYBR Green Master Mix',
    grid_position: 'B5',
    quantity: 200,
    unit: 'rxn',
    status: 'active',
    expiration_date: '2026-03-20T00:00:00Z',
  },
  {
    id: 'item-dntp-mix',
    name: 'dNTP Mix (10mM)',
    grid_position: 'C2',
    quantity: 1,
    unit: 'mL',
    status: 'active',
    expiration_date: '2027-01-15T00:00:00Z',
  },
  {
    id: 'item-old-buffer',
    name: 'PCR Buffer (expired)',
    grid_position: 'E7',
    quantity: 0.5,
    unit: 'mL',
    status: 'expired',
    expiration_date: '2025-12-01T00:00:00Z',
  },
  {
    id: 'item-res-enzyme',
    name: 'EcoRI Restriction Enzyme',
    grid_position: 'D4',
    quantity: 250,
    unit: 'U',
    status: 'active',
    expiration_date: '2026-04-05T00:00:00Z',
  },
];

const freezer80Items: GridItem[] = [
  {
    id: 'item-comp-cells',
    name: 'DH5a Competent Cells',
    grid_position: 'A1',
    quantity: 20,
    unit: 'vials',
    status: 'active',
    expiration_date: '2026-12-01T00:00:00Z',
  },
  {
    id: 'item-rna-sample',
    name: 'Total RNA (HeLa)',
    grid_position: 'B3',
    quantity: 50,
    unit: 'ug',
    status: 'active',
    expiration_date: '2027-03-01T00:00:00Z',
  },
  {
    id: 'item-plasmid-stock',
    name: 'pUC19 Plasmid Stock',
    grid_position: 'C6',
    quantity: 10,
    unit: 'ug',
    status: 'active',
    expiration_date: '2027-06-15T00:00:00Z',
  },
  {
    id: 'item-depleted-ab',
    name: 'Anti-GFP Antibody (depleted)',
    grid_position: 'F2',
    quantity: 0,
    unit: 'uL',
    status: 'depleted',
    expiration_date: '2026-09-01T00:00:00Z',
  },
];

// Map location IDs to their grid items
const gridItemsMap: Record<string, GridItem[]> = {
  'loc-freezer-20': freezer20Items,
  'loc-freezer-80': freezer80Items,
};

// ── Mock non-grid items ──────────────────────

interface SimpleItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  status: 'active' | 'depleted' | 'expired';
}

const locationItems: Record<string, SimpleItem[]> = {
  'loc-fume-hood': [
    { id: 'fh-1', name: 'Hydrochloric Acid (37%)', quantity: 500, unit: 'mL', status: 'active' },
    { id: 'fh-2', name: 'Sodium Hydroxide (5M)', quantity: 1000, unit: 'mL', status: 'active' },
    { id: 'fh-3', name: 'Nitric Acid (conc.)', quantity: 250, unit: 'mL', status: 'active' },
  ],
  'loc-chem-cabinet': [
    { id: 'cc-1', name: 'Sulfuric Acid (98%)', quantity: 2500, unit: 'mL', status: 'active' },
    { id: 'cc-2', name: 'Ammonium Hydroxide', quantity: 1000, unit: 'mL', status: 'active' },
    { id: 'cc-3', name: 'Glacial Acetic Acid', quantity: 500, unit: 'mL', status: 'active' },
    { id: 'cc-4', name: 'Phosphoric Acid (85%)', quantity: 500, unit: 'mL', status: 'active' },
    { id: 'cc-5', name: 'Chromic Acid (expired)', quantity: 100, unit: 'mL', status: 'expired' },
  ],
  'loc-shelf-a': [
    { id: 'sa-1', name: 'Ethanol (200 proof)', quantity: 4000, unit: 'mL', status: 'active' },
    { id: 'sa-2', name: 'Methanol (HPLC grade)', quantity: 2500, unit: 'mL', status: 'active' },
    { id: 'sa-3', name: 'DMSO (ACS grade)', quantity: 500, unit: 'mL', status: 'active' },
    { id: 'sa-4', name: 'Isopropanol', quantity: 1000, unit: 'mL', status: 'active' },
  ],
  'loc-shelf-b': [
    { id: 'sb-1', name: 'Pipette Tips 200uL', quantity: 960, unit: 'tips', status: 'active' },
    { id: 'sb-2', name: 'Microcentrifuge Tubes', quantity: 500, unit: 'tubes', status: 'active' },
    { id: 'sb-3', name: 'Nitrile Gloves (M)', quantity: 200, unit: 'pairs', status: 'active' },
  ],
  'loc-flam-cabinet': [
    { id: 'fc-1', name: 'Acetone (ACS grade)', quantity: 2500, unit: 'mL', status: 'active' },
    { id: 'fc-2', name: 'Hexane', quantity: 1000, unit: 'mL', status: 'active' },
    { id: 'fc-3', name: 'Diethyl Ether', quantity: 500, unit: 'mL', status: 'active' },
    { id: 'fc-4', name: 'Toluene', quantity: 1000, unit: 'mL', status: 'active' },
  ],
  'loc-general-storage': [
    { id: 'gs-1', name: 'Parafilm', quantity: 3, unit: 'rolls', status: 'active' },
    { id: 'gs-2', name: 'Aluminum Foil', quantity: 2, unit: 'rolls', status: 'active' },
    { id: 'gs-3', name: 'Kim Wipes', quantity: 12, unit: 'boxes', status: 'active' },
    { id: 'gs-4', name: 'Waste Bags (autoclave)', quantity: 50, unit: 'bags', status: 'active' },
  ],
};

// ── Helpers ──────────────────────────────────

function flattenLocations(locations: Location[]): Location[] {
  const result: Location[] = [];
  for (const loc of locations) {
    result.push(loc);
    if (loc.children) {
      result.push(...flattenLocations(loc.children));
    }
  }
  return result;
}

function findLocation(locations: Location[], id: string): Location | undefined {
  for (const loc of locations) {
    if (loc.id === id) return loc;
    if (loc.children) {
      const found = findLocation(loc.children, id);
      if (found) return found;
    }
  }
  return undefined;
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'active':
      return { status: 'ok' as const, label: 'Active' };
    case 'expired':
      return { status: 'danger' as const, label: 'Expired' };
    case 'depleted':
      return { status: 'warn' as const, label: 'Depleted' };
    default:
      return { status: 'info' as const, label: status };
  }
}

// ── Location Detail Panel ────────────────────

function LocationDetail({
  location,
  onOpenGrid,
}: {
  location: Location;
  onOpenGrid: (id: string) => void;
}) {
  const hasGrid = (location.grid_rows ?? 0) > 0 && (location.grid_cols ?? 0) > 0;
  const gridItems = gridItemsMap[location.id] ?? [];
  const listItems = locationItems[location.id] ?? [];
  const [selectedCell, setSelectedCell] = useState<string | null>(null);

  // Find item at selected cell
  const selectedItem = selectedCell
    ? gridItems.find((i) => i.grid_position === selectedCell)
    : null;

  return (
    <div className="space-y-4">
      {/* Location info header */}
      <GlassCard hoverable={false} padding="p-5">
        <div className="flex items-start justify-between">
          <div>
            <h2
              className="text-lg font-semibold"
              style={{ color: '#1A2E23' }}
            >
              {location.name}
            </h2>
            {location.description && (
              <p className="text-sm mt-1" style={{ color: '#5A6E62' }}>
                {location.description}
              </p>
            )}
            <p className="text-xs mt-2 font-mono" style={{ color: '#8A9B90' }}>
              {location.path}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {location.temp_min != null && (
              <span
                className="flex items-center gap-1 text-xs px-2 py-1 rounded"
                style={{
                  background: 'rgba(96, 165, 250, 0.1)',
                  color: '#2563EB',
                }}
              >
                <Thermometer size={12} />
                {location.temp_min}&deg; to {location.temp_max}&deg;C
              </span>
            )}
            {location.access_restricted && (
              <StatusBadge status="warn" label="Restricted" size="sm" />
            )}
            {hasGrid && (
              <BrassButton
                size="sm"
                icon={Grid3x3}
                onClick={() => onOpenGrid(location.id)}
              >
                Full Grid
              </BrassButton>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Grid view for freezers */}
      {hasGrid && (
        <div className="flex gap-4">
          <div className="flex-1">
            <FreezerGrid
              location={location}
              items={gridItems}
              onCellClick={(pos) => setSelectedCell(pos)}
            />
          </div>

          {/* Cell detail sidebar */}
          <div className="w-56 flex-shrink-0">
            <GlassCard hoverable={false} padding="p-4">
              <h4
                className="text-xs font-semibold uppercase tracking-wider mb-3"
                style={{ color: '#5A6E62' }}
              >
                Cell Detail
              </h4>
              {selectedCell ? (
                selectedItem ? (
                  <div className="space-y-2">
                    <p
                      className="text-sm font-medium"
                      style={{ color: '#1A2E23' }}
                    >
                      {selectedItem.name}
                    </p>
                    <p className="text-xs" style={{ color: '#5A6E62' }}>
                      Position: <span className="font-mono">{selectedCell}</span>
                    </p>
                    <p className="text-xs" style={{ color: '#5A6E62' }}>
                      Quantity: {selectedItem.quantity} {selectedItem.unit}
                    </p>
                    {selectedItem.expiration_date && (
                      <p className="text-xs" style={{ color: '#5A6E62' }}>
                        Expires: {formatDate(selectedItem.expiration_date)}
                      </p>
                    )}
                    <StatusBadge
                      {...getStatusBadge(selectedItem.status)}
                      size="sm"
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-sm" style={{ color: '#8A9B90' }}>
                      Cell <span className="font-mono">{selectedCell}</span> is empty
                    </p>
                    <BrassButton size="sm" variant="glass" icon={Plus}>
                      Assign Item
                    </BrassButton>
                  </div>
                )
              ) : (
                <p className="text-xs" style={{ color: '#8A9B90' }}>
                  Click a cell to view details
                </p>
              )}
            </GlassCard>
          </div>
        </div>
      )}

      {/* List view for non-grid locations */}
      {!hasGrid && listItems.length > 0 && (
        <GlassCard hoverable={false} padding="p-0">
          <table className="w-full glass-table">
            <thead>
              <tr className="text-left">
                <th>Item</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {listItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <span
                      className="text-sm font-medium"
                      style={{ color: '#1A2E23' }}
                    >
                      {item.name}
                    </span>
                  </td>
                  <td>
                    <span className="text-sm" style={{ color: '#5A6E62' }}>
                      {item.quantity.toLocaleString()} {item.unit}
                    </span>
                  </td>
                  <td>
                    <StatusBadge {...getStatusBadge(item.status)} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}

      {/* Child locations */}
      {location.children && location.children.length > 0 && (
        <div>
          <h3
            className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: '#5A6E62' }}
          >
            Sub-Locations
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {location.children.map((child) => (
              <GlassCard key={child.id} padding="p-4">
                <div className="flex items-center gap-3">
                  <span
                    className="p-2 rounded-lg"
                    style={{
                      background: '#E8F5EC',
                      color: '#2D7A4F',
                    }}
                  >
                    {child.type === 'unit' ? (
                      <Thermometer size={16} />
                    ) : child.type === 'shelf' || child.type === 'rack' ? (
                      <Package size={16} />
                    ) : (
                      <MapPin size={16} />
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-medium truncate"
                      style={{ color: '#1A2E23' }}
                    >
                      {child.name}
                    </p>
                    <p className="text-xs" style={{ color: '#8A9B90' }}>
                      {child.item_count ?? 0} items
                      {child.grid_rows && child.grid_cols
                        ? ` \u00B7 ${child.grid_rows}x${child.grid_cols} grid`
                        : ''}
                    </p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!hasGrid && listItems.length === 0 && (!location.children || location.children.length === 0) && (
        <GlassCard hoverable={false} padding="p-8">
          <div className="text-center">
            <Package
              size={32}
              className="mx-auto mb-3"
              style={{ color: '#8A9B90' }}
            />
            <p className="text-sm" style={{ color: '#8A9B90' }}>
              No items at this location
            </p>
          </div>
        </GlassCard>
      )}
    </div>
  );
}

// ── Page Component ───────────────────────────

export function LocationsPage() {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string | null>('loc-biopunk-lab');
  const [search, setSearch] = useState('');

  const allLocations = useMemo(
    () => flattenLocations(mockLocations),
    []
  );

  const selectedLocation = selectedId
    ? findLocation(mockLocations, selectedId)
    : null;

  // Filter tree by search (simplified: just search names)
  const filteredLocations = useMemo(() => {
    if (!search.trim()) return mockLocations;

    const term = search.toLowerCase();
    const matchingIds = new Set<string>();

    // Find matching locations and their ancestors
    function markMatches(locations: Location[], ancestors: string[]) {
      for (const loc of locations) {
        const currentPath = [...ancestors, loc.id];
        if (loc.name.toLowerCase().includes(term)) {
          for (const id of currentPath) matchingIds.add(id);
        }
        if (loc.children) {
          markMatches(loc.children, currentPath);
        }
      }
    }
    markMatches(mockLocations, []);

    // Prune non-matching branches
    function pruneTree(locations: Location[]): Location[] {
      return locations
        .filter((loc) => matchingIds.has(loc.id))
        .map((loc) => ({
          ...loc,
          children: loc.children ? pruneTree(loc.children) : undefined,
        }));
    }

    return pruneTree(mockLocations);
  }, [search]);

  const handleSelect = (location: Location) => {
    setSelectedId(location.id);
  };

  const handleOpenGrid = (locationId: string) => {
    navigate(`/locations/${locationId}/grid`);
  };

  return (
    <div className="flex gap-4 h-full">
      {/* Left panel: Location tree */}
      <div className="w-[300px] flex-shrink-0 flex flex-col">
        <GlassCard hoverable={false} padding="p-4" className="flex flex-col h-full">
          <div className="flex items-center justify-between mb-3">
            <h2
              className="text-sm font-semibold uppercase tracking-wider"
              style={{ color: '#5A6E62' }}
            >
              Locations
            </h2>
            <BrassButton size="sm" icon={Plus}>
              Add
            </BrassButton>
          </div>

          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search locations..."
            className="mb-3"
          />

          <div className="flex-1 overflow-y-auto -mx-2">
            <LocationTree
              locations={filteredLocations}
              selectedId={selectedId}
              onSelect={handleSelect}
            />
          </div>

          {/* Summary */}
          <div
            className="mt-3 pt-3 border-t flex items-center justify-between text-xs"
            style={{
              borderColor: 'rgba(0,40,20,0.06)',
              color: '#8A9B90',
            }}
          >
            <span>{allLocations.length} locations</span>
            <span>
              {allLocations.reduce((sum, l) => sum + (l.item_count ?? 0), 0)} items
            </span>
          </div>
        </GlassCard>
      </div>

      {/* Right panel: Location detail */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        {selectedLocation ? (
          <LocationDetail
            location={selectedLocation}
            onOpenGrid={handleOpenGrid}
          />
        ) : (
          <GlassCard hoverable={false} padding="p-12">
            <div className="text-center">
              <MapPin
                size={40}
                className="mx-auto mb-4"
                style={{ color: '#8A9B90' }}
              />
              <p
                className="text-sm"
                style={{ color: '#8A9B90' }}
              >
                Select a location from the tree to view details
              </p>
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
}
