import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Role } from '@/data/users';
import { allPermissions } from '@/data/users';

export default function RoleModal({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: Role | null;
  onClose: () => void;
  onSave: (r: Role) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isEdit = !!initial;
  const [form, setForm] = useState<Role>(initial ?? {
    id: '' as any,
    description: '',
    permissions: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  useEffect(() => {
    if (open) {
      setForm(initial ?? {
        id: '' as any,
        description: '',
        permissions: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      setTimeout(() => ref.current?.querySelector<HTMLInputElement>('input[name="roleId"]')?.focus(), 40);
    }
  }, [open, initial]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  function set<K extends keyof Role>(k: K, v: Role[K]) { setForm(f => ({ ...f, [k]: v })); }
  function togglePerm(p: string) {
    setForm(f => ({ ...f, permissions: f.permissions.includes(p) ? f.permissions.filter(x => x !== p) : [...f.permissions, p] }));
  }

  const perms = useMemo(() => allPermissions(), []);

  function save() { if (!String(form.id).trim()) return; onSave(form); onClose(); }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal role="dialog">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={ref} className="relative g-card w-full max-w-3xl">
        <header className="px-5 py-4 border-b" style={{ borderColor: 'var(--g-border)' }}>
          <div className="text-sm font-semibold">{isEdit ? 'Edit Role' : 'New Role'}</div>
          <div className="text-[12px] g-muted">Set permissions for this role.</div>
        </header>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="g-label">Role ID</label>
              <input name="roleId" className="g-input w-full" value={form.id} onChange={(e)=>set('id', e.target.value as any)} placeholder="e.g., Supervisor" />
            </div>
            <div>
              <label className="g-label">Description</label>
              <input className="g-input w-full" value={form.description ?? ''} onChange={(e)=>set('description', e.target.value)} />
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold mb-2">Permissions</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {perms.map(p => (
                <label key={p} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.permissions.includes(p)} onChange={()=>togglePerm(p)} />
                  <span>{p}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: 'var(--g-border)' }}>
          <button className="g-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="g-btn-primary" onClick={save}>Save</button>
        </footer>
      </div>
    </div>
  );
}

