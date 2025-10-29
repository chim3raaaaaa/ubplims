import React, { useEffect, useRef } from 'react';
import type { AuditEvent } from '@/data/audit';

export default function AuditDetail({
  open,
  row,
  onClose,
}: {
  open: boolean;
  row: AuditEvent | null;
  onClose: () => void;
}){
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    setTimeout(()=>ref.current?.querySelector('button[data-close]')?.focus(), 30);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !row) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal role="dialog">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={ref} className="relative g-card w-full max-w-5xl">
        <header className="px-5 py-4 border-b" style={{ borderColor: 'var(--g-border)' }}>
          <div className="text-sm font-semibold">Audit Detail</div>
          <div className="text-[12px] g-muted">{new Date(row.ts).toLocaleString()} • {row.severity} • {row.actor}</div>
        </header>
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-sm font-semibold mb-1">Before</div>
              <pre className="bg-black text-green-400 p-2 rounded-md text-[11px] overflow-auto">{JSON.stringify(row.before ?? {}, null, 2)}</pre>
            </div>
            <div>
              <div className="text-sm font-semibold mb-1">After</div>
              <pre className="bg-black text-green-400 p-2 rounded-md text-[11px] overflow-auto">{JSON.stringify(row.after ?? {}, null, 2)}</pre>
            </div>
          </div>
          {row.note && <div className="text-[13px]"><span className="g-muted">Note:</span> {row.note}</div>}
          {row.entityType && <div className="text-[12px] g-muted">Entity: {row.entityType}{row.entityId ? ` • ${row.entityId}` : ''}</div>}
          {row.ip && <div className="text-[12px] g-muted">IP: {row.ip}</div>}
        </div>
        <footer className="flex items-center justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: 'var(--g-border)' }}>
          <button className="g-btn-primary" data-close onClick={onClose}>Close</button>
        </footer>
      </div>
    </div>
  );
}

