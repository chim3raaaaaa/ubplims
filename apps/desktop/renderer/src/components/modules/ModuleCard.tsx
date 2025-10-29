import React from 'react';
import type { LabModule } from '@/data/modules';

export default function ModuleCard({
  mod,
  onToggle,
  onPin,
  onMoveUp,
  onMoveDown,
  onOpen,
}: {
  mod: LabModule;
  onToggle: (id: LabModule['id'], next: boolean) => void;
  onPin: (id: LabModule['id'], next: boolean) => void;
  onMoveUp: (id: LabModule['id']) => void;
  onMoveDown: (id: LabModule['id']) => void;
  onOpen: (route: string) => void;
}) {
  return (
    <div className={`g-card ${!mod.enabled ? 'opacity-60' : ''}`}>
      <div className="g-card-pad space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">{mod.name}</div>
            <div className="text-[13px] g-muted truncate">{mod.description}</div>
            <div className="flex flex-wrap gap-1 mt-2">
              {(mod.tags ?? []).map(t => <span key={t} className="text-[11px] px-2 py-1 rounded border" style={{borderColor:'var(--g-border)'}}>{t}</span>)}
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            <button className={`g-btn-ghost text-[12px] ${mod.pinned ? 'ring-1 ring-gray-300 dark:ring-gray-700' : ''}`} onClick={()=>onPin(mod.id,!mod.pinned)}>{mod.pinned ? 'Unpin' : 'Pin'}</button>
            <button className="g-btn-ghost text-[12px]" onClick={()=>onMoveUp(mod.id)}>↑</button>
            <button className="g-btn-ghost text-[12px]" onClick={()=>onMoveDown(mod.id)}>↓</button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-[11px] g-muted">v{mod.version} • Updated {new Date(mod.updatedAt).toLocaleString()}</div>
          <div className="flex items-center gap-2">
            <button className="g-btn-ghost text-[12px]" onClick={()=>onOpen(mod.route)}>Open</button>
            <button className={`text-[12px] ${mod.enabled ? 'g-btn-ghost' : 'g-btn-primary'}`} onClick={()=>onToggle(mod.id,!mod.enabled)}>
              {mod.enabled ? 'Disable' : 'Enable'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

