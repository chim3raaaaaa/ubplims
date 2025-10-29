import React from 'react';
import type { Memo } from '@/data/memos';

export default function MemoInboxItem({ m, selected, onToggle, onApprove, onOpen }: {
  m: Memo;
  selected: boolean;
  onToggle: (id: string) => void;
  onApprove: (id: string) => void;
  onOpen: (id: string) => void;
}) {
  return (
    <div className="g-card">
      <div className="g-card-pad">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <input type="checkbox" className="mt-1" checked={selected} onChange={() => onToggle(m.id)} />
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                {m.memoRef} — {m.productType} • {m.testType}
              </div>
              <div className="text-[13px] g-muted truncate">
                TestRef: {m.testRef} • Site: {m.sitePlant} • DOS: {m.dateOfSampling} • OIC: {m.officerInCharge}
              </div>
              {m.remarks && <div className="text-[12px] g-muted mt-1 truncate">Remarks: {m.remarks}</div>}
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            <span className={`text-[11px] px-2 py-1 rounded-md border ${m.status === 'Submitted' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : m.status === 'Approved' ? 'border-green-500 text-green-600 dark:text-green-400' : 'border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300'}`}>
              {m.status}
            </span>
            <button className="g-btn-ghost text-[12px]" onClick={() => onOpen(m.id)}>Open</button>
            {m.status !== 'Approved' && <button className="g-btn-primary text-[12px]" onClick={() => onApprove(m.id)}>Approve</button>}
          </div>
        </div>
      </div>
    </div>
  );
}

