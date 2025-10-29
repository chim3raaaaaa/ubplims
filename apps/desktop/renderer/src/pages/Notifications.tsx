import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import NotificationCard from '@/components/notifications/NotificationCard';
import { listNotices, markRead, markAllRead, removeNotice, Notice, NoticeLevel } from '@/data/notifications';
import Card from '@/components/genesis/Card';
import { useToast } from '@/components/genesis/Toast';
import { badgesStore } from '@/store/badges';

export default function Notifications(){
  const [list, setList] = useState<Notice[]>([]);
  const [filter, setFilter] = useState<'All' | NoticeLevel>('All');
  const { addToast } = useToast();

  useEffect(() => { (async () => setList(await listNotices()))(); }, []);

  const filtered = useMemo(() => {
    const r = filter === 'All' ? list : list.filter(n => n.level === filter);
    // Update sidebar badge ('alerts'): count unread
    const unread = r.filter(n => !n.read).length;
    badgesStore.set('alerts', unread);
    return r;
  }, [list, filter]);

  async function doMarkAll() {
    await markAllRead();
    setList(await listNotices());
    addToast({ variant: 'success', title: 'All read', message: 'All notifications marked as read.' });
  }
  async function doMark(id: string) {
    await markRead(id);
    setList(await listNotices());
  }
  async function doDelete(id: string) {
    await removeNotice(id);
    setList(await listNotices());
    addToast({ variant: 'success', title: 'Deleted', message: 'Notification removed.' });
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Notifications" sub="System and workflow updates" />
      <Toolbar
        left={<div className="flex items-center gap-2">
          <select className="g-input" value={filter} onChange={(e)=>setFilter(e.target.value as any)}>
            {['All','info','success','warning','error'].map(x => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>}
        right={<div className="flex items-center gap-2">
          <button className="g-btn-ghost" onClick={doMarkAll}>Mark all read</button>
        </div>}
      />

      <div className="grid grid-cols-1 gap-3">
        {filtered.length === 0 && <Card><div className="g-muted">No notifications</div></Card>}
        {filtered.map(n => (
          <NotificationCard key={n.id} n={n} onRead={doMark} onDelete={doDelete} />
        ))}
      </div>
    </div>
  );
}

