export type MixStatus = 'Draft' | 'Pending' | 'Approved' | 'Archived';
export type ProductType = 'Blocks' | 'Pavers' | 'Aggregates' | 'Kerbs' | 'Flagstone';

export type MixDesign = {
  id: string;
  mixCode: string;              // e.g., B25, P35
  productType: ProductType;
  targetStrengthMPa: number;    // target compressive strength (MPa)
  slump?: string;               // optional slump class
  notes?: string;

  // Proportions per m³ (example placeholders)
  cementKg: number;
  waterKg: number;
  sandKg: number;
  aggregateKg: number;
  admixtureKg?: number;

  wOverC?: number;              // computed water/cement ratio
  yield_m3?: number;            // optional

  status: MixStatus;
  createdAt: string;
  updatedAt: string;
  approvedBy?: string;
  approvedAt?: string;
};

function key(){ return 'lims-mix-designs'; }
function now(){ return new Date().toISOString(); }
export function rid(){ try { return crypto.getRandomValues(new Uint32Array(1))[0].toString(16); } catch { return Math.random().toString(16).slice(2); } }

const SEED: MixDesign[] = [
  M('B25','Blocks',25, 350, 175, 650, 1050, undefined, 'Pending'),
  M('P35','Pavers',35, 380, 170, 620, 1100, 2.5, 'Approved', 'Neel'),
];

function M(code: string, pt: ProductType, fck: number, c: number, w: number, s: number, agg: number, adm?: number, status: MixStatus = 'Draft', approver?: string): MixDesign {
  const wOverC = c > 0 ? +(w / c).toFixed(2) : undefined;
  const t = now();
  return {
    id: rid(),
    mixCode: code,
    productType: pt,
    targetStrengthMPa: fck,
    slump: 'S2',
    cementKg: c,
    waterKg: w,
    sandKg: s,
    aggregateKg: agg,
    admixtureKg: adm,
    wOverC,
    status,
    createdAt: t,
    updatedAt: t,
    approvedBy: status === 'Approved' ? (approver || 'Lab') : undefined,
    approvedAt: status === 'Approved' ? t : undefined,
    notes: '',
  };
}

function load(): MixDesign[] {
  const raw = localStorage.getItem(key());
  if (raw) return JSON.parse(raw);
  localStorage.setItem(key(), JSON.stringify(SEED));
  return SEED;
}
function save(list: MixDesign[]){ localStorage.setItem(key(), JSON.stringify(list.map(x => ({ ...x, updatedAt: now(), wOverC: x.cementKg > 0 ? +(x.waterKg / x.cementKg).toFixed(2) : undefined })))) }

export async function listMixes(): Promise<MixDesign[]> {
  await new Promise(r=>setTimeout(r,30));
  return load();
}
export async function upsertMix(m: MixDesign){
  const list = load();
  const i = list.findIndex(x => x.id === m.id);
  if (i >= 0) list[i] = { ...m, updatedAt: now() };
  else list.unshift({ ...m, id: rid(), createdAt: now(), updatedAt: now() });
  save(list);
}
export async function removeMix(id: string){
  const list = load().filter(x => x.id !== id);
  save(list);
}
export async function setStatus(id: string, status: MixStatus, by?: string){
  const t = now();
  const list = load().map(x => x.id === id ? {
    ...x,
    status,
    approvedAt: status === 'Approved' ? t : x.approvedAt,
    approvedBy: status === 'Approved' ? (by || 'Lab') : x.approvedBy,
    updatedAt: t
  } : x);
  save(list);
}

