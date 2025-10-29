import React from 'react';
import type { Pipeline } from '@/data/dataHub';

export default function PipelineCard({
  p,
  onRun,
  onToggle,
  onEdit,
  onDelete,
}: {
  p: Pipeline;
  onRun: (id: string) => void;
  onToggle: (id: string, next: boolean) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const badge = p.status === 'Success' ? 'border-green-500 text-green-600 dark:text-green-400' :
                p.status === 'Error' ? 'border-red-500 text-red-600 dark:text-red-400' :
                p.status === 'Running' ? 'border-yellow-500 text-yellow-700 dark:text-yellow-400' :
                'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300';
  return (
    <div className={`g-card ${!p.enabled ? 'opacity-60' : ''}`}>
      <div className="g-card-pad space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">{p.name}</div>
            <div className="text-[13px] g-muted truncate">{p.source.kind} → {p.target.kind} • {p.schedule || '—'}</div>
            <div className="text-[11px] g-muted">Last run: {p.lastRun ? new Date(p.lastRun).toLocaleString() : '—'}</div>
            {p.lastMessage && <div className="text-[12px] g-muted truncate">Note: {p.lastMessage}</div>}
          </div>
          <div className="shrink-0 flex items-center gap-2">
            <span className={`text-[11px] px-2 py-1 rounded-md border ${badge}`}>{p.status}</span>
            <button className="g-btn-ghost text-[12px]" onClick={()=>onEdit(p.id)}>Edit</button>
            <button className="g-btn-ghost text-[12px]" onClick={()=>onDelete(p.id)}>Delete</button>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="text-[11px] g-muted">Mappings: {p.mapping.length}</div>
          <div className="flex items-center gap-2">
            <button className="g-btn-ghost text-[12px]" onClick={()=>onToggle(p.id, !p.enabled)}>{p.enabled ? 'Disable' : 'Enable'}</button>
            <button className="g-btn-primary text-[12px]" onClick={()=>onRun(p.id)} disabled={!p.enabled || p.status==='Running'}>Run</button>
          </div>
        </div>
      </div>
    </div>
  );
}

