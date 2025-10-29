import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Result, ResultEntry, ResultStatus } from '@/data/results';
import { defaultEntriesFor, todayISO } from '@/data/results';

type Props = {
  open: boolean;
  initial?: Partial<Result>; // if id present -> edit mode
  onClose: () => void;
  onSave: (data: Result) => void;
};

const PRODUCTS = ['Blocks','Pavers','Aggregates','Kerbs','Flagstone','Dynamic'];
const TESTS = ['Compression','Dimensions','Sieve Analysis','Density','Flexural Strength','Custom'];

export default function ResultEntryModal({ open, initial, onClose, onSave }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const isEdit = !!initial?.id;

  const [form, setForm] = useState<Result>({
    id: (initial?.id as string) || '',
    memoRef: initial?.memoRef ?? '',
    sampleId: initial?.sampleId ?? '',
    productType: initial?.productType ?? 'Blocks',
    testType: initial?.testType ?? 'Compression',
    unit: initial?.unit ?? undefined,
    entries: (initial?.entries as ResultEntry[]) ?? defaultEntriesFor(initial?.testType ?? 'Compression'),
    remarks: initial?.remarks ?? '',
    status: (initial?.status as ResultStatus) ?? 'Draft',
    testedOn: initial?.testedOn ?? todayISO(),
    testedBy: initial?.testedBy ?? '',
    createdAt: initial?.createdAt ?? new Date().toISOString(),
  });

  useEffect(() => {
    if (open) {
      setForm((f) => ({
        ...f,
        id: initial?.id ?? '',
        memoRef: initial?.memoRef ?? '',
        sampleId: initial?.sampleId ?? '',
        productType: initial?.productType ?? 'Blocks',
        testType: initial?.testType ?? 'Compression',
        unit: initial?.unit ?? undefined,
        entries: (initial?.entries as ResultEntry[]) ?? defaultEntriesFor(initial?.testType ?? 'Compression'),
        remarks: initial?.remarks ?? '',
        status: (initial?.status as ResultStatus) ?? 'Draft',
        testedOn: initial?.testedOn ?? todayISO(),
        testedBy: initial?.testedBy ?? '',
        createdAt: initial?.createdAt ?? new Date().toISOString(),
      }));
      setTimeout(() => ref.current?.querySelector<HTMLInputElement>('input[name="memoRef"]')?.focus(), 40);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  function set<K extends keyof Result>(k: K, v: Result[K]) { setForm((f) => ({ ...f, [k]: v })); }

  function onChangeTest(tt: string) {
    set('testType', tt);
    const keys = defaultEntriesFor(tt);
    if (keys.length) set('entries', keys);
  }

  const errors = useMemo(() => {
    const e: Partial<Record<keyof Result, string>> = {};
    const req = (v?: string) => (v && String(v).trim() ? '' : 'Required');
    if (req(form.memoRef)) e.memoRef = 'Required';
    if (req(form.sampleId)) e.sampleId = 'Required';
    if (req(form.testedOn)) e.testedOn = 'Required';
    if (req(form.testedBy)) e.testedBy = 'Required';
    return e;
  }, [form]);

  function addRow() { setForm((f) => ({ ...f, entries: [...f.entries, { key: '', value: '' }] })); }
  function delRow(i: number) { setForm((f) => ({ ...f, entries: f.entries.filter((_, idx) => idx !== i) })); }

  function submit() {
    if (Object.keys(errors).length) return;
    // fill id for create case
    const payload: Result = { ...form, id: form.id || cryptoRandom() };
    onSave(payload);
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal role="dialog">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={ref} className="relative g-card w-full max-w-4xl">
        <header className="px-5 py-4 border-b" style={{ borderColor: 'var(--g-border)' }}>
          <div className="text-sm font-semibold">{isEdit ? 'Edit Test Result' : 'New Test Result'}</div>
          <div className="text-[12px] g-muted">{isEdit ? 'Update readings and remarks, then Save.' : 'Enter readings and remarks, then Submit.'}</div>
        </header>

        <div className="p-5 space-y-6 max-h-[70vh] overflow-y-auto">
          <section>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="g-label">Memo Ref<span className="text-red-500">*</span></label>
                <input name="memoRef" className={`g-input w-full ${errors.memoRef ? 'g-input-error' : ''}`} value={form.memoRef} onChange={(e) => set('memoRef', e.target.value)} />
                {errors.memoRef && <div className="g-error">{errors.memoRef}</div>}
              </div>
              <div>
                <label className="g-label">Sample ID<span className="text-red-500">*</span></label>
                <input className={`g-input w-full ${errors.sampleId ? 'g-input-error' : ''}`} value={form.sampleId} onChange={(e) => set('sampleId', e.target.value)} />
                {errors.sampleId && <div className="g-error">{errors.sampleId}</div>}
              </div>
              <div>
                <label className="g-label">Test Type</label>
                <select className="g-input w-full" value={form.testType} onChange={(e) => onChangeTest(e.target.value)}>
                  {TESTS.map((t) => (<option key={t} value={t}>{t}</option>))}
                </select>
              </div>
              <div>
                <label className="g-label">Product Type</label>
                <select className="g-input w-full" value={form.productType} onChange={(e) => set('productType', e.target.value as any)}>
                  {PRODUCTS.map((p) => (<option key={p} value={p}>{p}</option>))}
                </select>
              </div>
            </div>
          </section>

          <section>
            <div className="text-sm font-semibold mb-3">Measurements</div>
            <div className="space-y-2">
              {form.entries.map((row, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <input className="g-input col-span-5" value={row.key} onChange={(e) => setForm((f) => { const copy = [...f.entries]; copy[i] = { ...copy[i], key: e.target.value }; return { ...f, entries: copy }; })} placeholder="Parameter (e.g., Strength)" />
                  <input className="g-input col-span-5" value={row.value} onChange={(e) => setForm((f) => { const copy = [...f.entries]; copy[i] = { ...copy[i], value: e.target.value }; return { ...f, entries: copy }; })} placeholder="Value" />
                  <button className="g-btn-ghost col-span-2" onClick={() => delRow(i)}>Remove</button>
                </div>
              ))}
              <button className="g-btn-ghost" onClick={addRow}>+ Add Row</button>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="g-label">Remarks</label>
              <textarea className="g-input w-full min-h-[100px]" value={form.remarks} onChange={(e) => set('remarks', e.target.value)} />
            </div>
            <div className="space-y-2">
              <div>
                <label className="g-label">Tested On<span className="text-red-500">*</span></label>
                <input type="date" className={`g-input w-full ${errors.testedOn ? 'g-input-error' : ''}`} value={form.testedOn} onChange={(e) => set('testedOn', e.target.value)} />
                {errors.testedOn && <div className="g-error">{errors.testedOn}</div>}
              </div>
              <div>
                <label className="g-label">Tested By<span className="text-red-500">*</span></label>
                <input className={`g-input w-full ${errors.testedBy ? 'g-input-error' : ''}`} value={form.testedBy} onChange={(e) => set('testedBy', e.target.value)} />
                {errors.testedBy && <div className="g-error">{errors.testedBy}</div>}
              </div>
              <div>
                <label className="g-label">Status</label>
                <select className="g-input w-full" value={form.status} onChange={(e) => set('status', e.target.value as ResultStatus)}>
                  {(['Draft','Submitted','Approved'] as ResultStatus[]).map((s) => (<option key={s} value={s}>{s}</option>))}
                </select>
              </div>
            </div>
          </section>
        </div>

        <footer className="flex items-center justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: 'var(--g-border)' }}>
          <button className="g-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="g-btn-primary" onClick={submit}>{isEdit ? 'Save' : 'Submit'}</button>
        </footer>
      </div>
    </div>
  );
}

function cryptoRandom(){ try { return crypto.getRandomValues(new Uint32Array(1))[0].toString(16); } catch { return Math.random().toString(16).slice(2); } }
