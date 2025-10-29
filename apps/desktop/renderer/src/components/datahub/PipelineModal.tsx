import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Pipeline, SourceKind, TargetKind } from '@/data/dataHub';
import { cryptoRandom } from '@/data/dataHub';

const SOURCES: SourceKind[] = ['CSV','Excel','OneDrive','IQY','API'];
const TARGETS: TargetKind[] = ['Memos','Results','Mix Designs','Reference Data','Custom'];

export default function PipelineModal({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial?: Pipeline | null;
  onClose: () => void;
  onSave: (p: Pipeline) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isEdit = !!initial;
  const [form, setForm] = useState<Pipeline>(() => (initial ?? {
    id: cryptoRandom(),
    name: '',
    enabled: true,
    source: { kind: 'CSV', path: '' },
    target: { kind: 'Memos', table: '' },
    mapping: [{ from: '', to: '' }],
    schedule: 'Daily 08:00',
    status: 'Idle',
    lastRun: undefined,
    lastMessage: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));

  useEffect(() => {
    if (open) {
      setForm(initial ?? {
        id: cryptoRandom(),
        name: '',
        enabled: true,
        source: { kind: 'CSV', path: '' },
        target: { kind: 'Memos', table: '' },
        mapping: [{ from: '', to: '' }],
        schedule: 'Daily 08:00',
        status: 'Idle',
        lastRun: undefined,
        lastMessage: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      setTimeout(() => ref.current?.querySelector<HTMLInputElement>('input[name="name"]')?.focus(), 40);
    }
  }, [open, initial]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  function set<K extends keyof Pipeline>(k: K, v: Pipeline[K]) { setForm(f => ({ ...f, [k]: v })); }
  function setSrc<K extends keyof Pipeline['source']>(k: K, v: Pipeline['source'][K]) { setForm(f => ({ ...f, source: { ...f.source, [k]: v } })); }
  function setDst<K extends keyof Pipeline['target']>(k: K, v: Pipeline['target'][K]) { setForm(f => ({ ...f, target: { ...f.target, [k]: v } })); }

  const valid = useMemo(() => {
    return form.name.trim() && form.source.kind && form.target.kind && form.mapping.every(m => m.from.trim() && m.to.trim());
  }, [form]);

  function addMap(){ setForm(f => ({ ...f, mapping: [...f.mapping, { from:'', to:'' }] })); }
  function delMap(i: number){ setForm(f => ({ ...f, mapping: f.mapping.filter((_,idx)=>idx!==i) })); }

  function save(){
    if (!valid) return;
    onSave(form);
    onClose();
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal role="dialog">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={ref} className="relative g-card w-full max-w-3xl">
        <header className="px-5 py-4 border-b" style={{ borderColor: 'var(--g-border)' }}>
          <div className="text-sm font-semibold">{isEdit ? 'Edit Pipeline' : 'New Pipeline'}</div>
          <div className="text-[12px] g-muted">Define source, target and column mappings.</div>
        </header>
        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="g-label">Name</label>
              <input name="name" className="g-input w-full" value={form.name} onChange={(e)=>set('name', e.target.value)} />
            </div>
            <div>
              <label className="g-label">Schedule</label>
              <input className="g-input w-full" value={form.schedule ?? ''} onChange={(e)=>set('schedule', e.target.value)} placeholder="e.g., Daily 08:00" />
            </div>
            <div>
              <label className="g-label">Source</label>
              <select className="g-input w-full" value={form.source.kind} onChange={(e)=>setSrc('kind', e.target.value as SourceKind)}>
                {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="g-label">Source Path/URL</label>
              <input className="g-input w-full" value={form.source.path ?? ''} onChange={(e)=>setSrc('path', e.target.value)} placeholder="C:\files\input.csv or https://drive/..." />
            </div>
            <div>
              <label className="g-label">Target</label>
              <select className="g-input w-full" value={form.target.kind} onChange={(e)=>setDst('kind', e.target.value as TargetKind)}>
                {TARGETS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="g-label">Target Table</label>
              <input className="g-input w-full" value={form.target.table ?? ''} onChange={(e)=>setDst('table', e.target.value)} placeholder="optional" />
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold mb-2">Mapping</div>
            <div className="space-y-2">
              {form.mapping.map((m, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <input className="g-input col-span-5" value={m.from} onChange={(e)=>{
                    const next = form.mapping.slice(); next[i] = { ...next[i], from: e.target.value }; set('mapping', next);
                  }} placeholder="Source column (e.g., MemoRef)" />
                  <div className="text-center col-span-2 text-[12px] g-muted">→</div>
                  <input className="g-input col-span-5" value={m.to} onChange={(e)=>{
                    const next = form.mapping.slice(); next[i] = { ...next[i], to: e.target.value }; set('mapping', next);
                  }} placeholder="Target field (e.g., memoRef)" />
                  <button className="g-btn-ghost col-span-12 md:col-span-12" onClick={()=>delMap(i)}>Remove</button>
                </div>
              ))}
              <button className="g-btn-ghost" onClick={addMap}>+ Add Mapping</button>
            </div>
          </div>
        </div>
        <footer className="flex items-center justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: 'var(--g-border)' }}>
          <button className="g-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="g-btn-primary" onClick={save} disabled={!valid}>Save</button>
        </footer>
      </div>
    </div>
  );
}

