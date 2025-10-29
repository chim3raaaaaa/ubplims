import React from 'react';
import type { BackupEntry } from '@/data/backup';
import { summarize } from '@/data/backup';

export default function BackupCard({
  b,
  onExport,
  onRestore,
  onDelete,
  selected,
  onSelect,
}: {
  b: BackupEntry;
  onExport: (id: string) => void;
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
  selected?: boolean;
  onSelect?: (id: string, checked: boolean) => void;
}){
  return (
    <div className={`g-card ${selected ? 'ring-1 ring-indigo-500' : ''}`}>
      <div className="g-card-pad space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">{b.type} Backup {b.auto ? '(Auto)' : ''}</div>
            <div className="text-[13px] g-muted truncate">{new Date(b.createdAt).toLocaleString()} • v{b.appVersion}</div>
            <div className="text-[12px] g-muted">{summarize(b)}</div>
            {b.note && <div className="text-[12px]">{b.note}</div>}
          </div>
          <div className="shrink-0 flex items-center gap-2">
            {onSelect && <input type="checkbox" checked={!!selected} onChange={(e)=>onSelect?.(b.id, e.target.checked)} />}
            <button className="g-btn-ghost text-[12px]" onClick={()=>onExport(b.id)}>Export</button>
            <button className="g-btn-primary text-[12px]" onClick={()=>onRestore(b.id)}>Restore</button>
            <button className="g-btn-ghost text-[12px]" onClick={()=>onDelete(b.id)}>Delete</button>
          </div>
        </div>
      </div>
    </div>
  );
}

