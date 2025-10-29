import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { RefItem, RefKind } from '@/data/reference';

export default function RefEditor({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: RefItem | { kind: RefKind } | null;
  onClose: () => void;
  onSave: (item: RefItem) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isEdit = !!(initial as RefItem)?.id;
  const base = (initial as RefItem) ?? { id: '', kind: 'Product' as RefKind, code: '', name: '', active: true, meta: {} as Record<string,string>, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  const [form, setForm] = useState<RefItem>(base);

  useEffect(() => {
    if (open && initial) {
      const b = (initial as RefItem).id ? (initial as RefItem) : { ...base, kind: (initial as any).kind as RefKind };
      setForm(b as RefItem);
      setTimeout(() => ref.current?.querySelector<HTMLInputElement>('input[name="code"]')?.focus(), 30);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, (initial as any)?.id, (initial as any)?.kind]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const fields = useMemo(() => {
    // Extra meta fields suggested by kind (optional)
    switch (form.kind) {
      case 'Machine': return ['make','serial','capacity'];
      case 'TestType': return ['unit','method'];
      case 'Mould': return ['size','ref'];
      case 'Site': return ['address','contact'];
      default: return ['note'];
    }
  }, [form.kind]);

  function set<K extends keyof RefItem>(k: K, v: RefItem[K]) { setForm(f => ({ ...f, [k]: v })); }
  function setMeta(k: string, v: string) { setForm(f => ({ ...f, meta: { ...(f.meta ?? {}), [k]: v } })); }

  function save() {
    if (!form.code.trim() || !form.name.trim()) return;
    onSave({ ...form });
    onClose();
  }

  if (!open || !initial) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal role="dialog">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={ref} className="relative g-card w-full max-w-2xl">
        <header className="px-5 py-4 border-b" style={{ borderColor: 'var(--g-border)' }}>
          <div className="text-sm font-semibold">{isEdit ? 'Edit' : 'New'} {form.kind}</div>
          <div className="text-[12px] g-muted">Provide code, name and optional attributes.</div>
        </header>
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="g-label">Kind</label>
              <select className="g-input w-full" value={form.kind} onChange={(e)=>set('kind', e.target.value as RefItem['kind'])}>
                {(['Product','Standard','Site','Machine','Mould','TestType','Unit'] as RefKind[]).map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div>
              <label className="g-label">Code</label>
              <input name="code" className="g-input w-full" value={form.code} onChange={(e)=>set('code', e.target.value)} placeholder="Unique code" />
            </div>
            <div>
              <label className="g-label">Name</label>
              <input className="g-input w-full" value={form.name} onChange={(e)=>set('name', e.target.value)} placeholder="Display name" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map(k => (
              <div key={k}>
                <label className="g-label">{k}</label>
                <input className="g-input w-full" value={(form.meta ?? {})[k] ?? ''} onChange={(e)=>setMeta(k, e.target.value)} />
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label className="g-label">Active</label>
            <input type="checkbox" checked={form.active} onChange={(e)=>set('active', e.target.checked)} />
          </div>
        </div>
        <footer className="flex items-center justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: 'var(--g-border)' }}>
          <button className="g-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="g-btn-primary" onClick={save} disabled={!form.code || !form.name}>Save</button>
        </footer>
      </div>
    </div>
  );
}

