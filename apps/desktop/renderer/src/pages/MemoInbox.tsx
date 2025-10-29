import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import Card from '@/components/genesis/Card';
import MemoInboxItem from '@/components/memos/MemoInboxItem';
import { Memo, listMemos, setStatus, bulkSetStatus } from '@/data/memos';
import { useToast } from '@/components/genesis/Toast';
import { badgesStore } from '@/store/badges';

type Filters = { status: 'All' | 'Draft' | 'Submitted' | 'Approved'; product: 'All' | 'Aggregates' | 'Blocks' | 'Pavers' | 'Kerbs' | 'Flagstone' | 'Dynamic' };

export default function MemoInbox(){
  const [list, setList] = useState<Memo[]>([]);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [filters, setFilters] = useState<Filters>({ status: 'Submitted', product: 'All' });
  const { addToast } = useToast();

  useEffect(() => { (async () => setList(await listMemos()))(); }, []);

  const filtered = useMemo(() => {
    const r = list.filter(m =>
      (filters.status === 'All' || m.status === filters.status) &&
      (filters.product === 'All' || m.productType === filters.product)
    );
    // Update badge for inbox = count of Submitted
    const unread = list.filter(m => m.status === 'Submitted').length;
    badgesStore.set('inbox', unread);
    return r;
  }, [list, filters]);

  const ids = useMemo(() => Object.keys(selected).filter(k => selected[k]), [selected]);

  function toggle(id: string) {
    setSelected(s => ({ ...s, [id]: !s[id] }));
  }

  async function approveOne(id: string) {
    await setStatus(id, 'Approved');
    setList(await listMemos());
    addToast({ variant: 'success', title: 'Approved', message: id });
  }

  async function bulkApprove() {
    if (ids.length === 0) return;
    await bulkSetStatus(ids, 'Approved');
    setList(await listMemos());
    setSelected({});
    addToast({ variant: 'success', title: 'Approved', message: `${ids.length} memo(s)` });
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Memo Inbox" sub="Newly submitted memos awaiting review" />

      <Toolbar
        left={<div className="flex items-center gap-2">
          <select className="g-input" value={filters.status} onChange={(e)=>setFilters(f=>({ ...f, status: e.target.value as Filters['status'] }))}>
            {['All','Draft','Submitted','Approved'].map(x => <option key={x} value={x}>{x}</option>)}
          </select>
          <select className="g-input" value={filters.product} onChange={(e)=>setFilters(f=>({ ...f, product: e.target.value as Filters['product'] }))}>
            {['All','Aggregates','Blocks','Pavers','Kerbs','Flagstone','Dynamic'].map(x => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>}
        right={<div className="flex items-center gap-2">
          <button className="g-btn-primary" onClick={bulkApprove} disabled={ids.length===0}>Approve Selected</button>
        </div>}
      />

      <div className="grid grid-cols-1 gap-3">
        {filtered.length === 0 && <Card><div className="g-muted">No memos</div></Card>}
        {filtered.map(m => (
          <MemoInboxItem
            key={m.id}
            m={m}
            selected={!!selected[m.id]}
            onToggle={toggle}
            onApprove={approveOne}
            onOpen={(id)=>addToast({ variant: 'info', title: 'Open', message: id })}
          />
        ))}
      </div>
    </div>
  );
}
