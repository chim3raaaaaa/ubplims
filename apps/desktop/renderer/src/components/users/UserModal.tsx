import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User, Role, RoleId } from '@/data/users';

export default function UserModal({
  open,
  initial,
  roles,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: User | null;
  roles: Role[];
  onClose: () => void;
  onSave: (u: User) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isEdit = !!initial?.id;
  const [form, setForm] = useState<User>(() => initial ?? ({
    id: '',
    name: '',
    email: '',
    phone: '',
    department: '',
    sites: [],
    role: 'Viewer',
    status: 'Invited',
    lastLogin: undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } as User));

  useEffect(() => {
    if (open) {
      setForm(initial ?? ({
        id: '',
        name: '',
        email: '',
        phone: '',
        department: '',
        sites: [],
        role: 'Viewer',
        status: 'Invited',
        lastLogin: undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as User));
      setTimeout(() => ref.current?.querySelector<HTMLInputElement>('input[name="name"]')?.focus(), 40);
    }
  }, [open, initial]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  function set<K extends keyof User>(k: K, v: User[K]) { setForm(f => ({ ...f, [k]: v })); }
  const siteStr = useMemo(() => (form.sites ?? []).join(', '), [form.sites]);

  const errors = useMemo(() => {
    const e: Partial<Record<keyof User, string>> = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.email.trim() || !form.email.includes('@')) e.email = 'Invalid email';
    return e;
  }, [form.name, form.email]);

  function save() {
    if (Object.keys(errors).length) return;
    const payload: User = { ...form, sites: siteStr.split(',').map(s => s.trim()).filter(Boolean) };
    onSave(payload);
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal role="dialog">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={ref} className="relative g-card w-full max-w-3xl">
        <header className="px-5 py-4 border-b" style={{ borderColor: 'var(--g-border)' }}>
          <div className="text-sm font-semibold">{isEdit ? 'Edit User' : 'New User'}</div>
          <div className="text-[12px] g-muted">Provide account details and role assignment.</div>
        </header>

        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="g-label">Name</label>
              <input name="name" className={`g-input w-full ${errors.name ? 'g-input-error' : ''}`} value={form.name} onChange={(e)=>set('name', e.target.value)} />
              {errors.name && <div className="g-error">{errors.name}</div>}
            </div>
            <div>
              <label className="g-label">Email</label>
              <input className={`g-input w-full ${errors.email ? 'g-input-error' : ''}`} value={form.email} onChange={(e)=>set('email', e.target.value)} />
              {errors.email && <div className="g-error">{errors.email}</div>}
            </div>
            <div>
              <label className="g-label">Phone</label>
              <input className="g-input w-full" value={form.phone ?? ''} onChange={(e)=>set('phone', e.target.value)} />
            </div>
            <div>
              <label className="g-label">Department</label>
              <input className="g-input w-full" value={form.department ?? ''} onChange={(e)=>set('department', e.target.value)} />
            </div>
            <div>
              <label className="g-label">Sites (comma-separated)</label>
              <input className="g-input w-full" value={siteStr} onChange={(e)=>set('sites', e.target.value.split(',').map(s => s.trim()))} placeholder="e.g., TRI, STJ" />
            </div>
            <div>
              <label className="g-label">Role</label>
              <select className="g-input w-full" value={form.role} onChange={(e)=>set('role', e.target.value as RoleId)}>
                {roles.map(r => <option key={r.id} value={r.id}>{r.id}</option>)}
              </select>
            </div>
          </div>

          <div className="text-[12px] g-muted">Current status: <span className="font-semibold">{form.status}</span></div>
        </div>

        <footer className="flex items-center justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: 'var(--g-border)' }}>
          <button className="g-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="g-btn-primary" onClick={save}>Save</button>
        </footer>
      </div>
    </div>
  );
}

