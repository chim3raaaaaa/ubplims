import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import Card from '@/components/genesis/Card';
import TableLite from '@/components/genesis/TableLite';
import ResultEntryModal from '@/components/results/ResultEntryModal';
import { addResult, listResults, removeResult, setResultStatus, updateResult, Result, ResultStatus } from '@/data/results';
import { useToast } from '@/components/genesis/Toast';
import { useConfirm } from '@/components/genesis/ConfirmDialog';

type Filters = { status: 'All' | ResultStatus; product: 'All' | string; test: 'All' | string };

export default function Results(){
  const [rows, setRows] = useState<Result[]>([]);
  const [filters, setFilters] = useState<Filters>({ status: 'All', product: 'All', test: 'All' });
  const [open, setOpen] = useState<null | Partial<Result>>(null);
  const { addToast } = useToast();
  const confirm = useConfirm();

  useEffect(() => { (async () => setRows(await listResults()))(); }, []);

  const products = useMemo(() => Array.from(new Set(rows.map(r => r.productType))), [rows]);
  const tests = useMemo(() => Array.from(new Set(rows.map(r => r.testType))), [rows]);

  const filtered = useMemo(() => {
    return rows.filter(r =>
      (filters.status === 'All' || r.status === filters.status) &&
      (filters.product === 'All' || r.productType === filters.product) &&
      (filters.test === 'All' || r.testType === filters.test)
    );
  }, [rows, filters]);

  const cols = useMemo(() => ([
    { key: 'memoRef', label: 'Memo Ref' },
    { key: 'sampleId', label: 'Sample ID' },
    { key: 'productType', label: 'Product' },
    { key: 'testType', label: 'Test' },
    { key: 'status', label: 'Status' },
    { key: 'testedOn', label: 'Tested On' },
    { key: 'actions', label: 'Actions', render: (row: Result) => (
      <div className="flex gap-1">
        <button className="g-btn-ghost" onClick={() => setOpen(row)}>Edit</button>
        {row.status !== 'Approved' && <button className="g-btn-ghost" onClick={async () => {
          await setResultStatus(row.id, 'Approved'); setRows(await listResults());
          addToast({ variant: 'success', title: 'Approved', message: `${row.testType} for ${row.sampleId}` });
        }}>Approve</button>}
        <button className="g-btn-ghost" onClick={async () => {
          if (await confirm({ title: 'Delete result?', message: `${row.sampleId} • ${row.testType}`, tone: 'danger', confirmText: 'Delete' })) {
            await removeResult(row.id); setRows(await listResults()); addToast({ variant: 'success', title: 'Deleted', message: row.sampleId });
          }
        }}>Delete</button>
      </div>
    )}
  ]), [addToast, confirm]);

  return (
    <div className="space-y-5">
      <SectionHeader title="Test Result Manager" sub="Enter, review and submit lab results" />
      <Toolbar
        left={<div className="flex items-center gap-2">
          <select className="g-input" value={filters.status} onChange={(e)=>setFilters(f=>({ ...f, status: e.target.value as Filters['status'] }))}>
            {(['All','Draft','Submitted','Approved'] as const).map(x => <option key={x} value={x}>{x}</option>)}
          </select>
          <select className="g-input" value={filters.product} onChange={(e)=>setFilters(f=>({ ...f, product: e.target.value }))}>
            {['All', ...products].map(x => <option key={x} value={x}>{x}</option>)}
          </select>
          <select className="g-input" value={filters.test} onChange={(e)=>setFilters(f=>({ ...f, test: e.target.value }))}>
            {['All', ...tests].map(x => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>}
        right={<div className="flex items-center gap-2">
          <button className="g-btn-primary" onClick={() => setOpen({})}>New Result</button>
        </div>}
      />
      <Card>
        <TableLite columns={cols as any} rows={filtered as any} />
      </Card>

      {open && (
        <ResultEntryModal
          open={!!open}
          initial={open}
          onClose={() => setOpen(null)}
          onSave={async (payload) => {
            const exists = rows.find(r => r.id === payload.id);
            if (exists) {
              await updateResult(payload.id, payload);
              addToast({ variant: 'success', title: 'Result Saved', message: `${payload.testType} for ${payload.sampleId}` });
            } else {
              await addResult({ ...payload, createdAt: new Date().toISOString() });
              addToast({ variant: 'success', title: 'Result Saved', message: `${payload.testType} for ${payload.sampleId}` });
            }
            setRows(await listResults());
          }}
        />
      )}
    </div>
  );
}
