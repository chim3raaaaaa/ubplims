import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import Card from '@/components/genesis/Card';
import TableLite from '@/components/genesis/TableLite';
import RefEditor from '@/components/reference/RefEditor';
import { RefItem, RefKind, listKinds, listRef, upsertRef, removeRef, setActive, exportKind, importKind } from '@/data/reference';
import { useToast } from '@/components/genesis/Toast';
import { useConfirm } from '@/components/genesis/ConfirmDialog';

type Filters = { kind: RefKind | 'All'; q: string; status: 'All' | 'Active' | 'Inactive' };

export default function ReferenceData(){
  const [rows, setRows] = useState<RefItem[]>([]);
  const [kinds, setKinds] = useState<RefKind[]>([]);
  const [filters, setFilters] = useState<Filters>({ kind: 'All', q: '', status: 'All' });
  const [editor, setEditor] = useState<RefItem | { kind: RefKind } | null>(null);
  const { addToast } = useToast();
  const confirm = useConfirm();

  useEffect(() => { (async () => setKinds(await listKinds()))(); }, []);
  useEffect(() => { (async () => setRows(await listRef()) )(); }, []);

  const filtered = useMemo(() => {
    const q = filters.q.toLowerCase();
    return rows.filter(r =>
      (filters.kind === 'All' || r.kind === filters.kind) &&
      (filters.status === 'All' || (filters.status === 'Active' ? r.active : !r.active)) &&
      (q === '' || r.code.toLowerCase().includes(q) || r.name.toLowerCase().includes(q))
    );
  }, [rows, filters]);

  const cols = useMemo(() => ([
    { key: 'kind', label: 'Kind' },
    { key: 'code', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'active', label: 'Active', render: (r: RefItem) => (r.active ? 'Yes' : 'No') },
    { key: 'updatedAt', label: 'Updated' },
    { key: 'actions', label: 'Actions', render: (r: RefItem) => (
      <div className="flex gap-1">
        <button className="g-btn-ghost" onClick={()=>setEditor(r)}>Edit</button>
        <button className="g-btn-ghost" onClick={async ()=>{
          if (await confirm({ title: 'Delete item?', message: `${r.kind} — ${r.code}`, tone: 'danger', confirmText: 'Delete' })) {
            await removeRef(r.id);
            setRows(await listRef());
            addToast({ title: 'Deleted', message: r.code });
          }
        }}>Delete</button>
      </div>
    )}
  ]), [addToast, confirm]);

  async function refresh(){ setRows(await listRef()); }

  async function doExport() {
    if (filters.kind === 'All') { addToast({ title: 'Pick a kind first', message: 'Export requires a specific kind.' }); return; }
    const blob = new Blob([await exportKind(filters.kind)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${filters.kind}.json`; a.click();
    URL.revokeObjectURL(url);
  }

  async function doImport(evt: React.ChangeEvent<HTMLInputElement>) {
    const file = evt.target.files?.[0];
    evt.target.value = '';
    if (!file) return;
    if (filters.kind === 'All') { addToast({ title: 'Pick a kind first', message: 'Import requires a specific kind.' }); return; }
    const text = await file.text();
    const res = await importKind(filters.kind, text);
    addToast({ title: 'Imported', message: `${res.count} ${filters.kind}(s)` });
    await refresh();
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Reference Data" sub="Manage products, standards, sites, machines, moulds, tests and units" />
      <Toolbar
        left={<div className="flex items-center gap-2">
          <select className="g-input" value={filters.kind} onChange={(e)=>setFilters(f=>({ ...f, kind: e.target.value as Filters['kind'] }))}>
            {(['All', ...kinds] as (Filters['kind'])[]).map(k => <option key={k}>{k}</option>)}
          </select>
          <select className="g-input" value={filters.status} onChange={(e)=>setFilters(f=>({ ...f, status: e.target.value as Filters['status'] }))}>
            {['All','Active','Inactive'].map(s => <option key={s}>{s}</option>)}
          </select>
          <input className="g-input" placeholder="Search code or name…" value={filters.q} onChange={(e)=>setFilters(f=>({ ...f, q: e.target.value }))} />
        </div>}
        right={<div className="flex items-center gap-2">
          <input id="import-json" type="file" accept=".json,application/json" className="hidden" onChange={doImport} />
          <button className="g-btn-ghost" onClick={()=>document.getElementById('import-json')?.click()}>Import JSON</button>
          <button className="g-btn-ghost" onClick={doExport}>Export JSON</button>
          <button className="g-btn-primary" onClick={()=>setEditor({ kind: (filters.kind==='All' ? 'Product' : filters.kind) as RefKind })}>New Item</button>
        </div>}
      />

      <Card>
        <TableLite columns={cols as any} rows={filtered as any} />
      </Card>

      {/* quick toggle active */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        {filtered.map(r => (
          <div key={r.id} className="g-card">
            <div className="g-card-pad flex items-center justify-between">
              <div className="truncate">
                <div className="text-sm font-semibold truncate">{r.code} — {r.name}</div>
                <div className="text-[12px] g-muted truncate">{r.kind}</div>
              </div>
              <button className={`text-[12px] ${r.active ? 'g-btn-ghost' : 'g-btn-primary'}`} onClick={async ()=>{ await setActive(r.id, !r.active); await refresh(); }}>
                {r.active ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {editor && (
        <RefEditor
          open={!!editor}
          initial={editor}
          onClose={()=>setEditor(null)}
          onSave={async (item)=>{ await upsertRef(item); await refresh(); }}
        />
      )}
    </div>
  );
}
