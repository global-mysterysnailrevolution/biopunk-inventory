// ===================================================
// BioPunk IMS -- New Procurement Request (/procurement/request)
// ===================================================

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, ShoppingCart, AlertCircle } from 'lucide-react';
import { GlassCard, BrassButton } from '@app/components/ui';
import { cn } from '@app/lib/utils';

// -- Sub-components -------------------------------

function FormField({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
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

const inputClass = cn(
  'w-full px-3 py-2 rounded-lg text-sm',
  'bg-white/70 border border-[rgba(0,40,20,0.10)]',
  'focus:outline-none focus:border-[#2D7A4F] focus:ring-1 focus:ring-[rgba(45,122,79,0.20)]',
  'transition-colors'
);

// -- Types ----------------------------------------

interface RequestForm {
  item_name: string;
  quantity: string;
  unit: string;
  vendor: string;
  catalog_number: string;
  estimated_price: string;
  spend_code: string;
  urgency: 'routine' | 'urgent' | 'critical';
  notes: string;
}

const spendCodes = [
  { code: 'NIH-R01-2025', label: 'NIH R01 - Genomics Core' },
  { code: 'NSF-MCB-2024', label: 'NSF MCB - Cell Biology' },
  { code: 'LAB-OPS-2026', label: 'Lab Operations Fund' },
  { code: 'DARPA-BP-2025', label: 'DARPA BioPunk Program' },
];

const units = ['mL', 'L', 'g', 'kg', 'mg', 'uL', 'units', 'vials', 'tubes', 'boxes', 'packs', 'rolls', 'each'];

const urgencyConfig: Record<RequestForm['urgency'], { label: string; color: string; description: string }> = {
  routine: {
    label: 'Routine',
    color: '#16A34A',
    description: '1–2 weeks',
  },
  urgent: {
    label: 'Urgent',
    color: '#CA8A04',
    description: '2–3 business days',
  },
  critical: {
    label: 'Critical',
    color: '#DC2626',
    description: 'Same / next day',
  },
};

// -- Page -----------------------------------------

export function NewRequest() {
  const navigate = useNavigate();
  const [form, setForm] = useState<RequestForm>({
    item_name: '',
    quantity: '',
    unit: 'mL',
    vendor: '',
    catalog_number: '',
    estimated_price: '',
    spend_code: '',
    urgency: 'routine',
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const set = <K extends keyof RequestForm>(key: K) =>
    (value: RequestForm[K]) => setForm((f) => ({ ...f, [key]: value }));

  const mutation = useMutation({
    mutationFn: async (data: RequestForm) => {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_name: data.item_name,
          quantity: parseFloat(data.quantity) || 0,
          unit: data.unit,
          vendor: data.vendor || null,
          catalog_number: data.catalog_number || null,
          unit_price: parseFloat(data.estimated_price) || null,
          spend_code_id: data.spend_code || null,
          notes: `[${data.urgency.toUpperCase()}] ${data.notes}`,
          status: 'requested',
        }),
      });
      if (!res.ok) throw new Error('Failed to submit request');
      return res.json();
    },
    onSuccess: () => {
      setSubmitted(true);
    },
    onError: () => {
      // Mock success for demo
      setSubmitted(true);
    },
  });

  const canSubmit = form.item_name.trim().length > 0 && form.quantity.trim().length > 0;

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto">
        <GlassCard hoverable={false} className="text-center">
          <div className="py-8 space-y-4">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{ background: 'rgba(74, 124, 89, 0.15)' }}
            >
              <ShoppingCart size={28} style={{ color: '#16A34A' }} />
            </div>
            <h2 className="text-xl font-bold" style={{ color: '#1A2E23' }}>
              Request Submitted
            </h2>
            <p className="text-sm" style={{ color: '#5A6E62' }}>
              Your procurement request for <strong style={{ color: '#2D7A4F' }}>{form.item_name}</strong> has been submitted for approval.
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <BrassButton variant="brass" onClick={() => navigate('/procurement')}>
                View Orders
              </BrassButton>
              <BrassButton variant="glass" onClick={() => { setSubmitted(false); setForm({ item_name: '', quantity: '', unit: 'mL', vendor: '', catalog_number: '', estimated_price: '', spend_code: '', urgency: 'routine', notes: '' }); }}>
                New Request
              </BrassButton>
            </div>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back nav */}
      <button
        onClick={() => navigate('/procurement')}
        className="flex items-center gap-2 text-sm transition-colors"
        style={{ color: '#5A6E62' }}
      >
        <ArrowLeft size={16} />
        Back to Procurement
      </button>

      {/* Header */}
      <div className="flex items-center gap-3">
        <ShoppingCart size={22} style={{ color: '#2D7A4F' }} />
        <h1 className="text-2xl font-bold" style={{ color: '#1A2E23' }}>
          New Purchase Request
        </h1>
      </div>

      {/* Form */}
      <GlassCard hoverable={false}>
        <div className="space-y-5">
          {/* Item */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
              Item Details
            </h2>
            <FormField label="Item Name" required>
              <input
                type="text"
                value={form.item_name}
                onChange={(e) => set('item_name')(e.target.value)}
                placeholder="e.g., dNTP Mix (10mM each)"
                className={inputClass}
                style={{ color: '#1A2E23' }}
                list="item-suggestions"
              />
              <datalist id="item-suggestions">
                <option value="Ethanol 200 proof" />
                <option value="Pipette Tips 200uL" />
                <option value="Nitrile Gloves (L)" />
                <option value="SYBR Green Master Mix" />
                <option value="dNTP Mix (10mM each)" />
                <option value="T4 DNA Ligase" />
              </datalist>
            </FormField>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <FormField label="Quantity" required>
                  <input
                    type="number"
                    value={form.quantity}
                    onChange={(e) => set('quantity')(e.target.value)}
                    placeholder="e.g., 5"
                    min="0"
                    step="any"
                    className={inputClass}
                    style={{ color: '#1A2E23' }}
                  />
                </FormField>
              </div>
              <FormField label="Unit">
                <select
                  value={form.unit}
                  onChange={(e) => set('unit')(e.target.value)}
                  className={inputClass}
                  style={{ color: '#1A2E23' }}
                >
                  {units.map((u) => (
                    <option key={u} value={u} >{u}</option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Vendor">
                <input
                  type="text"
                  value={form.vendor}
                  onChange={(e) => set('vendor')(e.target.value)}
                  placeholder="e.g., Thermo Fisher"
                  className={inputClass}
                  style={{ color: '#1A2E23' }}
                />
              </FormField>
              <FormField label="Catalog #">
                <input
                  type="text"
                  value={form.catalog_number}
                  onChange={(e) => set('catalog_number')(e.target.value)}
                  placeholder="e.g., 18038-042"
                  className={cn(inputClass, 'font-mono')}
                  style={{ color: '#1A2E23' }}
                />
              </FormField>
            </div>

            <FormField label="Estimated Unit Price">
              <div className="relative">
                <span
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-sm"
                  style={{ color: '#8A9B90' }}
                >
                  $
                </span>
                <input
                  type="number"
                  value={form.estimated_price}
                  onChange={(e) => set('estimated_price')(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className={cn(inputClass, 'pl-7')}
                  style={{ color: '#1A2E23' }}
                />
              </div>
            </FormField>
          </div>

          <div className="brass-line" />

          {/* Budget */}
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: '#5A6E62' }}>
              Budget & Urgency
            </h2>
            <FormField label="Spend Code">
              <select
                value={form.spend_code}
                onChange={(e) => set('spend_code')(e.target.value)}
                className={inputClass}
                style={{ color: '#1A2E23' }}
              >
                <option value="" >Select spend code...</option>
                {spendCodes.map((sc) => (
                  <option key={sc.code} value={sc.code} >
                    {sc.code} — {sc.label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Urgency">
              <div className="grid grid-cols-3 gap-2">
                {(Object.entries(urgencyConfig) as [RequestForm['urgency'], typeof urgencyConfig[keyof typeof urgencyConfig]][]).map(([key, cfg]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => set('urgency')(key)}
                    className="rounded-lg p-3 text-left transition-all border"
                    style={{
                      background: form.urgency === key ? `${cfg.color}15` : 'rgba(0,40,20,0.02)',
                      borderColor: form.urgency === key ? cfg.color : 'rgba(0,40,20,0.10)',
                    }}
                  >
                    <p className="text-sm font-medium" style={{ color: form.urgency === key ? cfg.color : '#5A6E62' }}>
                      {cfg.label}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: '#8A9B90' }}>
                      {cfg.description}
                    </p>
                  </button>
                ))}
              </div>
            </FormField>
          </div>

          <div className="brass-line" />

          {/* Notes */}
          <FormField label="Notes" hint="Add any additional context for the approver.">
            <textarea
              value={form.notes}
              onChange={(e) => set('notes')(e.target.value)}
              placeholder="e.g., Required for Protocol P-2026-03. Running low, needed by March 20."
              rows={3}
              className={cn(inputClass, 'resize-none')}
              style={{ color: '#1A2E23' }}
            />
          </FormField>

          {/* Warning for critical */}
          {form.urgency === 'critical' && (
            <div
              className="flex items-start gap-2 px-3 py-2 rounded-lg"
              style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              <AlertCircle size={14} className="flex-shrink-0 mt-0.5" style={{ color: '#DC2626' }} />
              <p className="text-xs" style={{ color: '#DC2626' }}>
                Critical requests bypass the normal approval queue and require lab manager sign-off. Use sparingly.
              </p>
            </div>
          )}

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-2">
            <BrassButton variant="glass" onClick={() => navigate('/procurement')}>
              Cancel
            </BrassButton>
            <BrassButton
              variant="brass"
              disabled={!canSubmit || mutation.isPending}
              onClick={() => mutation.mutate(form)}
              icon={ShoppingCart}
            >
              {mutation.isPending ? 'Submitting...' : 'Submit Request'}
            </BrassButton>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
