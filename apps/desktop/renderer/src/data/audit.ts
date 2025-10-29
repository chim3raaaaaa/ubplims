export type Severity = 'INFO' | 'WARN' | 'ERROR' | 'SECURITY';
export type EntityType =
  | 'Memo' | 'Result' | 'Report' | 'MixDesign' | 'Reference' | 'User' | 'Settings' | 'System';

export type AuditEvent = {
  id: string;
  ts: string;             // ISO timestamp
  severity: Severity;
  actor: string;          // user/email or 'system'
  action: string;         // e.g., 'memo:create'
  entityType: EntityType; // e.g., 'Memo'
  entityId?: string;      // e.g., 'MEMO-2025-0001'
  ip?: string;            // optional
  note?: string;
  before?: any;           // snapshot (partial)
  after?: any;            // snapshot (partial)
};

const KEY = 'lims-audit-events';

function now(){ return new Date().toISOString(); }
export function rid(){ try { return crypto.getRandomValues(new Uint32Array(1))[0].toString(16); } catch { return Math.random().toString(16).slice(2); } }

function seed(): AuditEvent[] {
  const t = new Date();
  const ago = (d: number) => { const x = new Date(t.getTime() - d*24*3600*1000); return x.toISOString(); };
  return [
    { id: rid(), ts: ago(0.3), severity: 'INFO', actor: 'neel@ubp.mu', action: 'settings:update', entityType: 'Settings', note: 'Updated thresholds', before: { cube: { target: 25 } }, after: { cube: { target: 28 } } },
    { id: rid(), ts: ago(1), severity: 'WARN', actor: 'tech.a@ubp.mu', action: 'result:edit', entityType: 'Result', entityId: 'CUBE-24-000123', note: 'Adjusted MPa value', before: { mpa: 24.7 }, after: { mpa: 26.1 } },
    { id: rid(), ts: ago(2), severity: 'INFO', actor: 'system', action: 'backup:create', entityType: 'System', note: 'Auto-backup created' },
    { id: rid(), ts: ago(5), severity: 'SECURITY', actor: 'unknown@ext', action: 'auth:failed', entityType: 'System', note: 'Failed login', ip: '10.10.0.45' },
    { id: rid(), ts: ago(9), severity: 'ERROR', actor: 'system', action: 'report:render', entityType: 'Report', note: 'Template missing' },
    { id: rid(), ts: ago(12), severity: 'INFO', actor: 'lab.manager@ubp.mu', action: 'mix:approve', entityType: 'MixDesign', entityId: 'P35', note: 'Approved' },
  ];
}

function load(): AuditEvent[] {
  const raw = localStorage.getItem(KEY);
  if (raw) return JSON.parse(raw);
  const s = seed();
  localStorage.setItem(KEY, JSON.stringify(s));
  return s;
}
function save(list: AuditEvent[]){
  const sorted = list.slice().sort((a,b) => (new Date(b.ts).getTime() - new Date(a.ts).getTime()));
  localStorage.setItem(KEY, JSON.stringify(sorted));
}

export type AuditQuery = {
  from?: string; // ISO date YYYY-MM-DD
  to?: string;   // ISO date YYYY-MM-DD
  severity?: 'All' | Severity;
  entityType?: 'All' | EntityType;
  actor?: string; // substring
  q?: string;     // text search on note/action/entityId
};

export async function listEvents(q: AuditQuery = {}): Promise<AuditEvent[]> {
  await nap();
  const all = load();
  const fromISO = q.from ? new Date(q.from + 'T00:00:00').toISOString() : '';
  const toISO = q.to ? new Date(q.to + 'T23:59:59').toISOString() : '';
  const actor = (q.actor ?? '').toLowerCase();
  const txt = (q.q ?? '').toLowerCase();
  return all.filter(e =>
    (!fromISO || e.ts >= fromISO) &&
    (!toISO || e.ts <= toISO) &&
    (!q.severity || q.severity === 'All' || e.severity === q.severity) &&
    (!q.entityType || q.entityType === 'All' || e.entityType === q.entityType) &&
    (actor === '' || e.actor.toLowerCase().includes(actor)) &&
    (txt === '' || (e.note ?? '').toLowerCase().includes(txt) || e.action.toLowerCase().includes(txt) || (e.entityId ?? '').toLowerCase().includes(txt))
  );
}

export async function recordEvent(ev: Omit<AuditEvent,'id'|'ts'> & Partial<Pick<AuditEvent,'id'|'ts'>>): Promise<AuditEvent> {
  const list = load();
  const e: AuditEvent = {
    id: ev.id ?? rid(),
    ts: ev.ts ?? now(),
    severity: ev.severity,
    actor: ev.actor,
    action: ev.action,
    entityType: ev.entityType,
    entityId: ev.entityId,
    ip: ev.ip,
    note: ev.note,
    before: ev.before,
    after: ev.after,
  };
  list.unshift(e); save(list);
  return e;
}

export async function exportJSON(q: AuditQuery = {}): Promise<void> {
  const rows = await listEvents(q);
  const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `audit_${Date.now()}.json`; a.click();
}

export async function exportCSV(q: AuditQuery = {}): Promise<void> {
  const rows = await listEvents(q);
  const header = ['ts','severity','actor','action','entityType','entityId','ip','note'];
  const lines = [header.join(',')].concat(rows.map(r => header.map(h => csvCell((r as any)[h])).join(',')));
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `audit_${Date.now()}.csv`; a.click();
}

export async function purgeOlderThan(days: number): Promise<number> {
  const all = load();
  const cutoff = Date.now() - (days*24*3600*1000);
  const keep = all.filter(e => new Date(e.ts).getTime() >= cutoff);
  save(keep);
  return all.length - keep.length;
}

function csvCell(v: any){
  if (v == null) return '';
  const s = String(v).replace(/"/g,'""');
  return s.includes(',') || s.includes('\n') ? `"${s}"` : s;
}
async function nap(ms=25){ return new Promise(r=>setTimeout(r,ms)); }

