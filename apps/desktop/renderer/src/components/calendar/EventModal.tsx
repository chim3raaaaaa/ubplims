import React, { useEffect, useRef, useState } from 'react';
import type { CalendarEvent } from '@/data/calendar';

type Props = {
  open: boolean;
  initialDate?: string;  // YYYY-MM-DD
  onClose: () => void;
  onSave: (data: Omit<CalendarEvent, 'id'>) => void;
};

const PRODUCT_TYPES = ['Blocks', 'Pavers', 'Aggregates', 'Kerbs', 'Flagstone', 'Dynamic'];
const TEST_TYPES = ['Compression', 'Dimensions', 'Sieve Analysis', 'Density', 'Flexural Strength', 'Custom'];

export default function EventModal({ open, initialDate, onClose, onSave }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<Omit<CalendarEvent, 'id'>>({
    title: '',
    sampleId: '',
    productType: 'Blocks',
    testType: 'Compression',
    site: '',
    date: initialDate || todayISO(),
    time: '09:00',
  });

  useEffect(() => {
    if (open) {
      setForm((f) => ({ ...f, date: initialDate || todayISO() }));
      setTimeout(() => ref.current?.querySelector<HTMLInputElement>('input[name="title"]')?.focus(), 30);
    }
  }, [open, initialDate]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  const errors = (() => {
    const e: Partial<Record<keyof typeof form, string>> = {};
    const req = (v?: string) => (v && v.trim() ? '' : 'Required');
    if (req(form.title)) e.title = 'Required';
    if (req(form.sampleId)) e.sampleId = 'Required';
    if (req(form.date)) e.date = 'Required';
    if (req(form.site)) e.site = 'Required';
    return e;
  })();

  function submit() {
    if (Object.keys(errors).length) return;
    onSave(form);
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal role="dialog">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={ref} className="relative g-card w-full max-w-xl">
        <header className="px-5 py-4 border-b" style={{ borderColor: 'var(--g-border)' }}>
          <div className="text-sm font-semibold">Schedule Test</div>
          <div className="text-[12px] g-muted">Create a calendar entry</div>
        </header>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="g-label">Title<span className="text-red-500">*</span></label>
            <input name="title" className={`g-input w-full ${errors.title ? 'g-input-error' : ''}`} value={form.title} onChange={(e) => set('title', e.target.value)} />
            {errors.title && <div className="g-error">{errors.title}</div>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="g-label">Sample ID<span className="text-red-500">*</span></label>
              <input className={`g-input w-full ${errors.sampleId ? 'g-input-error' : ''}`} value={form.sampleId} onChange={(e) => set('sampleId', e.target.value)} />
              {errors.sampleId && <div className="g-error">{errors.sampleId}</div>}
            </div>
            <div>
              <label className="g-label">Site / Plant<span className="text-red-500">*</span></label>
              <input className={`g-input w-full ${errors.site ? 'g-input-error' : ''}`} value={form.site} onChange={(e) => set('site', e.target.value)} />
              {errors.site && <div className="g-error">{errors.site}</div>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="g-label">Date<span className="text-red-500">*</span></label>
              <input type="date" className={`g-input w-full ${errors.date ? 'g-input-error' : ''}`} value={form.date} onChange={(e) => set('date', e.target.value)} />
              {errors.date && <div className="g-error">{errors.date}</div>}
            </div>
            <div>
              <label className="g-label">Time</label>
              <input type="time" className="g-input w-full" value={form.time} onChange={(e) => set('time', e.target.value)} />
            </div>
            <div>
              <label className="g-label">Product</label>
              <select className="g-input w-full" value={form.productType} onChange={(e) => set('productType', e.target.value as any)}>
                {PRODUCT_TYPES.map((p) => (<option key={p} value={p}>{p}</option>))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="g-label">Test Type</label>
              <select className="g-input w-full" value={form.testType} onChange={(e) => set('testType', e.target.value)}>
                {TEST_TYPES.map((t) => (<option key={t} value={t}>{t}</option>))}
              </select>
            </div>
            <div>
              <label className="g-label">Notes</label>
              <input className="g-input w-full" placeholder="Optional" />
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: 'var(--g-border)' }}>
          <button className="g-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="g-btn-primary" onClick={submit}>Save</button>
        </footer>
      </div>
    </div>
  );
}

function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth()+1).padStart(2,'0');
  const dd = String(d.getDate()).padStart(2,'0');
  return `${yyyy}-${mm}-${dd}`;
}

