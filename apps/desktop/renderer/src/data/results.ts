export type ResultStatus = 'Draft' | 'Submitted' | 'Approved';

export type ResultEntry = { key: string; value: string; unit?: string };
export type Result = {
  id: string;
  memoRef: string;       // link to memo
  sampleId: string;
  productType: string;   // Blocks, Pavers, Aggregates...
  testType: string;      // Compression, Sieve Analysis, Dimensions, etc.
  unit?: string;
  entries: ResultEntry[];
  remarks?: string;
  status: ResultStatus;
  testedOn: string;      // YYYY-MM-DD
  testedBy: string;
  createdAt: string;     // ISO
};

const DEFAULTS: Record<string, ResultEntry[]> = {
  Compression: [
    { key: 'Load', value: '', unit: 'kN' },
    { key: 'Area', value: '', unit: 'mm^2' },
    { key: 'Strength', value: '', unit: 'MPa' },
  ],
  'Sieve Analysis': [
    { key: '% Passing 10mm', value: '', unit: '%' },
    { key: '% Passing 5mm', value: '', unit: '%' },
  ],
  Dimensions: [
    { key: 'Length', value: '', unit: 'mm' },
    { key: 'Width', value: '', unit: 'mm' },
    { key: 'Height', value: '', unit: 'mm' },
  ],
  Density: [
    { key: 'Mass', value: '', unit: 'g' },
    { key: 'Volume', value: '', unit: 'cm^3' },
    { key: 'Density', value: '', unit: 'g/cm^3' },
  ],
};

const seed: Result[] = [
  {
    id: 'r1',
    memoRef: 'MEMO-2025-0101',
    sampleId: 'S-1045-1',
    productType: 'Blocks',
    testType: 'Compression',
    unit: 'MPa',
    entries: DEFAULTS['Compression'].map((x) => ({ ...x })),
    remarks: 'Initial set OK.',
    status: 'Submitted',
    testedOn: todayISO(),
    testedBy: 'Neel',
    createdAt: new Date().toISOString(),
  },
];

function storageKey() { return 'lims-results'; }
function load(): Result[] {
  const raw = localStorage.getItem(storageKey());
  if (raw) return JSON.parse(raw);
  localStorage.setItem(storageKey(), JSON.stringify(seed));
  return seed;
}
function save(list: Result[]) { localStorage.setItem(storageKey(), JSON.stringify(list)); }

export async function listResults(): Promise<Result[]> {
  await new Promise((r) => setTimeout(r, 40));
  return load();
}
export async function addResult(r: Result) {
  const list = load(); list.unshift(r); save(list);
}
export async function updateResult(id: string, patch: Partial<Result>) {
  const list = load().map((x) => (x.id === id ? { ...x, ...patch } : x)); save(list);
}
export async function removeResult(id: string) {
  const list = load().filter((x) => x.id !== id); save(list);
}
export async function setResultStatus(id: string, status: ResultStatus) {
  const list = load().map((x) => (x.id === id ? { ...x, status } : x)); save(list);
}
export function defaultEntriesFor(testType: string): ResultEntry[] {
  return (DEFAULTS[testType] ?? []).map((x) => ({ ...x }));
}
export function todayISO(): string {
  const d = new Date(); const yyyy = d.getFullYear(); const mm = String(d.getMonth()+1).padStart(2,'0'); const dd = String(d.getDate()).padStart(2,'0'); return `${yyyy}-${mm}-${dd}`;
}

