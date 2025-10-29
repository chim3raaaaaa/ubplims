import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import Card from '@/components/genesis/Card';
import TableLite from '@/components/genesis/TableLite';
import PipelineCard from '@/components/datahub/PipelineCard';
import PipelineModal from '@/components/datahub/PipelineModal';
import { Pipeline, listPipelines, upsertPipeline, removePipeline, setEnabled, runPipeline } from '@/data/dataHub';
import { useToast } from '@/components/genesis/Toast';
import { useConfirm } from '@/components/genesis/ConfirmDialog';

type Filters = { q: string; source: 'All' | string; target: 'All' | string; status: 'All' | string };

export default function DataHub(){
  const [rows, setRows] = useState<Pipeline[]>([]);
  const [filters, setFilters] = useState<Filters>({ q: '', source: 'All', target: 'All', status: 'All' });
  const [open, setOpen] = useState<Pipeline | null>(null);
  const { addToast } = useToast();
  const confirm = useConfirm();

  useEffect(() => { (async () => setRows(await listPipelines()))(); }, []);

  const sources = useMemo(() => Array.from(new Set(rows.map(r => r.source.kind))), [rows]);
  const targets = useMemo(() => Array.from(new Set(rows.map(r => r.target.kind))), [rows]);
  const statuses = useMemo(() => Array.from(new Set(rows.map(r => r.status))), [rows]);

  const filtered = useMemo(() => {
    const q = filters.q.toLowerCase();
    return rows.filter(r =>
      (filters.source === 'All' || r.source.kind === filters.source) &&
      (filters.target === 'All' || r.target.kind === filters.target) &&
      (filters.status === 'All' || r.status === filters.status) &&
      (q === '' || r.name.toLowerCase().includes(q))
    );
  }, [rows, filters]);

  async function doRun(id: string) {
    const next = await runPipeline(id);
    setRows(await listPipelines());
    addToast({ title: next.status === 'Success' ? 'Run success' : 'Run error', message: next.lastMessage || '' });
  }
  async function doToggle(id: string, enabled: boolean) {
    await setEnabled(id, enabled);
    setRows(await listPipelines());
  }
  function doEdit(id?: string) {
    const p = rows.find(x => x.id === id) || null;
    setOpen(p ?? { } as Pipeline); // open with blank for create
  }
  async function doDelete(id: string) {
    if (await confirm({ title: 'Delete pipeline?', message: 'This cannot be undone.', tone: 'danger', confirmText: 'Delete' })) {
      await removePipeline(id);
      setRows(await listPipelines());
      addToast({ title: 'Pipeline deleted' });
    }
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Data Hub" sub="Pipelines for imports and synchronization" />
      <Toolbar
        left={<div className="flex items-center gap-2">
          <input className="g-input" placeholder="Search pipelines…" value={filters.q} onChange={(e)=>setFilters(f=>({ ...f, q: e.target.value }))} />
          <select className="g-input" value={filters.source} onChange={(e)=>setFilters(f=>({ ...f, source: e.target.value }))}>
            {['All', ...sources].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="g-input" value={filters.target} onChange={(e)=>setFilters(f=>({ ...f, target: e.target.value }))}>
            {['All', ...targets].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="g-input" value={filters.status} onChange={(e)=>setFilters(f=>({ ...f, status: e.target.value }))}>
            {['All', ...statuses].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>}
        right={<div className="flex items-center gap-2">
          <button className="g-btn-primary" onClick={()=>setOpen({} as Pipeline)}>New Pipeline</button>
        </div>}
      />

      {/* Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.length === 0 && <Card><div className="g-muted">No pipelines</div></Card>}
        {filtered.map(p => (
          <PipelineCard key={p.id} p={p} onRun={doRun} onToggle={doToggle} onEdit={(id)=>doEdit(id)} onDelete={doDelete} />
        ))}
      </div>

      {/* Raw table view (optional) */}
      <Card>
        <TableLite columns={[
          { key:'name', label:'Name' },
          { key:'source', label:'Source', render:(r:Pipeline)=>r.source.kind },
          { key:'target', label:'Target', render:(r:Pipeline)=>r.target.kind },
          { key:'status', label:'Status' },
          { key:'lastRun', label:'Last Run' },
        ] as any} rows={filtered as any} />
      </Card>

      {open !== null && (
        <PipelineModal
          open={open !== null}
          initial={open?.id ? open : null}
          onClose={()=>setOpen(null)}
          onSave={async (p) => {
            await upsertPipeline(p);
            setRows(await listPipelines());
            addToast({ title: 'Saved', message: p.name });
          }}
        />
      )}
    </div>
  );
}
