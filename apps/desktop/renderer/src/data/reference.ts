export type RefKind = 'Product' | 'Standard' | 'Site' | 'Machine' | 'Mould' | 'TestType' | 'Unit';

export type RefItem = {
  id: string;
  kind: RefKind;
  code: string;      // short code, unique within kind
  name: string;      // display name
  active: boolean;
  meta?: Record<string, string>; // freeform fields per kind
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

const KEY = 'lims-reference-data';

const SEED: RefItem[] = [
  I('Product','BLK','Blocks'),
  I('Product','PAV','Pavers'),
  I('Product','AGG','Aggregates'),
  I('Product','KERB','Kerbs'),
  I('Product','FLAG','Flagstone'),

  I('Standard','BS12390','BS EN 12390 (Concrete)'),
  I('Standard','BS1338','BS EN 1338 (Concrete paving blocks)'),
  I('Standard','BS1097','BS EN 1097 (Aggregates tests)'),
  I('Standard','BS812','BS 812 (Aggregates testing)'),

  I('TestType','COMP','Compression', { unit: 'MPa' }),
  I('TestType','DENS','Density', { unit: 'g/cm^3' }),
  I('TestType','SIEVE','Sieve Analysis', { unit: '%' }),
  I('TestType','DIM','Dimensions', { unit: 'mm' }),

  I('Unit','MPA','MPa'),
  I('Unit','PCT','%'),
  I('Unit','GCM3','g/cm^3'),
  I('Unit','MM','mm'),

  I('Site','TRI','Trianon'),
  I('Site','STJ','St Julien'),
  I('Site','TRG','Terre Rouge'),

  I('Machine','COMP01','Compressive Machine #1', { make: 'Controls', serial: 'C-1901' }),
  I('Machine','SIEVE01','Sieve Shaker #1', { make: 'Matest', serial: 'S-0203' }),

  I('Mould','M-100','Cube Mould 100 mm'),
  I('Mould','M-150','Cube Mould 150 mm'),
];

function I(kind: RefKind, code: string, name: string, meta?: Record<string, string>): RefItem {
  const now = new Date().toISOString();
  return { id: rid(), kind, code, name, active: true, meta, createdAt: now, updatedAt: now };
}

function rid(){ try { return crypto.getRandomValues(new Uint32Array(1))[0].toString(16); } catch { return Math.random().toString(16).slice(2); } }

function load(): RefItem[] {
  const raw = localStorage.getItem(KEY);
  if (raw) return JSON.parse(raw);
  localStorage.setItem(KEY, JSON.stringify(SEED));
  return SEED;
}
function save(items: RefItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export async function listKinds(): Promise<RefKind[]> {
  return ['Product','Standard','Site','Machine','Mould','TestType','Unit'];
}

export async function listRef(kind?: RefKind): Promise<RefItem[]> {
  await new Promise(r=>setTimeout(r,30));
  const all = load();
  return kind ? all.filter(x=>x.kind===kind) : all;
}

export async function upsertRef(item: RefItem): Promise<void> {
  const all = load();
  const idx = all.findIndex(x => x.id === item.id);
  if (idx >= 0) {
    all[idx] = { ...item, updatedAt: new Date().toISOString() };
  } else {
    all.unshift({ ...item, id: rid(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  }
  save(all);
}

export async function removeRef(id: string): Promise<void> {
  const all = load().filter(x => x.id !== id);
  save(all);
}

export async function setActive(id: string, active: boolean): Promise<void> {
  const all = load().map(x => x.id === id ? { ...x, active, updatedAt: new Date().toISOString() } : x);
  save(all);
}

export async function exportKind(kind: RefKind): Promise<string> {
  const list = await listRef(kind);
  return JSON.stringify(list, null, 2);
}

export async function importKind(kind: RefKind, json: string): Promise<{ count: number }> {
  const parsed = JSON.parse(json) as Partial<RefItem>[];
  const items = parsed.map(p => ({
    id: rid(),
    kind,
    code: String(p.code ?? ''),
    name: String(p.name ?? ''),
    active: p.active ?? true,
    meta: p.meta ?? {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } satisfies RefItem));
  const all = load();
  // Remove existing with same kind + code to avoid duplicates
  const filtered = all.filter(x => !(x.kind === kind && items.some(it => it.code === x.code)));
  save([...items, ...filtered]);
  return { count: items.length };
}

