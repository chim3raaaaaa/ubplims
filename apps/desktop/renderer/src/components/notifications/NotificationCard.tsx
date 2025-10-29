import React from 'react';
import type { Notice } from '@/data/notifications';

export default function NotificationCard({ n, onRead, onDelete }: {
  n: Notice;
  onRead: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const color =
    n.level === 'error' ? 'border-l-red-500' :
    n.level === 'warning' ? 'border-l-yellow-500' :
    n.level === 'success' ? 'border-l-green-500' :
    'border-l-indigo-500';

  return (
    <div className={`g-card border-l-4 ${color}`}>
      <div className="g-card-pad">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">
              {!n.read && <span className="inline-block w-2 h-2 rounded-full bg-indigo-500 mr-2" />}
              {n.title}
            </div>
            <div className="text-[13px] g-muted mt-0.5">{n.message}</div>
            <div className="text-[11px] g-muted mt-1">{new Date(n.ts).toLocaleString()}</div>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            {!n.read && <button className="g-btn-ghost text-[12px]" onClick={() => onRead(n.id)}>Mark read</button>}
            <button className="g-btn-ghost text-[12px]" onClick={() => onDelete(n.id)}>Delete</button>
          </div>
        </div>
      </div>
    </div>
  );
}

