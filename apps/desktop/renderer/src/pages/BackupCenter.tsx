import { useEffect, useMemo, useRef, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import Card from '@/components/genesis/Card';
import TableLite from '@/components/genesis/TableLite';
import BackupCard from '@/components/backup/BackupCard';
import { BackupEntry, BackupType, listBackups, createBackup, deleteBackup, exportBackup, restoreBackup, loadBackupSettings, saveBackupSettings, maybeRunAutoBackup, restoreFromJsonText } from '@/data/backup';
import { useToast } from '@/components/genesis/Toast';
import { useConfirm } from '@/components/genesis/ConfirmDialog';

type Filters = { q: string; type: 'All' | BackupType };

export default function BackupCenter(){
  const { addToast } = useToast();
  const confirm = useConfirm();
  const [rows, setRows] = useState<BackupEntry[]>([]);
  const [filters, setFilters] = useState<Filters>({ q: '', type: 'All' });
  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState<string>('');
  const [type, setType] = useState<BackupType>('Full');
  const [autoDays, setAutoDays] = useState<number>(7);
  const inputRef = useRef<HTMLInputElement>(null);

  async function refresh(){
    setRows(await listBackups());
    const s = loadBackupSettings();
    setAutoDays(s.autoEveryDays || 0);
  }

  useEffect(() => { (async () => { await maybeRunAutoBackup(); await refresh(); })(); }, []);

  const filtered = useMemo(() => {
    const q = filters.q.toLowerCase();
    return rows.filter(b =>
      (filters.type === 'All' || b.type === filters.type) &&
      (q === '' || (b.note ?? '').toLowerCase().includes(q) || new Date(b.createdAt).toLocaleString().toLowerCase().includes(q))
    );
  }, [rows, filters]);

  const cols = useMemo(() => ([
    { key: 'createdAt', label: 'Created', render: (b: BackupEntry) => new Date(b.createdAt).toLocaleString() },
    { key: 'type', label: 'Type' },
    { key: 'sizeKB', label: 'Size (KB)' },
    { key: 'counts', label: 'Keys', render: (b: BackupEntry) => Object.keys(b.counts).length },
    { key: 'note', label: 'Note' },
  ]), []);

  async function doCreate(){
    const entry = await createBackup(type, note || undefined);
    setNote('');
    addToast({ title: 'Backup created', message: `${entry.type} • ${entry.sizeKB} KB` });
    await refresh();
  }
  async function doRestore(id?: string){
    const target = id ?? selected;
    if (!target) { addToast({ title: 'Select a backup first' }); return; }
    const ok = await confirm({ title: 'Restore backup?', message: 'This will overwrite current data keys.', tone: 'danger', confirmText: 'Restore' });
    if (!ok) return;
    const res = await restoreBackup(target);
    addToast({ title: 'Restored', message: `${res.keys} keys written` });
  }
  async function doDelete(id: string){
    if (await confirm({ title: 'Delete backup?', message: id, tone: 'danger', confirmText: 'Delete' })) {
      await deleteBackup(id); await refresh(); addToast({ title: 'Deleted' });
    }
  }
  async function doExport(id?: string){
    const target = id ?? selected;
    if (!target) { addToast({ title: 'Select a backup first' }); return; }
    await exportBackup(target);
    addToast({ title: 'Exported', message: 'JSON file downloaded' });
  }
  async function doSaveAuto(){
    saveBackupSettings({ autoEveryDays: Math.max(0, Math.round(autoDays)) || 0, lastAutoRun: loadBackupSettings().lastAutoRun });
    addToast({ title: 'Auto‑backup saved', message: autoDays ? `Every ${autoDays} day(s)` : 'Off' });
  }
  async function runAutoNow(){
    const e = await createBackup('Incremental', 'Manual auto‑backup run', true);
    const s = loadBackupSettings(); s.lastAutoRun = new Date().toISOString(); saveBackupSettings(s);
    addToast({ title: 'Auto‑backup run', message: `${e.sizeKB} KB` });
    await refresh();
  }
  async function handleUpload(evt: React.ChangeEvent<HTMLInputElement>){
    const file = evt.target.files?.[0]; evt.target.value = '';
    if (!file) return;
    const text = await file.text();
    const ok = await confirm({ title: 'Restore from file?', message: file.name, tone: 'danger', confirmText: 'Restore' });
    if (!ok) return;
    const res = await restoreFromJsonText(text);
    addToast({ title: 'Restored from file', message: `${res.keys} keys written` });
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Backup Center" sub="Create, export, and restore backups for LIMS data (LocalStorage)" />
      <Toolbar
        left={<div className="flex flex-wrap items-center gap-2">
          <input className="g-input" placeholder="Search note or date…" value={filters.q} onChange={(e)=>setFilters(f=>({ ...f, q: e.target.value }))} />
          <select className="g-input" value={filters.type} onChange={(e)=>setFilters(f=>({ ...f, type: e.target.value as Filters['type'] }))}>
            {['All','Full','Incremental'].map(x => <option key={x}>{x}</option>)}
          </select>
        </div>}
        right={<div className="flex flex-wrap items-center gap-2">
          <select className="g-input" value={type} onChange={(e)=>setType(e.target.value as BackupType)}>
            {(['Full','Incremental'] as BackupType[]).map(x => <option key={x}>{x}</option>)}
          </select>
          <input className="g-input" placeholder="Note (optional)" value={note} onChange={(e)=>setNote(e.target.value)} />
          <button className="g-btn-primary" onClick={doCreate}>Create Backup</button>
        </div>}
      />

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {filtered.map(b => (
          <BackupCard
            key={b.id}
            b={b}
            selected={selected === b.id}
            onSelect={(id, checked) => setSelected(checked ? id : (selected === id ? null : selected))}
            onExport={doExport}
            onRestore={doRestore}
            onDelete={doDelete}
          />
        ))}
      </div>

      {/* Table */}
      <Card>
        <TableLite columns={cols as any} rows={filtered as any} />
      </Card>

      {/* Auto-backup controls */}
      <div className="g-card">
        <div className="g-card-pad space-y-3">
          <div className="text-sm font-semibold">Auto‑Backup</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
            <div className="md:col-span-2">
              <div className="text-[12px] g-muted">Run every N days (0 = off). Last run: {loadBackupSettings().lastAutoRun ? new Date(loadBackupSettings().lastAutoRun!).toLocaleString() : '—'}</div>
              <input type="number" className="g-input w-full" value={autoDays} onChange={(e)=>setAutoDays(Number(e.target.value) || 0)} />
            </div>
            <div className="flex gap-2">
              <button className="g-btn-ghost" onClick={runAutoNow}>Run Auto‑Backup Now</button>
              <button className="g-btn-primary" onClick={doSaveAuto}>Save</button>
            </div>
          </div>
        </div>
      </div>

      {/* Restore from File */}
      <div className="g-card">
        <div className="g-card-pad space-y-2">
          <div className="text-sm font-semibold">Restore From File</div>
          <div className="text-[12px] g-muted">Upload a previously exported <code>.json</code> backup.</div>
          <input ref={inputRef} type="file" accept="application/json,.json" className="g-input" onChange={handleUpload} />
        </div>
      </div>
    </div>
  );
}
