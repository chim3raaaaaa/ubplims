import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import Card from '@/components/genesis/Card';
import TableLite from '@/components/genesis/TableLite';
import { useToast } from '@/components/genesis/Toast';
import { useConfirm } from '@/components/genesis/ConfirmDialog';
import { listTemplates, upsertTemplate, removeTemplate, generateReport, ReportTemplate, ReportScope } from '@/data/reports';
import GenerateReportModal from '@/components/reports/GenerateReportModal';

type Filters = { scope: 'All' | ReportScope };

export default function Reports(){
  const [rows, setRows] = useState<ReportTemplate[]>([]);
  const [filters, setFilters] = useState<Filters>({ scope: 'All' });
  const [open, setOpen] = useState<{ tpl: ReportTemplate | null } | null>(null);
  const [editing, setEditing] = useState<ReportTemplate | null>(null);
  const { addToast } = useToast();
  const confirm = useConfirm();

  useEffect(() => { (async () => setRows(await listTemplates()))(); }, []);

  const scopes = useMemo(() => Array.from(new Set(['Memos','Results','Mix Designs','Reference Data'] as ReportScope[])), []);

  const filtered = useMemo(() => {
    return rows.filter(r => (filters.scope === 'All' || r.scope === filters.scope));
  }, [rows, filters]);

  const cols = useMemo(() => ([
    { key: 'name', label: 'Template' },
    { key: 'scope', label: 'Scope' },
    { key: 'updatedAt', label: 'Updated' },
    { key: 'actions', label: 'Actions', render: (row: ReportTemplate) => (
      <div className="flex gap-1">
        <button className="g-btn-ghost" onClick={() => setOpen({ tpl: row })}>Generate</button>
        <button className="g-btn-ghost" onClick={() => setEditing(row)}>Edit</button>
        <button className="g-btn-ghost" onClick={async () => {
          if (await confirm({ title: 'Delete template?', message: row.name, tone: 'danger', confirmText: 'Delete' })) {
            await removeTemplate(row.id);
            setRows(await listTemplates());
            addToast({ variant: 'success', title: 'Template deleted', message: row.name });
          }
        }}>Delete</button>
      </div>
    )}
  ]), [addToast, confirm]);

  function newTemplate(): ReportTemplate {
    return { id: cryptoRandom(), name: 'New Template', scope: 'Results', description: '', fields: ['Memo Ref','Sample ID','Product','Test','Status','Tested On','Tested By'], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Generate Reports" sub="Build, preview and export laboratory reports" />
      <Toolbar
        left={<div className="flex items-center gap-2">
          <select className="g-input" value={filters.scope} onChange={(e)=>setFilters({ scope: e.target.value as Filters['scope'] })}>
            {['All', ...scopes].map(x => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>}
        right={<div className="flex items-center gap-2">
          <button className="g-btn-ghost" onClick={async ()=>{
            const tpl = newTemplate();
            await upsertTemplate(tpl);
            setRows(await listTemplates());
            setEditing(tpl);
          }}>New Template</button>
        </div>}
      />

      <Card>
        <TableLite columns={cols as any} rows={filtered as any} />
      </Card>

      {/* Simple inline editor for template name/fields/scope */}
      {editing && (
        <div className="g-card">
          <div className="g-card-pad space-y-3">
            <div className="text-sm font-semibold">Edit Template</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="g-label">Name</label>
                <input className="g-input w-full" value={editing.name} onChange={(e)=>setEditing({ ...editing, name: e.target.value })} />
              </div>
              <div>
                <label className="g-label">Scope</label>
                <select className="g-input w-full" value={editing.scope} onChange={(e)=>setEditing({ ...editing, scope: e.target.value as ReportScope })}>
                  {scopes.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="g-label">Fields (comma separated)</label>
              <input className="g-input w-full" value={editing.fields.join(', ')} onChange={(e)=>setEditing({ ...editing, fields: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
            </div>
            <div className="flex items-center gap-2">
              <button className="g-btn-ghost" onClick={()=>setEditing(null)}>Cancel</button>
              <button className="g-btn-primary" onClick={async ()=>{
                await upsertTemplate(editing);
                setRows(await listTemplates());
                setEditing(null);
                }}>Save</button>
            </div>
          </div>
        </div>
      )}

      {open && (
        <GenerateReportModal
          open={!!open}
          tpl={open.tpl}
          onClose={()=>setOpen(null)}
          onGenerate={async (q)=>{
            if (!open.tpl) return '';
            const html = await generateReport(open.tpl, q);
            return html;
          }}
        />
      )}
    </div>
  );
}

function cryptoRandom(){ try { return crypto.getRandomValues(new Uint32Array(1))[0].toString(16); } catch { return Math.random().toString(16).slice(2); } }
