// ===================================================
// BioPunk IMS -- SDS Library (/compliance/sds)
// ===================================================

import { useState, useRef } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft, FileText, Upload, CheckCircle, XCircle,
  Search, AlertTriangle, ExternalLink,
} from 'lucide-react';
import { GlassCard, BrassButton, StatusBadge } from '@app/components/ui';
import { formatDate, cn } from '@app/lib/utils';

// -- Mock Data ------------------------------------

interface SDSItem {
  id: string;
  name: string;
  cas_number: string | null;
  vendor: string | null;
  sds_file_id: string | null;
  sds_version: string | null;
  sds_last_updated: string | null;
  category: string;
}

const mockSDSItems: SDSItem[] = [
  { id: 'ITM-001', name: 'Ethanol (200 proof)', cas_number: '64-17-5', vendor: 'Sigma-Aldrich', sds_file_id: 'SDS-E7023-v4', sds_version: '4.2', sds_last_updated: '2024-11-01', category: 'Chemicals' },
  { id: 'ITM-002', name: 'Acetone (ACS Grade)', cas_number: '67-64-1', vendor: 'Sigma-Aldrich', sds_file_id: 'SDS-ACE-v3', sds_version: '3.1', sds_last_updated: '2024-06-15', category: 'Chemicals' },
  { id: 'ITM-003', name: 'Sodium Hydroxide (5M)', cas_number: '1310-73-2', vendor: 'Sigma-Aldrich', sds_file_id: 'SDS-NAOH-v2', sds_version: '2.0', sds_last_updated: '2023-11-20', category: 'Chemicals' },
  { id: 'ITM-004', name: 'Hydrochloric Acid (37%)', cas_number: '7647-01-0', vendor: 'Sigma-Aldrich', sds_file_id: null, sds_version: null, sds_last_updated: null, category: 'Chemicals' },
  { id: 'ITM-005', name: 'DMSO (ACS Grade)', cas_number: '67-68-5', vendor: 'Sigma-Aldrich', sds_file_id: 'SDS-DMSO-v5', sds_version: '5.0', sds_last_updated: '2024-09-01', category: 'Chemicals' },
  { id: 'ITM-006', name: 'T4 DNA Ligase (400U/uL)', cas_number: null, vendor: 'NEB', sds_file_id: 'SDS-NEB-T4LIG', sds_version: '1.3', sds_last_updated: '2023-05-10', category: 'Reagents' },
  { id: 'ITM-007', name: 'Taq Polymerase (5U/uL)', cas_number: null, vendor: 'NEB', sds_file_id: 'SDS-NEB-TAQ', sds_version: '2.1', sds_last_updated: '2024-01-15', category: 'Reagents' },
  { id: 'ITM-008', name: 'SYBR Green Master Mix', cas_number: null, vendor: 'Thermo Fisher', sds_file_id: null, sds_version: null, sds_last_updated: null, category: 'Reagents' },
  { id: 'ITM-009', name: 'dNTP Mix (10mM each)', cas_number: null, vendor: 'Thermo Fisher', sds_file_id: null, sds_version: null, sds_last_updated: null, category: 'Reagents' },
  { id: 'ITM-010', name: 'Nitrile Gloves (L)', cas_number: null, vendor: 'VWR', sds_file_id: 'SDS-VWR-GLOVES', sds_version: '1.0', sds_last_updated: '2022-08-01', category: 'Consumables' },
  { id: 'ITM-011', name: 'Pipette Tips 200uL', cas_number: null, vendor: 'Rainin', sds_file_id: null, sds_version: null, sds_last_updated: null, category: 'Consumables' },
  { id: 'ITM-012', name: 'Methanol (HPLC Grade)', cas_number: '67-56-1', vendor: 'Sigma-Aldrich', sds_file_id: 'SDS-MEOH-v3', sds_version: '3.0', sds_last_updated: '2024-02-28', category: 'Chemicals' },
  { id: 'ITM-013', name: 'E. coli DH5a Competent Cells', cas_number: null, vendor: 'NEB', sds_file_id: 'SDS-NEB-DH5A', sds_version: '1.0', sds_last_updated: '2023-03-15', category: 'Biologicals' },
  { id: 'ITM-014', name: 'HEK293T Cell Line', cas_number: null, vendor: 'ATCC', sds_file_id: null, sds_version: null, sds_last_updated: null, category: 'Biologicals' },
  { id: 'ITM-015', name: 'Chloroform (ACS Grade)', cas_number: '67-66-3', vendor: 'Sigma-Aldrich', sds_file_id: null, sds_version: null, sds_last_updated: null, category: 'Chemicals' },
  { id: 'ITM-016', name: 'Formaldehyde (37%)', cas_number: '50-00-0', vendor: 'Sigma-Aldrich', sds_file_id: 'SDS-FORM-v4', sds_version: '4.0', sds_last_updated: '2024-07-20', category: 'Chemicals' },
  { id: 'ITM-017', name: 'Ethidium Bromide (1%)', cas_number: '1239-45-8', vendor: 'Bio-Rad', sds_file_id: 'SDS-ETBR-v2', sds_version: '2.3', sds_last_updated: '2023-09-01', category: 'Chemicals' },
  { id: 'ITM-018', name: 'PBS (10x)', cas_number: null, vendor: 'Thermo Fisher', sds_file_id: 'SDS-PBS10X-v1', sds_version: '1.0', sds_last_updated: '2022-11-15', category: 'Reagents' },
  { id: 'ITM-019', name: 'Beta-Mercaptoethanol', cas_number: '60-24-2', vendor: 'Sigma-Aldrich', sds_file_id: null, sds_version: null, sds_last_updated: null, category: 'Chemicals' },
  { id: 'ITM-020', name: 'Trypan Blue (0.4%)', cas_number: '72-57-1', vendor: 'Thermo Fisher', sds_file_id: 'SDS-TRYP-v1', sds_version: '1.1', sds_last_updated: '2023-06-20', category: 'Reagents' },
];

