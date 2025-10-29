export type BackupType = 'Full' | 'Incremental';

export type BackupPayload = {
  meta: {
    createdAt: string;           // ISO
    type: BackupType;
    note?: string;
    sizeKB: number;
    counts: Record<string, number>; // key -> items count/length hint
    auto?: boolean;              // created by auto-backup
    appVersion: string;
  };
  data: Record<string, string>;  // localStorage key -> value
};

export type BackupEntry = {
  id: string;
  createdAt: string;
  type: BackupType;
  note?: string;
  sizeKB: number;
  counts: Record<string, number>;
  auto?: boolean;
  appVersion: string;
};

export type BackupSettings = {
  autoEveryDays: number;       // 0 = off
  lastAutoRun?: string;        // ISO
};

const KEY_BACKUPS = 'lims-backups';
const KEY_BACKUP_SETTINGS = 'lims-backup-settings';

function now(){ return new Date().toISOString(); }
function rid(){ try { return crypto.getRandomValues(new Uint32Array(1))[0].toString(16); } catch { return Math.random().toString(16).slice(2); } }

function loadEntries(): BackupEntry[] {
  const raw = localStorage.getItem(KEY_BACKUPS);
  return raw ? JSON.parse(raw) : [];
}
function saveEntries(list: BackupEntry[]){
  localStorage.setItem(KEY_BACKUPS, JSON.stringify(list.sort((a,b)=> (b.createdAt as any) - (a.createdAt as any))));
}

export function loadBackupSettings(): BackupSettings {
  const raw = localStorage.getItem(KEY_BACKUP_SETTINGS);
  if (raw) return JSON.parse(raw);
  const seed: BackupSettings = { autoEveryDays: 7, lastAutoRun: undefined };
  localStorage.setItem(KEY_BACKUP_SETTINGS, JSON.stringify(seed));
  return seed;
}
export function saveBackupSettings(s: BackupSettings){
  localStorage.setItem(KEY_BACKUP_SETTINGS, JSON.stringify(s));
}

// Utility: enumerate all LIMS keys (prefix 'lims-')
function enumerateLimsKeys(): string[] {
  const keys: string[] = [];
  for (let i=0;i<localStorage.length;i++){
    const k = localStorage.key(i)!;
    if (k.startsWith('lims-')) keys.push(k);
  }
  return keys.sort();
}
function estimateSizeKB(obj: any): number {
  const str = typeof obj === 'string' ? obj : JSON.stringify(obj);
  return Math.max(1, Math.round((str.length) / 1024));
}
function countForKey(k: string, v: string): number {
  try {
    const parsed = JSON.parse(v);
    if (Array.isArray(parsed)) return parsed.length;
    if (parsed && typeof parsed === 'object') return Object.keys(parsed).length;
  } catch {}
  return String(v ?? '').length;
}

export async function listBackups(): Promise<BackupEntry[]> {
  await new Promise(r=>setTimeout(r, 30));
  return loadEntries();
}

export async function createBackup(type: BackupType, note?: string, auto = false): Promise<BackupEntry> {
  const keys = enumerateLimsKeys();
  const data: Record<string, string> = {};
  const counts: Record<string, number> = {};
  keys.forEach(k => {
    const v = localStorage.getItem(k);
    if (v === null) return;
    if (type === 'Incremental' && k === KEY_BACKUPS) return; // skip backup list in incremental
    data[k] = v;
    counts[k] = countForKey(k, v);
  });
  const payload: BackupPayload = {
    meta: {
      createdAt: now(),
      type,
      note,
      sizeKB: estimateSizeKB(data),
      counts,
      auto,
      appVersion: '1.0.0'
    },
    data
  };
  const entry: BackupEntry = {
    id: rid(),
    createdAt: payload.meta.createdAt,
    type: payload.meta.type,
    note: payload.meta.note,
    sizeKB: payload.meta.sizeKB,
    counts: payload.meta.counts,
    auto: payload.meta.auto,
    appVersion: payload.meta.appVersion,
  };
  // Persist entry
  const list = loadEntries();
  list.unshift(entry);
  saveEntries(list);
  // Store payload as separate object URL in localStorage (by id)
  localStorage.setItem(`lims-backup:${entry.id}`, JSON.stringify(payload));
  return entry;
}

export async function deleteBackup(id: string){
  const list = loadEntries().filter(b => b.id !== id);
  saveEntries(list);
  localStorage.removeItem(`lims-backup:${id}`);
}

export async function exportBackup(id: string): Promise<void> {
  const raw = localStorage.getItem(`lims-backup:${id}`);
  if (!raw) throw new Error('Backup not found');
  const blob = new Blob([raw], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `lims_backup_${id}.json`;
  a.click();
}

export async function restoreBackup(id: string): Promise<{ keys: number }>{ 
  const raw = localStorage.getItem(`lims-backup:${id}`);
  if (!raw) throw new Error('Backup not found');
  const payload = JSON.parse(raw) as BackupPayload;
  let n = 0;
  Object.entries(payload.data).forEach(([k,v]) => {
    // Avoid clobbering the backup registry itself
    if (k === KEY_BACKUPS || k.startsWith('lims-backup:')) return;
    localStorage.setItem(k, v); n++;
  });
  // Touch last auto/manual restore marker
  localStorage.setItem('lims-last-restore', now());
  return { keys: n };
}

export async function restoreFromJsonText(json: string): Promise<{ keys: number }>{ 
  const payload = JSON.parse(json) as BackupPayload;
  if (!payload?.data) throw new Error('Invalid backup file');
  let n = 0;
  Object.entries(payload.data).forEach(([k,v]) => {
    if (k === KEY_BACKUPS || k.startsWith('lims-backup:')) return;
    localStorage.setItem(k, v); n++;
  });
  localStorage.setItem('lims-last-restore', now());
  return { keys: n };
}

export async function maybeRunAutoBackup(): Promise<BackupEntry | null> {
  const s = loadBackupSettings();
  if (!s.autoEveryDays || s.autoEveryDays <= 0) return null;
  const last = s.lastAutoRun ? new Date(s.lastAutoRun) : null;
  const due = !last || ((Date.now() - last.getTime()) > s.autoEveryDays*24*3600*1000);
  if (!due) return null;
  const entry = await createBackup('Incremental', 'Auto‑backup', true);
  s.lastAutoRun = now(); saveBackupSettings(s);
  return entry;
}

export function summarize(entry: BackupEntry): string {
  const keys = Object.keys(entry.counts);
  return `${keys.length} keys • ${entry.sizeKB} KB`;
}

