import React from 'react';
import type { AuditEvent } from '@/data/audit';

export default function AuditTable({
  rows,
  onOpen,
}: {
  rows: AuditEvent[];
  onOpen: (row: AuditEvent) => void;
}) {
  return (
    <div className="g-card">
      <div className="g-card-pad overflow-x-auto">
        <table className="min-w-full text-[13px]">
          <thead>
            <tr className="text-left g-muted">
              <th className="py-2 pr-3">Timestamp</th>
              <th className="py-2 pr-3">Severity</th>
              <th className="py-2 pr-3">Actor</th>
              <th className="py-2 pr-3">Action</th>
              <th className="py-2 pr-3">Entity</th>
              <th className="py-2 pr-3">Note</th>
              <th className="py-2 pr-3"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t" style={{ borderColor: 'var(--g-border)' }}>
                <td className="py-2 pr-3 whitespace-nowrap">{new Date(r.ts).toLocaleString()}</td>
                <td className="py-2 pr-3">
                  <span className={`px-2 py-1 rounded-md border text-[11px] ${
                    r.severity === 'INFO' ? 'border-gray-300 dark:border-gray-700' :
                    r.severity === 'WARN' ? 'border-yellow-500 text-yellow-700 dark:text-yellow-400' :
                    r.severity === 'ERROR' ? 'border-red-500 text-red-600 dark:text-red-400' :
                    'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                  }`}>{r.severity}</span>
                </td>
                <td className="py-2 pr-3 whitespace-nowrap">{r.actor}</td>
                <td className="py-2 pr-3">{r.action}</td>
                <td className="py-2 pr-3 whitespace-nowrap">{r.entityType}{r.entityId ? ` • ${r.entityId}` : ''}</td>
                <td className="py-2 pr-3 truncate max-w-[360px]">{r.note ?? ''}</td>
                <td className="py-2 pr-3 text-right"><button className="g-btn-ghost text-[12px]" onClick={()=>onOpen(r)}>Details</button></td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7} className="py-6 text-center g-muted">No audit events match the filters</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

