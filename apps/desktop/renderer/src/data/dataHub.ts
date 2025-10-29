export type PipelineStatus = 'Idle' | 'Running' | 'Success' | 'Error';
export type SourceKind = 'CSV' | 'Excel' | 'OneDrive' | 'IQY' | 'API';
export type TargetKind = 'Memos' | 'Results' | 'Mix Designs' | 'Reference Data' | 'Custom';

export type Pipeline = {
  id: string;
  name: string;
  enabled: boolean;
  source: {
    kind: SourceKind;
    path?: string;           // local path / drive path / url (placeholder)
  };
  target: {
    kind: TargetKind;
    table?: string;          // optional table/collection name
  };
  mapping: { from: string; to: string }[]; // column mapping
  schedule?: string;        // cron-ish string or "Daily 09:00" (display only)
  status: PipelineStatus;
  lastRun?: string;         // ISO
  lastMessage?: string;
  updatedAt: string;        // ISO
  createdAt: string;        // ISO
};

function key(){ return 'lims-datahub-pipelines'; }
function now(){ return new Date().toISOString(); }

const SEED: Pipeline[] = [
  P('Memo CSV Import','CSV','Memos',[{from:'MemoRef',to:'memoRef'},{from:'TestRef',to:'testRef'}],'Daily 08:00'),
  P('Results Excel Sync','Excel','Results',[{from:'SampleID',to:'sampleId'},{from:'Result',to:'entries[0].value'}],'Hourly'),
  P('Mix Design IQY','IQY','Mix Designs',[{from:'MixCode',to:'mixCode'},{from:'TargetMPa',to:'targetStrength'}],'Daily 18:00'),
];

function P(name: string, sk: SourceKind, tk: TargetKind, mapping: {from:string;to:string}[], schedule: string): Pipeline {
  return {
    id: cryptoRandom(),
    name,
    enabled: true,
    source: { kind: sk, path: '' },
    target: { kind: tk, table: '' },
    mapping,
    schedule,
    status: 'Idle',
    lastRun: undefined,
    lastMessage: '',
    createdAt: now(),
    updatedAt: now(),
  };
}

function load(): Pipeline[] {
  const raw = localStorage.getItem(key());
  if (raw) return JSON.parse(raw);
  localStorage.setItem(key(), JSON.stringify(SEED));
  return SEED;
}
function save(list: Pipeline[]){
  localStorage.setItem(key(), JSON.stringify(list.map(p => ({ ...p, updatedAt: now() }))));
}

export async function listPipelines(): Promise<Pipeline[]> {
  await new Promise(r=>setTimeout(r,40));
  return load();
}
export async function upsertPipeline(p: Pipeline){
  const list = load();
  const i = list.findIndex(x => x.id === p.id);
  if (i >= 0) list[i] = { ...p, updatedAt: now() };
  else list.unshift({ ...p, createdAt: now(), updatedAt: now() });
  save(list);
}
export async function removePipeline(id: string){
  const list = load().filter(x => x.id !== id);
  save(list);
}
export async function setEnabled(id: string, enabled: boolean){
  const list = load().map(x => x.id === id ? { ...x, enabled } : x);
  save(list);
}
export async function runPipeline(id: string): Promise<Pipeline> {
  // Simulates a short run with success/failure
  let list = load();
  const i = list.findIndex(x => x.id === id);
  if (i < 0) throw new Error('Pipeline not found');
  list[i] = { ...list[i], status: 'Running', lastMessage: 'Starting…' };
  save(list);
  await new Promise(r=>setTimeout(r, 400));
  const ok = Math.random() > 0.1; // 90% success
  list = load();
  if (ok) {
    list[i] = { ...list[i], status: 'Success', lastRun: now(), lastMessage: 'Completed successfully.' };
  } else {
    list[i] = { ...list[i], status: 'Error', lastRun: now(), lastMessage: 'Failed to fetch source.' };
  }
  save(list);
  return list[i];
}

// Utility
export function cryptoRandom(){ try { return crypto.getRandomValues(new Uint32Array(1))[0].toString(16); } catch { return Math.random().toString(16).slice(2); } }

