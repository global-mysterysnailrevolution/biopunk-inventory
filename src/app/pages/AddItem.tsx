// ===================================================
// BioPunk IMS -- Add Item Page (/inventory/add)
// ===================================================

import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Search,
  Package,
  FlaskConical,
  Thermometer,
  Calendar,
  ClipboardCheck,
} from 'lucide-react';
import { GlassCard, BrassButton, HazardBadge, NFPADiamond } from '@app/components/ui';
import { cn } from '@app/lib/utils';
import type { GHSPictogram, PhysicalState, ContainerType } from '@shared/types/inventory';

// -- Step Config ----------------------------------

const steps = [
  { label: 'Identify', icon: Search },
  { label: 'Classify', icon: FlaskConical },
  { label: 'Storage', icon: Thermometer },
  { label: 'Tracking', icon: Calendar },
  { label: 'Review', icon: ClipboardCheck },
];

const ghsPictograms: GHSPictogram[] = [
  'explosive', 'flammable', 'oxidizer', 'compressed-gas',
  'corrosive', 'toxic', 'irritant', 'health-hazard', 'environment',
];

const categories = [
  'Chemicals', 'Reagents', 'Consumables', 'Samples', 'Equipment', 'Biologicals', 'Standards',
];

const physicalStates: PhysicalState[] = ['solid', 'liquid', 'gas', 'mixture'];

const containerTypes: ContainerType[] = [
  'bottle', 'vial', 'tube', 'box', 'bag', 'drum', 'cylinder', 'ampule', 'plate', 'flask', 'other',
];

// -- Form State -----------------------------------

interface FormData {
  // Step 1: Identify
  name: string;
  cas_number: string;
  catalog_number: string;
  vendor: string;
  manufacturer: string;

  // Step 2: Classify
  category: string;
  physical_state: PhysicalState | '';
  ghs_pictograms: GHSPictogram[];
  nfpa_health: number;
  nfpa_flammability: number;
  nfpa_instability: number;
  nfpa_special: string;

  // Step 3: Storage
  quantity: string;
  unit: string;
  min_quantity: string;
  max_quantity: string;
  location: string;
  container_type: ContainerType | '';
  storage_conditions: string;
  temp_min: string;
  temp_max: string;

  // Step 4: Tracking
  date_received: string;
  expiration_date: string;
  lot_number: string;
  batch_number: string;
  sds_file: string;
}

const defaultFormData: FormData = {
  name: '',
  cas_number: '',
  catalog_number: '',
  vendor: '',
  manufacturer: '',
  category: '',
  physical_state: '',
  ghs_pictograms: [],
  nfpa_health: 0,
  nfpa_flammability: 0,
  nfpa_instability: 0,
  nfpa_special: '',
  quantity: '',
  unit: 'mL',
  min_quantity: '',
  max_quantity: '',
  location: '',
  container_type: '',
  storage_conditions: '',
  temp_min: '',
  temp_max: '',
  date_received: new Date().toISOString().split('T')[0],
  expiration_date: '',
  lot_number: '',
  batch_number: '',
  sds_file: '',
};

// -- Reusable Input Component ---------------------

function FormField({
  label,
  children,
  hint,
  required,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium uppercase tracking-wide flex items-center gap-1" style={{ color: '#5A6E62' }}>
        {label}
        {required && <span style={{ color: '#DC2626' }}>*</span>}
      </label>
      {children}
      {hint && <p className="text-xs" style={{ color: '#8A9B90' }}>{hint}</p>}
    </div>
  );
}

const inputBaseClass = cn(
  'w-full px-3 py-2 rounded-lg text-sm',
  'bg-white/70 border border-[rgba(0,40,20,0.10)]',
  'placeholder:text-[#8A9B90]',
  'focus:outline-none focus:border-[#2D7A4F] focus:ring-1 focus:ring-[rgba(45,122,79,0.20)]',
  'transition-colors'
);

