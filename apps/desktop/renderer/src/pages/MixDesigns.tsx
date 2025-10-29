import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import Card from '@/components/genesis/Card';
import TableLite from '@/components/genesis/TableLite';
import MixModal from '@/components/mix/MixModal';
import { MixDesign, MixStatus, ProductType, listMixes, upsertMix, removeMix, setStatus } from '@/data/mixDesigns';
import { useToast } from '@/components/genesis/Toast';
import { useConfirm } from '@/components/genesis/ConfirmDialog';

type Filters = { q: string; product: 'All' | ProductType; status: 'All' | MixStatus };

export default function MixDesigns(){
  const [rows, setRows] = useState<MixDesign[]>([]);
  const [filters, setFilters] = useState<Filters>({ q: '', product: 'All', status: 'All' });
  const [open, setOpen] = useState<MixDesign | null>(null);
  const { addToast } = useToast();
  const confirm = useConfirm();

  useEffect(() => { (async () => setRows(await listMixes()))(); }, []);

  const products = useMemo(() => ['Blocks','Pavers','Aggregates','Kerbs','Flagstone'] as ProductType[], []);
  const statuses = useMemo(() => ['Draft','Pending','Approved','Archived'] as MixStatus[], []);

  const filtered = useMemo(() => {
    const q = filters.q.toLowerCase();
    return rows.filter(r =>
      (filters.product === 'All' || r.productType === filters.product) &&
      (filters.status === 'All' || r.status === filters.status) &&
      (q === '' || r.mixCode.toLowerCase().includes(q))
    );
  }, [rows, filters]);

  const cols = useMemo(() => ([
    { key: 'mixCode', label: 'Mix' },
    { key: 'productType', label: 'Product' },
    { key: 'targetStrengthMPa', label: 'Target (MPa)' },
    { key: 'wOverC', label: 'W/C' },
    { key: 'status', label: 'Status' },
    { key: 'updatedAt', label: 'Updated' },
    { key: 'actions', label: 'Actions', render: (r: MixDesign) => (
      <div className="flex gap-1">
        <button className="g-btn-ghost" onClick={()=>setOpen(r)}>Edit</button>
        {r.status !== 'Approved' && <button className="g-btn-ghost" onClick={async ()=>{ await setStatus(r.id, 'Approved', 'Neel'); setRows(await listMixes()); addToast({ title: 'Approved', message: r.mixCode }); }}>Approve</button>}
        {r.status !== 'Archived' && <button className="g-btn-ghost" onClick={async ()=>{ await setStatus(r.id, 'Archived'); setRows(await listMixes()); }}>Archive</button>}
        <button className="g-btn-ghost" onClick={async ()=>{
          if (await confirm({ title: 'Delete mix?', message: r.mixCode, tone: 'danger', confirmText: 'Delete' })) {
            await removeMix(r.id); setRows(await listMixes()); addToast({ title: 'Deleted', message: r.mixCode });
          }
        }}>Delete</button>
      </div>
    )}
  ]), [addToast, confirm]);

  return (
    <div className="space-y-5">
      <SectionHeader title="Mix Designs" sub="Targets, proportions and approvals" />
      <Toolbar
        left={<div className="flex items-center gap-2">
          <input className="g-input" placeholder="Search mix code…" value={filters.q} onChange={(e)=>setFilters(f=>({ ...f, q: e.target.value }))} />
          <select className="g-input" value={filters.product} onChange={(e)=>setFilters(f=>({ ...f, product: e.target.value as Filters['product'] }))}>
            {(['All', ...products] as (Filters['product'])[]).map(p => <option key={p}>{p}</option>)}
          </select>
          <select className="g-input" value={filters.status} onChange={(e)=>setFilters(f=>({ ...f, status: e.target.value as Filters['status'] }))}>
            {(['All', ...statuses] as (Filters['status'])[]).map(s => <option key={s}>{s}</option>)}
          </select>
        </div>}
        right={<div className="flex items-center gap-2">
          <button className="g-btn-primary" onClick={()=>setOpen({} as MixDesign)}>New Mix</button>
        </div>}
      />

      <Card>
        <TableLite columns={cols as any} rows={filtered as any} />
      </Card>

      {/* Quick cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map(r => (
          <div key={r.id} className="g-card">
            <div className="g-card-pad space-y-1">
              <div className="flex items-start justify-between">
                <div className="text-sm font-semibold">{r.mixCode}</div>
                <span className="text-[11px] px-2 py-1 rounded-md border">{r.status}</span>
              </div>
              <div className="text-[13px] g-muted">{r.productType} • Target {r.targetStrengthMPa} MPa • W/C {r.wOverC?.toFixed(2) ?? '-'}</div>
              <div className="flex items-center gap-2">
                <button className="g-btn-ghost text-[12px]" onClick={()=>setOpen(r)}>Edit</button>
                {r.status !== 'Approved' && <button className="g-btn-ghost text-[12px]" onClick={async ()=>{ await setStatus(r.id, 'Approved', 'Neel'); setRows(await listMixes()); }}>Approve</button>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {open && (
        <MixModal
          open={!!open}
          initial={open.id ? open : null}
          onClose={()=>setOpen(null)}
          onSave={async (m)=>{
            await upsertMix(m);
            setRows(await listMixes());
            }} />
      )}
    </div>
  );
}
