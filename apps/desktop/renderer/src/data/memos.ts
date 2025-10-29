export type ProductType = 'Aggregates' | 'Blocks' | 'Pavers' | 'Kerbs' | 'Flagstone' | 'Dynamic';
export type StatusType = 'Draft' | 'Submitted' | 'Approved';

export type Memo = {
  id: string;
  memoRef: string;
  testRef: string;
  reportRef?: string;
  dateOfSampling: string; // YYYY-MM-DD
  sitePlant: string;
  officerInCharge: string;
  productType: ProductType;
  mixCode?: string;
  batchNo?: string;
  quantity?: string;
  testType: string;
  standard?: string;
  samplingMethod?: string;
  remarks?: string;
  status: StatusType;
  files?: string[]; // file names (placeholder)
  createdAt: string; // ISO
};

const seed: Memo[] = [
  { id: 'm1', memoRef: 'MEMO-2025-0101', testRef: 'T-554', reportRef: '', dateOfSampling: ymd(-1), sitePlant: 'Trianon', officerInCharge: 'Neel', productType: 'Blocks', mixCode: 'B25', batchNo: 'B-011', quantity: '30', testType: 'Compression', standard: 'BS EN 12390 (Concrete)', samplingMethod: 'Batch Sampling', remarks: '—', status: 'Submitted', createdAt: iso(-60) },
  { id: 'm2', memoRef: 'MEMO-2025-0102', testRef: 'T-555', reportRef: '', dateOfSampling: ymd(-2), sitePlant: 'St Julien', officerInCharge: 'Raj', productType: 'Aggregates', mixCode: '', batchNo: '', quantity: '—', testType: 'Sieve Analysis', standard: 'BS EN 1097 (Aggregates tests)', samplingMethod: 'Random Sampling', remarks: '—', status: 'Submitted', createdAt: iso(-120) },
  { id: 'm3', memoRef: 'MEMO-2025-0103', testRef: 'T-556', reportRef: '', dateOfSampling: ymd(-3), sitePlant: 'Terre Rouge', officerInCharge: 'Yash', productType: 'Pavers', mixCode: 'P35', batchNo: 'P-009', quantity: '20', testType: 'Dimensions', standard: 'BS EN 1338 (Concrete paving blocks)', samplingMethod: 'On-Site Sampling', remarks: 'check edges', status: 'Draft', createdAt: iso(-180) },
];

function iso(minAgo: number) { return new Date(Date.now() - minAgo*60000).toISOString(); }
function ymd(offsetDays: number): string {
  const d = new Date(); d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear(); const mm = String(d.getMonth()+1).padStart(2,'0'); const dd = String(d.getDate()).padStart(2,'0');
  return `${yyyy}-${mm}-${dd}`;
}

function load(): Memo[] {
  const raw = localStorage.getItem('lims-memos');
  if (raw) return JSON.parse(raw);
  localStorage.setItem('lims-memos', JSON.stringify(seed));
  return seed;
}
function save(list: Memo[]) {
  localStorage.setItem('lims-memos', JSON.stringify(list));
}

export async function listMemos(): Promise<Memo[]> {
  await new Promise((r) => setTimeout(r, 40));
  return load();
}

export async function addMemo(m: Memo) {
  const list = load();
  list.unshift(m);
  save(list);
}

export async function updateMemo(id: string, patch: Partial<Memo>) {
  const list = load().map((x) => (x.id === id ? { ...x, ...patch } : x));
  save(list);
}

export async function removeMemo(id: string) {
  const list = load().filter((x) => x.id !== id);
  save(list);
}

export async function setStatus(id: string, status: StatusType) {
  const list = load().map((x) => (x.id === id ? { ...x, status } : x));
  save(list);
}

export async function bulkSetStatus(ids: string[], status: StatusType) {
  const set = new Set(ids);
  const list = load().map((x) => (set.has(x.id) ? { ...x, status } : x));
  save(list);
}