// -- Helpers --------------------------------------

function isStale(date: string | null): boolean {
  if (!date) return false;
  const d = new Date(date);
  const twoYearsAgo = new Date();
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
  return d < twoYearsAgo;
}

// -- Item Row -------------------------------------

function SDSRow({ item, onUpload }: { item: SDSItem; onUpload: (id: string) => void }) {
  const stale = isStale(item.sds_last_updated);
  const hasFile = !!item.sds_file_id;

  return (
    <tr>
      <td>
        <div>
          <p className="text-sm font-medium" style={{ color: '#1A2E23' }}>{item.name}</p>
          <p className="text-xs font-mono" style={{ color: '#8A9B90' }}>{item.id}</p>
        </div>
      </td>
      <td>
        <span className="text-sm font-mono" style={{ color: item.cas_number ? '#5A6E62' : '#8A9B90' }}>
          {item.cas_number ?? '--'}
        </span>
      </td>
      <td>
        <span className="text-sm" style={{ color: '#5A6E62' }}>{item.vendor ?? '--'}</span>
      </td>
      <td>
        {hasFile ? (
          <span className="text-xs font-mono" style={{ color: '#8A9B90' }}>{item.sds_version}</span>
        ) : (
          <span className="text-xs" style={{ color: '#8A9B90' }}>--</span>
        )}
      </td>
      <td>
        <span
          className="text-xs"
          style={{ color: stale ? '#CA8A04' : '#5A6E62' }}
        >
          {item.sds_last_updated ? formatDate(item.sds_last_updated) : '--'}
          {stale && ' (stale)'}
        </span>
      </td>
      <td>
        {hasFile ? (
          <StatusBadge status="ok" label="On file" size="sm" />
        ) : (
          <StatusBadge status="danger" label="Missing" size="sm" />
        )}
      </td>
      <td>
        <div className="flex items-center gap-2">
          {hasFile && (
            <button className="btn-glass px-2 py-1 text-xs flex items-center gap-1">
              <ExternalLink size={11} /> View
            </button>
          )}
          <button
            onClick={() => onUpload(item.id)}
            className="btn-glass px-2 py-1 text-xs flex items-center gap-1"
          >
            <Upload size={11} /> {hasFile ? 'Replace' : 'Upload'}
          </button>
        </div>
      </td>
    </tr>
  );
}

// -- Upload Dropzone ------------------------------

function UploadDropzone({ itemId, onClose }: { itemId: string; onClose: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const item = mockSDSItems.find((i) => i.id === itemId);

  const inputClass = 'w-full px-3 py-2 rounded-lg text-sm bg-white/70 border border-[rgba(0,40,20,0.10)] focus:outline-none focus:border-[#2D7A4F] transition-colors';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.4)' }}>
      <div className="glass w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold" style={{ color: '#1A2E23' }}>
            Upload SDS
          </h2>
          <button onClick={onClose} className="btn-glass p-1.5 rounded-lg">
            <XCircle size={16} />
          </button>
        </div>

        <p className="text-sm" style={{ color: '#5A6E62' }}>
          Uploading SDS for: <strong style={{ color: '#2D7A4F' }}>{item?.name}</strong>
        </p>

        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files[0];
            if (file) setFileName(file.name);
          }}
          className={cn(
            'rounded-lg p-8 text-center border-2 border-dashed cursor-pointer transition-all',
            dragOver
              ? 'border-[#2D7A4F] bg-[rgba(45,122,79,0.06)]'
              : 'border-[rgba(0,40,20,0.12)] hover:border-[rgba(45,122,79,0.30)]'
          )}
        >
          <Upload size={28} className="mx-auto mb-3" style={{ color: dragOver ? '#2D7A4F' : '#8A9B90' }} />
          {fileName ? (
            <p className="text-sm font-medium" style={{ color: '#16A34A' }}>{fileName}</p>
          ) : (
            <>
              <p className="text-sm" style={{ color: '#5A6E62' }}>
                Drag & drop SDS file here, or click to browse
              </p>
              <p className="text-xs mt-1" style={{ color: '#8A9B90' }}>PDF, max 10 MB</p>
            </>
          )}
          <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) setFileName(file.name);
          }} />
        </div>

        {fileName && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs uppercase tracking-wider mb-1 block" style={{ color: '#8A9B90' }}>SDS Version</label>
              <input
                type="text"
                placeholder="e.g., 5.0"
                className={inputClass}
                style={{ color: '#1A2E23' }}
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wider mb-1 block" style={{ color: '#8A9B90' }}>Date</label>
              <input
                type="date"
                defaultValue={new Date().toISOString().slice(0, 10)}
                className={inputClass}
                style={{ color: '#1A2E23' }}
              />
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={onClose} className="btn-glass flex-1 py-2 text-sm">Cancel</button>
          <button
            onClick={onClose}
            disabled={!fileName}
            className="btn-brass flex-1 py-2 text-sm flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            <CheckCircle size={13} /> Save SDS
          </button>
        </div>
      </div>
    </div>
  );
}

