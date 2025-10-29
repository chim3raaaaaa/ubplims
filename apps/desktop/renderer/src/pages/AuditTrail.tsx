import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import AuditTable from '@/components/audit/AuditTable';
import AuditDetail from '@/components/audit/AuditDetail';
import type { AuditEvent, AuditQuery } from '@/data/audit';
import { listEvents, exportCSV, exportJSON, purgeOlderThan } from '@/data/audit';
import { useToast } from '@/components/genesis/Toast';

function todayISO(){ const d = new Date(); const yyyy = d.getFullYear(); const mm = String(d.getMonth()+1).padStart(2,'0'); const dd = String(d.getDate()).padStart(2,'0'); return `${yyyy}-${mm}-${dd}`; }
function daysAgo(n:number){ const d = new Date(); d.setDate(d.getDate()-n); const yyyy = d.getFullYear(); const mm = String(d.getMonth()+1).padStart(2,'0'); const dd = String(d.getDate()).padStart(2,'0'); return `${yyyy}-${mm}-${dd}`; }

export default function AuditTrailPage(){
  const { addToast } = useToast();
  const [q, setQ] = useState<AuditQuery>({ from: daysAgo(30), to: todayISO(), severity: 'All', entityType: 'All', actor: '', q: '' });
  const [rows, setRows] = useState<AuditEvent[]>([]);
  const [open, setOpen] = useState<AuditEvent | null>(null);
  const [retention, setRetention] = useState<number>(180);

  async function refresh(){ setRows(await listEvents(q)); }
  useEffect(() => { refresh(); }, [q.from, q.to, q.severity, q.entityType, q.actor, q.q]);

  const severities = ['All','INFO','WARN','ERROR','SECURITY'] as const;
  const entities = ['All','Memo','Result','Report','MixDesign','Reference','User','Settings','System'] as const;

  const total = useMemo(() => rows.length, [rows]);

  return (
    <div className="space-y-5">
      <SectionHeader title="Audit Trail" sub="Review and export user/system actions" />
      <Toolbar
        left={<div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <span className="text-[12px] g-muted">From</span>
            <input type="date" className="g-input" value={q.from ?? ''} onChange={(e)=>setQ(cur => ({ ...cur, from: e.target.value }))} />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[12px] g-muted">To</span>
            <input type="date" className="g-input" value={q.to ?? ''} onChange={(e)=>setQ(cur => ({ ...cur, to: e.target.value }))} />
          </div>
          <select className="g-input" value={q.severity ?? 'All'} onChange={(e)=>setQ(cur => ({ ...cur, severity: e.target.value as any }))}>
            {severities.map(s => <option key={s}>{s}</option>)}
          </select>
          <select className="g-input" value={q.entityType ?? 'All'} onChange={(e)=>setQ(cur => ({ ...cur, entityType: e.target.value as any }))}>
            {entities.map(s => <option key={s}>{s}</option>)}
          </select>
          <input className="g-input" placeholder="Actor (email/name)" value={q.actor ?? ''} onChange={(e)=>setQ(cur => ({ ...cur, actor: e.target.value }))} />
          <input className="g-input" placeholder="Search text…" value={q.q ?? ''} onChange={(e)=>setQ(cur => ({ ...cur, q: e.target.value }))} />
        </div>}
        right={<div className="flex flex-wrap items-center gap-2">
          <button className="g-btn-ghost" onClick={async()=>{ await exportCSV(q); addToast({ title: 'Exported', message: 'CSV downloaded' }); }}>Export CSV</button>
          <button className="g-btn-ghost" onClick={async()=>{ await exportJSON(q); addToast({ title: 'Exported', message: 'JSON downloaded' }); }}>Export JSON</button>
        </div>}
      />

      <AuditTable rows={rows} onOpen={(r)=>setOpen(r)} />

      {/* Retention & purge */}
      <div className="g-card">
        <div className="g-card-pad space-y-2">
          <div className="text-sm font-semibold">Retention</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
            <div className="md:col-span-2">
              <div className="text-[12px] g-muted">Delete events older than N days (irreversible).</div>
              <input type="number" className="g-input w-full" value={retention} onChange={(e)=>setRetention(Number(e.target.value)||0)} />
            </div>
            <button className="g-btn-primary" onClick={async()=>{
              const removed = await purgeOlderThan(Math.max(0, Math.round(retention))); 
              await refresh(); 
              addToast({ title: 'Purge complete', message: `${removed} event(s) deleted` });
            }}>Purge</button>
          </div>
          <div className="text-[12px] g-muted">Showing {total} event(s).</div>
        </div>
      </div>

      <AuditDetail open={!!open} row={open} onClose={()=>setOpen(null)} />
    </div>
  );
}
