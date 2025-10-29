import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import Card from '@/components/genesis/Card';
import ModuleCard from '@/components/modules/ModuleCard';
import { LabModule, listModules, setEnabled, setPinned, reorder } from '@/data/modules';
import { useToast } from '@/components/genesis/Toast';
import { useNavigate } from 'react-router-dom';

type Filters = { q: string; tag: 'All' | string; status: 'All' | 'Enabled' | 'Disabled'; };

export default function Modules(){
  const [mods, setMods] = useState<LabModule[]>([]);
  const [filters, setFilters] = useState<Filters>({ q: '', tag: 'All', status: 'All' });
  const { addToast } = useToast();
  const nav = useNavigate();

  useEffect(() => { (async () => setMods(await listModules()))(); }, []);

  const tags = useMemo(() => {
    const set = new Set<string>();
    mods.forEach(m => (m.tags ?? []).forEach(t => set.add(t)));
    return Array.from(set);
  }, [mods]);

  const filtered = useMemo(() => {
    const q = filters.q.toLowerCase();
    return mods.filter(m =>
      (filters.tag === 'All' || (m.tags ?? []).includes(filters.tag)) &&
      (filters.status === 'All' || (filters.status === 'Enabled' ? m.enabled : !m.enabled)) &&
      (q === '' || m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q))
    );
  }, [mods, filters]);

  async function toggle(id: LabModule['id'], next: boolean) {
    await setEnabled(id, next);
    setMods(await listModules());
    addToast({ variant: 'success', title: next ? 'Enabled' : 'Disabled' });
  }
  async function pin(id: LabModule['id'], next: boolean) {
    await setPinned(id, next);
    setMods(await listModules());
  }
  async function moveUp(id: LabModule['id']) {
    await reorder(id, -1);
    setMods(await listModules());
  }
  async function moveDown(id: LabModule['id']) {
    await reorder(id, +1);
    setMods(await listModules());
  }
  function open(route: string) {
    nav(route);
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Test Modules" sub="Enable/disable features and control their order" />
      <Toolbar
        left={<div className="flex items-center gap-2">
          <input className="g-input" placeholder="Search modules…" value={filters.q} onChange={(e)=>setFilters(f=>({ ...f, q: e.target.value }))} />
          <select className="g-input" value={filters.tag} onChange={(e)=>setFilters(f=>({ ...f, tag: e.target.value }))}>
            {['All', ...tags].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="g-input" value={filters.status} onChange={(e)=>setFilters(f=>({ ...f, status: e.target.value as Filters['status'] }))}>
            {['All','Enabled','Disabled'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.length === 0 && <Card><div className="g-muted">No modules match the filters</div></Card>}
        {filtered.map(m => (
          <ModuleCard
            key={m.id}
            mod={m}
            onToggle={toggle}
            onPin={pin}
            onMoveUp={moveUp}
            onMoveDown={moveDown}
            onOpen={open}
          />
        ))}
      </div>
    </div>
  );
}
