import React from 'react';
import type { KPI } from '@/data/analytics';

export default function KpiCard({ kpi }: { kpi: KPI }) {
  const pos = (kpi.deltaPct ?? 0) >= 0;
  return (
    <div className="g-card">
      <div className="g-card-pad">
        <div className="text-[12px] g-muted">{kpi.label}</div>
        <div className="text-xl font-semibold">{kpi.value}{kpi.hint ? <span className="text-xs font-normal g-muted ml-1">{kpi.hint}</span> : null}</div>
        {'deltaPct' in kpi && kpi.deltaPct !== undefined && !isNaN(kpi.deltaPct) && (
          <div className={`text-[11px] ${pos ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {pos ? '+' : ''}{kpi.deltaPct.toFixed(1)}% vs prev 14d
          </div>
        )}
      </div>
    </div>
  );
}