function TextInput({
  value,
  onChange,
  placeholder,
  type = 'text',
  mono,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  mono?: boolean;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(inputBaseClass, mono && 'font-mono')}
      style={{ color: '#1A2E23' }}
    />
  );
}

function SelectInput({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={inputBaseClass}
      style={{ color: '#1A2E23' }}
    >
      {placeholder && (
        <option value="">
          {placeholder}
        </option>
      )}
      {options.map((opt) => (
        <option key={opt} value={opt.toLowerCase()}>
          {opt}
        </option>
      ))}
    </select>
  );
}

function NFPASelector({
  label,
  value,
  onChange,
  color,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  color: string;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs uppercase tracking-wide" style={{ color: '#5A6E62' }}>{label}</p>
      <div className="flex gap-1">
        {[0, 1, 2, 3, 4].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={cn(
              'w-8 h-8 rounded-md text-sm font-bold transition-all',
              value === n
                ? 'border-2 scale-110'
                : 'border border-[rgba(0,40,20,0.10)] hover:border-[rgba(0,40,20,0.20)]'
            )}
            style={
              value === n
                ? { background: `${color}20`, borderColor: color, color }
                : { color: '#5A6E62' }
            }
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

// -- Page -----------------------------------------

export function AddItem() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [form, setForm] = useState<FormData>(defaultFormData);

  const updateForm = (key: keyof FormData, value: FormData[keyof FormData]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const togglePictogram = (p: GHSPictogram) => {
    setForm((prev) => ({
      ...prev,
      ghs_pictograms: prev.ghs_pictograms.includes(p)
        ? prev.ghs_pictograms.filter((x) => x !== p)
        : [...prev.ghs_pictograms, p],
    }));
  };

  const canNext = () => {
    if (currentStep === 0) return form.name.trim().length > 0;
    return true;
  };

  const handleSubmit = () => {
    // In production, POST to API
    navigate('/inventory');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back nav */}
      <button
        onClick={() => navigate('/inventory')}
        className="flex items-center gap-2 text-sm transition-colors"
        style={{ color: '#5A6E62' }}
      >
        <ArrowLeft size={16} />
        Back to Inventory
      </button>

      {/* Header */}
      <div className="flex items-center gap-3">
        <Package size={24} style={{ color: '#2D7A4F' }} />
        <h1 className="text-2xl font-bold" style={{ color: '#1A2E23' }}>Add New Item</h1>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {steps.map((step, i) => {
          const StepIcon = step.icon;
          const isComplete = i < currentStep;
          const isCurrent = i === currentStep;
          return (
            <div key={step.label} className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => i < currentStep && setCurrentStep(i)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                )}
                style={
                  isComplete
                    ? { background: 'rgba(45,122,79,0.10)', color: '#2D7A4F', cursor: 'pointer' }
                    : isCurrent
                    ? { background: 'rgba(45,122,79,0.15)', color: '#2D7A4F', outline: '1.5px solid rgba(45,122,79,0.40)' }
                    : { background: 'rgba(0,40,20,0.04)', color: '#8A9B90' }
                }
              >
                {isComplete ? (
                  <Check size={14} />
                ) : (
                  <StepIcon size={14} />
                )}
                {step.label}
              </button>
              {i < steps.length - 1 && (
                <div
                  className="w-8 h-px"
                  style={{ background: i < currentStep ? 'rgba(45,122,79,0.4)' : 'rgba(0,40,20,0.08)' }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step Content */}
      <GlassCard hoverable={false}>
        {/* Step 1: Identify */}
        {currentStep === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold mb-4" style={{ color: '#1A2E23' }}>Identify the Item</h2>
            <FormField label="Item Name" required>
              <TextInput
                value={form.name}
                onChange={(v) => updateForm('name', v)}
                placeholder="e.g., Ethanol (200 proof)"
              />
            </FormField>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="CAS Number" hint="Auto-lookup available for registered chemicals">
                <TextInput
                  value={form.cas_number}
                  onChange={(v) => updateForm('cas_number', v)}
                  placeholder="e.g., 64-17-5"
                  mono
                />
              </FormField>
              <FormField label="Catalog Number">
                <TextInput
                  value={form.catalog_number}
                  onChange={(v) => updateForm('catalog_number', v)}
                  placeholder="e.g., E7023-500ML"
                  mono
                />
              </FormField>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Vendor">
                <TextInput
                  value={form.vendor}
                  onChange={(v) => updateForm('vendor', v)}
                  placeholder="e.g., Sigma-Aldrich"
                />
              </FormField>
              <FormField label="Manufacturer">
                <TextInput
                  value={form.manufacturer}
                  onChange={(v) => updateForm('manufacturer', v)}
                  placeholder="e.g., MilliporeSigma"
                />
              </FormField>
            </div>
          </div>
        )}

        {/* Step 2: Classify */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold mb-4" style={{ color: '#1A2E23' }}>Classification</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Category" required>
                <SelectInput
                  value={form.category}
                  onChange={(v) => updateForm('category', v)}
                  options={categories}
                  placeholder="Select category..."
                />
              </FormField>
              <FormField label="Physical State">
                <SelectInput
                  value={form.physical_state}
                  onChange={(v) => updateForm('physical_state', v as PhysicalState)}
                  options={physicalStates.map((s) => s.charAt(0).toUpperCase() + s.slice(1))}
                  placeholder="Select state..."
                />
              </FormField>
            </div>

            <FormField label="GHS Pictograms">
              <div className="flex flex-wrap gap-2">
                {ghsPictograms.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePictogram(p)}
                    className={cn(
                      'transition-all rounded-lg p-1',
                      form.ghs_pictograms.includes(p)
                        ? 'ring-2 ring-[#2D7A4F] scale-105'
                        : 'opacity-50 hover:opacity-80'
                    )}
                  >
                    <HazardBadge pictogram={p} size="lg" />
                  </button>
                ))}
              </div>
            </FormField>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide mb-3" style={{ color: '#5A6E62' }}>
                NFPA 704 Ratings
              </p>
              <div className="flex flex-wrap gap-6 items-end">
                <NFPASelector
                  label="Health"
                  value={form.nfpa_health}
                  onChange={(v) => updateForm('nfpa_health', v)}
                  color="#2563EB"
                />
                <NFPASelector
                  label="Flammability"
                  value={form.nfpa_flammability}
                  onChange={(v) => updateForm('nfpa_flammability', v)}
                  color="#DC2626"
                />
                <NFPASelector
                  label="Instability"
                  value={form.nfpa_instability}
                  onChange={(v) => updateForm('nfpa_instability', v)}
                  color="#EAB308"
                />
                <NFPADiamond
                  health={form.nfpa_health}
                  flammability={form.nfpa_flammability}
                  instability={form.nfpa_instability}
                  special={form.nfpa_special || null}
                  size={80}
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Quantity & Storage */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold mb-4" style={{ color: '#1A2E23' }}>Quantity & Storage</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField label="Quantity" required>
                <TextInput
                  value={form.quantity}
                  onChange={(v) => updateForm('quantity', v)}
                  placeholder="e.g., 500"
                  type="number"
                />
              </FormField>
              <FormField label="Unit" required>
                <SelectInput
                  value={form.unit}
                  onChange={(v) => updateForm('unit', v)}
                  options={['mL', 'L', 'g', 'kg', 'mg', 'uL', 'uL', 'units', 'vials', 'tubes', 'pairs', 'tips', 'each']}
                />
              </FormField>
              <FormField label="Container Type">
                <SelectInput
                  value={form.container_type}
                  onChange={(v) => updateForm('container_type', v as ContainerType)}
                  options={containerTypes.map((c) => c.charAt(0).toUpperCase() + c.slice(1))}
                  placeholder="Select container..."
                />
              </FormField>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Min Quantity (Par Level)" hint="Alert when stock drops below this">
                <TextInput
                  value={form.min_quantity}
                  onChange={(v) => updateForm('min_quantity', v)}
                  placeholder="e.g., 100"
                  type="number"
                />
              </FormField>
              <FormField label="Max Quantity">
                <TextInput
                  value={form.max_quantity}
                  onChange={(v) => updateForm('max_quantity', v)}
                  placeholder="e.g., 5000"
                  type="number"
                />
              </FormField>
            </div>
            <FormField label="Storage Location">
              <TextInput
                value={form.location}
                onChange={(v) => updateForm('location', v)}
                placeholder="e.g., Flammable Cabinet A, Shelf 2"
              />
            </FormField>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Temp Min (C)">
                <TextInput
                  value={form.temp_min}
                  onChange={(v) => updateForm('temp_min', v)}
                  placeholder="e.g., 15"
                  type="number"
                />
              </FormField>
              <FormField label="Temp Max (C)">
                <TextInput
                  value={form.temp_max}
                  onChange={(v) => updateForm('temp_max', v)}
                  placeholder="e.g., 25"
                  type="number"
                />
              </FormField>
            </div>
            <FormField label="Storage Conditions">
              <textarea
                value={form.storage_conditions}
                onChange={(e) => updateForm('storage_conditions', e.target.value)}
                placeholder="e.g., Store in flammable cabinet. Keep away from heat sources."
                rows={3}
                className={cn(inputBaseClass, 'resize-none')}
                style={{ color: '#1A2E23' }}
              />
            </FormField>
          </div>
        )}

        {/* Step 4: Dates & Tracking */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold mb-4" style={{ color: '#1A2E23' }}>Dates & Tracking</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Date Received" required>
                <TextInput
                  value={form.date_received}
                  onChange={(v) => updateForm('date_received', v)}
                  type="date"
                />
              </FormField>
              <FormField label="Expiration Date">
                <TextInput
                  value={form.expiration_date}
                  onChange={(v) => updateForm('expiration_date', v)}
                  type="date"
                />
              </FormField>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Lot Number">
                <TextInput
                  value={form.lot_number}
                  onChange={(v) => updateForm('lot_number', v)}
                  placeholder="e.g., SHBK4521"
                  mono
                />
              </FormField>
              <FormField label="Batch Number">
                <TextInput
                  value={form.batch_number}
                  onChange={(v) => updateForm('batch_number', v)}
                  placeholder="e.g., B-2025-1147"
                  mono
                />
              </FormField>
            </div>
            <FormField label="SDS Document" hint="Upload the Safety Data Sheet (PDF)">
              <div
                className="w-full px-4 py-8 rounded-lg text-center border-2 border-dashed cursor-pointer transition-colors"
                style={{
                  background: 'rgba(0,40,20,0.02)',
                  borderColor: 'rgba(0,40,20,0.12)',
                  color: '#5A6E62',
                }}
              >
                <p className="text-sm">Drag & drop SDS file here, or click to browse</p>
                <p className="text-xs mt-1" style={{ color: '#8A9B90' }}>PDF, max 10 MB</p>
              </div>
            </FormField>
          </div>
        )}

        {/* Step 5: Review */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold mb-4" style={{ color: '#1A2E23' }}>Review & Submit</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Identification */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#2D7A4F' }}>Identification</h3>
                <div
                  className="rounded-lg p-3 space-y-1 text-sm"
                  style={{ background: 'rgba(0,40,20,0.03)', border: '1px solid rgba(0,40,20,0.06)' }}
                >
                  <p className="font-medium" style={{ color: '#1A2E23' }}>{form.name || '--'}</p>
                  <p style={{ color: '#5A6E62' }}>CAS: <span className="font-mono">{form.cas_number || '--'}</span></p>
                  <p style={{ color: '#5A6E62' }}>Catalog: <span className="font-mono">{form.catalog_number || '--'}</span></p>
                  <p style={{ color: '#5A6E62' }}>Vendor: {form.vendor || '--'}</p>
                  <p style={{ color: '#5A6E62' }}>Manufacturer: {form.manufacturer || '--'}</p>
                </div>
              </div>

              {/* Classification */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#2D7A4F' }}>Classification</h3>
                <div
                  className="rounded-lg p-3 space-y-2 text-sm"
                  style={{ background: 'rgba(0,40,20,0.03)', border: '1px solid rgba(0,40,20,0.06)' }}
                >
                  <p style={{ color: '#5A6E62' }}>Category: <span className="capitalize" style={{ color: '#1A2E23' }}>{form.category || '--'}</span></p>
                  <p style={{ color: '#5A6E62' }}>State: <span className="capitalize" style={{ color: '#1A2E23' }}>{form.physical_state || '--'}</span></p>
                  {form.ghs_pictograms.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {form.ghs_pictograms.map((p) => (
                        <HazardBadge key={p} pictogram={p} size="sm" />
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <NFPADiamond
                      health={form.nfpa_health}
                      flammability={form.nfpa_flammability}
                      instability={form.nfpa_instability}
                      special={form.nfpa_special || null}
                      size={60}
                    />
                  </div>
                </div>
              </div>

              {/* Storage */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#2D7A4F' }}>Quantity & Storage</h3>
                <div
                  className="rounded-lg p-3 space-y-1 text-sm"
                  style={{ background: 'rgba(0,40,20,0.03)', border: '1px solid rgba(0,40,20,0.06)' }}
                >
                  <p className="font-medium" style={{ color: '#1A2E23' }}>
                    {form.quantity || '0'} {form.unit}
                  </p>
                  <p style={{ color: '#5A6E62' }}>Par: {form.min_quantity || '--'} / Max: {form.max_quantity || '--'}</p>
                  <p style={{ color: '#5A6E62' }}>Location: {form.location || '--'}</p>
                  <p style={{ color: '#5A6E62' }}>Container: <span className="capitalize">{form.container_type || '--'}</span></p>
                  {(form.temp_min || form.temp_max) && (
                    <p style={{ color: '#5A6E62' }}>Temp: {form.temp_min || '?'}C to {form.temp_max || '?'}C</p>
                  )}
                </div>
              </div>

              {/* Tracking */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#2D7A4F' }}>Dates & Tracking</h3>
                <div
                  className="rounded-lg p-3 space-y-1 text-sm"
                  style={{ background: 'rgba(0,40,20,0.03)', border: '1px solid rgba(0,40,20,0.06)' }}
                >
                  <p style={{ color: '#5A6E62' }}>Received: <span style={{ color: '#1A2E23' }}>{form.date_received || '--'}</span></p>
                  <p style={{ color: '#5A6E62' }}>Expires: <span style={{ color: '#1A2E23' }}>{form.expiration_date || '--'}</span></p>
                  <p style={{ color: '#5A6E62' }}>Lot: <span className="font-mono" style={{ color: '#1A2E23' }}>{form.lot_number || '--'}</span></p>
                  <p style={{ color: '#5A6E62' }}>Batch: <span className="font-mono" style={{ color: '#1A2E23' }}>{form.batch_number || '--'}</span></p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div
          className="flex items-center justify-between mt-8 pt-4 border-t"
          style={{ borderColor: 'rgba(0,40,20,0.06)' }}
        >
          <BrassButton
            variant="glass"
            size="md"
            icon={ArrowLeft}
            onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
            disabled={currentStep === 0}
          >
            Back
          </BrassButton>

          {currentStep < steps.length - 1 ? (
            <BrassButton
              variant="glass"
              size="md"
              icon={ArrowRight}
              onClick={() => setCurrentStep((s) => Math.min(steps.length - 1, s + 1))}
              disabled={!canNext()}
            >
              Next
            </BrassButton>
          ) : (
            <BrassButton
              variant="brass"
              size="lg"
              icon={Check}
              onClick={handleSubmit}
            >
              Add to Inventory
            </BrassButton>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
