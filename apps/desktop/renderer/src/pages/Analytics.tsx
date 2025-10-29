import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import Card from '@/components/genesis/Card';
import TableLite from '@/components/genesis/TableLite';
import KpiCard from '@/components/analytics/KpiCard';
import Sparkline from '@/components/analytics/Sparkline';
import type { DateRange, Filters } from '@/data/analytics';
import { getKPIs, getTopBreakdown, getTrend } from '@/data/analytics';

function todayISO() {
  const d = new Date(); const yyyy = d.getFullYear(); const mm = String(d.getMonth()+1).padStart(2,'0'); const dd = String(d.getDate()).padStart(2,'0'); return `${yyyy}-${mm}-${dd}`;
}
function daysAgo(n: number) { const d = new Date(); d.setDate(d.getDate()-n); const yyyy = d.getFullYear(); const mm = String(d.getMonth()+1).padStart(2,'0'); const dd = String(d.getDate()).padStart(2,'0'); return `${yyyy}-${mm}-${dd}`; }

export default function Analytics(){
  const [range, setRange] = useState<DateRange>({ from: daysAgo(30), to: todayISO() });
  const [filters, setFilters] = useState<Filters>({ product: 'All', test: 'All' });
  const [kpis, setKpis] = useState<any[]>([]);
  const [trend, setTrend] = useState<any[]>([]);
  const [top, setTop] = useState<any[]>([]);

  useEffect(() => { (async () => {
    setKpis(await getKPIs(range, filters));
    setTrend(await getTrend(range, filters));
    setTop(await getTopBreakdown(range, filters));
  })(); }, [range, filters]);

  const cols = useMemo(() => ([
    { key: 'key', label: 'Product • Test' },
    { key: 'total', label: 'Total' },
    { key: 'passRate', label: 'Pass Rate', render: (r:any)=>`${r.passRate.toFixed(1)}%` },
  ]), []);

  return (
    <div className="space-y-5">
      <SectionHeader title="Analytics" sub="KPIs, trends and breakdowns" />
      <Toolbar
        left={<div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <span className="text-[12px] g-muted">From</span>
            <input type="date" className="g-input" value={range.from} onChange={(e)=>setRange(r=>({ ...r, from: e.target.value }))} />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[12px] g-muted">To</span>
            <input type="date" className="g-input" value={range.to} onChange={(e)=>setRange(r=>({ ...r, to: e.target.value }))} />
          </div>
          <select className="g-input" value={filters.product} onChange={(e)=>setFilters(f=>({ ...f, product: e.target.value as Filters['product'] }))}>
            {['All','Blocks','Pavers','Aggregates','Kerbs','Flagstone'].map(p => <option key={p}>{p}</option>)}
          </select>
          <select className="g-input" value={filters.test} onChange={(e)=>setFilters(f=>({ ...f, test: e.target.value as Filters['test'] }))}>
            {['All','Compression','Dimensions','Sieve Analysis','Density','Flexural Strength'].map(t => <option key={t}>{t}</option>)}
          </select>
        </div>}
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {kpis.map((k:any, idx:number) => <KpiCard key={idx} kpi={k} />)}
      </div>

      {/* Trend */}
      <Card>
        <div className="g-card-pad">
          <div className="text-sm font-semibold mb-2">Trend (Daily)</div>
          <Sparkline series={trend as any} />
        </div>
      </Card>

      {/* Breakdown */}
      <Card>
        <TableLite columns={cols as any} rows={top as any} />
      </Card>
    </div>
  );
}