// -- Page -----------------------------------------

export function SDSLibrary() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const withSDS = mockSDSItems.filter((i) => !!i.sds_file_id);
  const missingSDS = mockSDSItems.filter((i) => !i.sds_file_id);
  const coverage = Math.round((withSDS.length / mockSDSItems.length) * 100);

  const filteredWith = withSDS.filter((i) =>
    !search || i.name.toLowerCase().includes(search.toLowerCase()) ||
    (i.cas_number ?? '').includes(search)
  );
  const filteredMissing = missingSDS.filter((i) =>
    !search || i.name.toLowerCase().includes(search.toLowerCase()) ||
    (i.cas_number ?? '').includes(search)
  );

  return (
    <div className="space-y-5">
      {/* Back nav */}
      <button
        onClick={() => navigate('/compliance')}
        className="flex items-center gap-2 text-sm transition-colors"
        style={{ color: '#5A6E62' }}
      >
        <ArrowLeft size={16} />
        Back to Compliance Hub
      </button>

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ color: '#1A2E23' }}>SDS Library</h1>
      </div>

      {/* Gap analysis summary */}
      <GlassCard hoverable={false} padding="p-5">
        <div className="flex items-center gap-6 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium" style={{ color: '#5A6E62' }}>
                SDS Coverage
              </p>
              <p className="text-lg font-bold" style={{ color: '#1A2E23' }}>{coverage}%</p>
            </div>
            <div className="h-3 rounded-full overflow-hidden" style={{ background: 'rgba(0,40,20,0.06)' }}>
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${coverage}%`,
                  background: coverage >= 90 ? '#16A34A' : coverage >= 70 ? '#CA8A04' : '#DC2626',
                }}
              />
            </div>
            <p className="text-xs mt-2" style={{ color: '#8A9B90' }}>
              {withSDS.length}/{mockSDSItems.length} items have SDS on file
            </p>
          </div>
          <div className="flex gap-4 text-center">
            <div>
              <p className="text-2xl font-bold" style={{ color: '#16A34A' }}>{withSDS.length}</p>
              <p className="text-xs" style={{ color: '#8A9B90' }}>Have SDS</p>
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: '#DC2626' }}>{missingSDS.length}</p>
              <p className="text-xs" style={{ color: '#8A9B90' }}>Missing</p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Search */}
      <div
        className="flex items-center gap-2 px-3 py-2 rounded-lg max-w-sm"
        style={{ background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(0,40,20,0.10)' }}
      >
        <Search size={14} style={{ color: '#8A9B90' }} />
        <input
          type="text"
          placeholder="Search by name or CAS #..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-transparent text-sm outline-none"
          style={{ color: '#1A2E23' }}
        />
      </div>

      {/* Missing SDS Section */}
      {filteredMissing.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={16} style={{ color: '#DC2626' }} />
            <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#DC2626' }}>
              Items Missing SDS ({filteredMissing.length})
            </h2>
          </div>
          <div className="glass overflow-hidden">
            <table className="glass-table w-full text-left">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>CAS #</th>
                  <th>Vendor</th>
                  <th>Version</th>
                  <th>Last Updated</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMissing.map((item) => (
                  <SDSRow key={item.id} item={item} onUpload={setUploadingId} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Items WITH SDS */}
      {filteredWith.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle size={16} style={{ color: '#16A34A' }} />
            <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#16A34A' }}>
              Items With SDS ({filteredWith.length})
            </h2>
          </div>
          <div className="glass overflow-hidden">
            <table className="glass-table w-full text-left">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>CAS #</th>
                  <th>Vendor</th>
                  <th>Version</th>
                  <th>Last Updated</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredWith.map((item) => (
                  <SDSRow key={item.id} item={item} onUpload={setUploadingId} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upload modal */}
      {uploadingId && (
        <UploadDropzone itemId={uploadingId} onClose={() => setUploadingId(null)} />
      )}
    </div>
  );
}
