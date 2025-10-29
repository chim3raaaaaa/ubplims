import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { MixDesign, MixStatus, ProductType } from '@/data/mixDesigns';

export default function MixModal({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial?: MixDesign | null;
  onClose: () => void;
  onSave: (m: MixDesign) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isEdit = !!initial;
  const [form, setForm] = useState<MixDesign>(() => initial ?? {
    id: '',
    mixCode: '',
    productType: 'Blocks',
    targetStrengthMPa: 25,
    slump: 'S2',
    notes: '',
    cementKg: 350,
    waterKg: 175,
    sandKg: 650,
    aggregateKg: 1050,
    admixtureKg: 0,
    wOverC: 0.5,
    status: 'Draft',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    approvedAt: undefined,
    approvedBy: undefined,
  });

  useEffect(() => {
    if (open) {
      setForm(initial ?? {
        id: '',
        mixCode: '',
        productType: 'Blocks',
        targetStrengthMPa: 25,
        slump: 'S2',
        notes: '',
        cementKg: 350,
        waterKg: 175,
        sandKg: 650,
        aggregateKg: 1050,
        admixtureKg: 0,
        wOverC: 0.5,
        status: 'Draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      setTimeout(() => ref.current?.querySelector<HTMLInputElement>('input[name="mixCode"]')?.focus(), 40);
    }
  }, [open, initial]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  function set<K extends keyof MixDesign>(k: K, v: MixDesign[K]) { setForm(f => ({ ...f, [k]: v })); }

  const products: ProductType[] = ['Blocks','Pavers','Aggregates','Kerbs','Flagstone'];
  const statuses: MixStatus[] = ['Draft','Pending','Approved','Archived'];

  const errors = useMemo(() => {
    const e: Partial<Record<keyof MixDesign, string>> = {};
    if (!form.mixCode.trim()) e.mixCode = 'Required';
    if (!form.targetStrengthMPa || form.targetStrengthMPa <= 0) e.targetStrengthMPa = 'Invalid';
    if (!form.cementKg || form.cementKg <= 0) e.cementKg = 'Invalid';
    if (!form.waterKg || form.waterKg <= 0) e.waterKg = 'Invalid';
    if (!form.sandKg || form.sandKg <= 0) e.sandKg = 'Invalid';
    if (!form.aggregateKg || form.aggregateKg <= 0) e.aggregateKg = 'Invalid';
    return e;
  }, [form]);

  const wOverC = useMemo(() => (form.cementKg > 0 ? +(form.waterKg / form.cementKg).toFixed(2) : 0), [form.cementKg, form.waterKg]);

  function save() {
    if (Object.keys(errors).length) return;
    onSave({ ...form, wOverC });
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal role="dialog">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={ref} className="relative g-card w-full max-w-4xl">
        <header className="px-5 py-4 border-b" style={{ borderColor: 'var(--g-border)' }}>
          <div className="text-sm font-semibold">{isEdit ? 'Edit Mix Design' : 'New Mix Design'}</div>
          <div className="text-[12px] g-muted">Enter target strength and material proportions per m³.</div>
        </header>

        <div className="p-5 space-y-6 max-h-[70vh] overflow-y-auto">
          <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="g-label">Mix Code</label>
              <input name="mixCode" className={`g-input w-full ${errors.mixCode ? 'g-input-error' : ''}`} value={form.mixCode} onChange={(e)=>set('mixCode', e.target.value)} placeholder="e.g., B25" />
              {errors.mixCode && <div className="g-error">{errors.mixCode}</div>}
            </div>
            <div>
              <label className="g-label">Product</label>
              <select className="g-input w-full" value={form.productType} onChange={(e)=>set('productType', e.target.value as ProductType)}>
                {products.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="g-label">Target Strength (MPa)</label>
              <input type="number" className={`g-input w-full ${errors.targetStrengthMPa ? 'g-input-error' : ''}`} value={form.targetStrengthMPa} onChange={(e)=>set('targetStrengthMPa', Number(e.target.value))} />
              {errors.targetStrengthMPa && <div className="g-error">{errors.targetStrengthMPa}</div>}
            </div>
            <div>
              <label className="g-label">Slump</label>
              <input className="g-input w-full" value={form.slump ?? ''} onChange={(e)=>set('slump', e.target.value)} placeholder="e.g., S2" />
            </div>
          </section>

          <section>
            <div className="text-sm font-semibold mb-2">Proportions per m³</div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div><label className="g-label">Cement (kg)</label><input type="number" className={`g-input w-full ${errors.cementKg ? 'g-input-error' : ''}`} value={form.cementKg} onChange={(e)=>set('cementKg', Number(e.target.value))} /></div>
              <div><label className="g-label">Water (kg)</label><input type="number" className={`g-input w-full ${errors.waterKg ? 'g-input-error' : ''}`} value={form.waterKg} onChange={(e)=>set('waterKg', Number(e.target.value))} /></div>
              <div><label className="g-label">Sand (kg)</label><input type="number" className={`g-input w-full ${errors.sandKg ? 'g-input-error' : ''}`} value={form.sandKg} onChange={(e)=>set('sandKg', Number(e.target.value))} /></div>
              <div><label className="g-label">Aggregate (kg)</label><input type="number" className={`g-input w-full ${errors.aggregateKg ? 'g-input-error' : ''}`} value={form.aggregateKg} onChange={(e)=>set('aggregateKg', Number(e.target.value))} /></div>
              <div><label className="g-label">Admixture (kg)</label><input type="number" className="g-input w-full" value={form.admixtureKg ?? 0} onChange={(e)=>set('admixtureKg', Number(e.target.value))} /></div>
            </div>
            <div className="text-[12px] g-muted mt-2">Computed W/C: <span className="font-semibold">{wOverC.toFixed(2)}</span></div>
          </section>

          <section>
            <div className="text-sm font-semibold mb-2">Notes</div>
            <textarea className="g-input w-full min-h-[90px]" value={form.notes ?? ''} onChange={(e)=>set('notes', e.target.value)} placeholder="Remarks, curing, cement type, etc." />
          </section>

          <section>
            <div className="text-sm font-semibold mb-2">Status</div>
            <div className="flex flex-wrap gap-2">
              {(['Draft','Pending','Approved','Archived'] as MixStatus[]).map(s => (
                <button key={s} className={`px-3 py-1 rounded-md text-sm border ${form.status===s ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300'}`} onClick={()=>set('status', s)}>{s}</button>
              ))}
            </div>
          </section>
        </div>

        <footer className="flex items-center justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: 'var(--g-border)' }}>
          <button className="g-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="g-btn-primary" onClick={save}>Save</button>
        </footer>
      </div>
    </div>
  );
}

