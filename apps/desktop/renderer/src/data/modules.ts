export type ModuleId =
  | 'dashboard' | 'calendar' | 'notifications' | 'memoInbox' | 'memos'
  | 'results' | 'reports' | 'reportDesigner' | 'modules' | 'dataHub'
  | 'referenceData' | 'mixDesigns' | 'analytics' | 'users' | 'settings'
  | 'diagnostics' | 'backupCenter' | 'auditTrail';

export type LabModule = {
  id: ModuleId;
  name: string;
  route: string;
  description: string;
  enabled: boolean;
  pinned?: boolean;
  tags?: string[];
  version: string;
  permissions?: string[];   // placeholder for RBAC
  order: number;
  updatedAt: string;        // ISO
  createdAt: string;        // ISO
};

const SEED: LabModule[] = [
  M('dashboard','Dashboard','/dashboard','Overview and KPIs',true,['core'],['read']),
  M('calendar','Test Calendar','/test-calendar','Plan sampling and tests',true,['planning'],['read','write']),
  M('notifications','Notifications','/notifications','System and workflow updates',true,['core'],['read']),
  M('memoInbox','Memo Inbox','/memos/inbox','Review new memos',true,['memos'],['read','approve']),
  M('memos','Memo Management','/memos','Create and edit memos',true,['memos'],['read','write','delete']),
  M('results','Results Manager','/results','Enter and approve results',true,['tests'],['read','write','approve']),
  M('reports','Reports','/reports','Generate printable reports',true,['reports'],['read']),
  M('reportDesigner','Report Designer','/reports/designer','Design report layouts',true,['reports'],['write']),
  M('dataHub','Data Hub','/data-hub','Pipelines, imports & sync',true,['data'],['write']),
  M('referenceData','Reference Data','/reference-data','Standards, products and lookups',true,['admin'],['write']),
  M('mixDesigns','Mix Designs','/mix-designs','Mix targets and approvals',true,['mix'],['write']),
  M('analytics','Analytics','/analytics','Trends and performance',true,['analysis'],['read']),
  M('users','Users','/users','User accounts & roles',true,['admin'],['admin']),
  M('settings','Settings','/settings','Application settings',true,['admin'],['admin']),
  M('diagnostics','Diagnostics','/diagnostics','System health & logs',true,['admin'],['admin']),
  M('backupCenter','Backup Center','/backup-center','Backups & restore',true,['admin'],['admin']),
  M('auditTrail','Audit Trail','/audit-trail','Actions & changes history',true,['admin'],['read']),
];

function M(id: ModuleId, name: string, route: string, description: string, enabled: boolean, tags: string[], permissions: string[]): LabModule {
  const now = new Date().toISOString();
  return { id, name, route, description, enabled, tags, permissions, version: '1.0.0', order: 0, createdAt: now, updatedAt: now };
}

function key(){ return 'lims-modules'; }
function load(): LabModule[] {
  const raw = localStorage.getItem(key());
  if (raw) return JSON.parse(raw);
  // Normalize order
  const seeded = SEED.map((m, i) => ({ ...m, order: i }));
  localStorage.setItem(key(), JSON.stringify(seeded));
  return seeded;
}
function save(list: LabModule[]){
  localStorage.setItem(key(), JSON.stringify(list.map((m, i) => ({ ...m, order: i, updatedAt: new Date().toISOString() }))));
}

export async function listModules(): Promise<LabModule[]> {
  await new Promise(r=>setTimeout(r,30));
  return load().sort((a,b)=>a.order-b.order);
}
export async function setEnabled(id: ModuleId, enabled: boolean) {
  const list = load().map(m => m.id === id ? { ...m, enabled } : m);
  save(list);
}
export async function setPinned(id: ModuleId, pinned: boolean) {
  const list = load().map(m => m.id === id ? { ...m, pinned } : m);
  save(list);
}
export async function reorder(id: ModuleId, dir: -1 | 1) {
  const list = load().sort((a,b)=>a.order-b.order);
  const i = list.findIndex(m => m.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  const tmp = list[i]; list[i] = list[j]; list[j] = tmp;
  save(list);
}
export async function updateModule(id: ModuleId, patch: Partial<LabModule>) {
  const list = load().map(m => m.id === id ? { ...m, ...patch } : m);
  save(list);
}
export async function removeModule(id: ModuleId) {
  const list = load().filter(m => m.id !== id);
  save(list);
}

