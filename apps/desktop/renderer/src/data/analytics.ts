export type ProductType = 'Blocks' | 'Pavers' | 'Aggregates' | 'Kerbs' | 'Flagstone';
export type TestType = 'Compression' | 'Dimensions' | 'Sieve Analysis' | 'Density' | 'Flexural Strength';

export type DateRange = { from: string; to: string };
export type Filters = { product: 'All' | ProductType; test: 'All' | TestType };

export type KPI = { label: string; value: number; deltaPct?: number; hint?: string };
export type TrendPoint = { date: string; value: number };
export type Series = { name: string; points: TrendPoint[] };

const KEY = 'lims-analytics-mock';

type MockRow = { date: string; product: ProductType; test: TestType; ok: boolean; value: number };

function today(d = new Date()) {
  const yyyy = d.getFullYear(); const mm = String(d.getMonth()+1).padStart(2,'0'); const dd = String(d.getDate()).padStart(2,'0');
  return `${yyyy}-${mm}-${dd}`;
}
function daysAgo(n: number) { const d = new Date(); d.setDate(d.getDate()-n); return today(d); }

function seed(): MockRow[] {
  // Generate 120 days of pseudo-random data
  const products: ProductType[] = ['Blocks','Pavers','Aggregates','Kerbs','Flagstone'];
  const tests: TestType[] = ['Compression','Dimensions','Sieve Analysis','Density','Flexural Strength'];
  const rows: MockRow[] = [];
  for (let i=0;i<120;i++) {
    const date = daysAgo(120-i);
    for (const p of products.slice(0,3)) {
      for (const t of tests.slice(0,3)) {
        const base = 10 + (p==='Blocks'?8:0) + (t==='Compression'?12:0);
        const value = Math.max(1, Math.round(base + (Math.sin(i/8)*4) + (Math.random()*3-1.5)));
        const passRate = 0.86 + (Math.sin(i/15)*0.04) + (p==='Blocks'?0.03:0) + (t==='Compression'?0.02:0);
        for (let k=0;k<value;k++) {
          rows.push({ date, product: p, test: t, ok: Math.random() < passRate, value: 1 });
        }
      }
    }
  }
  return rows;
}

function load(): MockRow[] {
  const raw = localStorage.getItem(KEY);
  if (raw) return JSON.parse(raw);
  const data = seed();
  localStorage.setItem(KEY, JSON.stringify(data));
  return data;
}

function inRange(date: string, r: DateRange) {
  return (!r.from || date >= r.from) && (!r.to || date <= r.to);
}

export async function getKPIs(range: DateRange, f: Filters): Promise<KPI[]> {
  await new Promise(r=>setTimeout(r,30));
  const all = load().filter(row =>
    inRange(row.date, range) &&
    (f.product==='All' || row.product===f.product) &&
    (f.test==='All' || row.test===f.test)
  );
  const totalTests = all.length;
  const passed = all.filter(r => r.ok).length;
  const failed = totalTests - passed;
  const passRate = totalTests ? (passed/totalTests)*100 : 0;

  // Compare last 14d vs prev 14d
  const last14 = daysAgo(13); const last28 = daysAgo(27);
  const recent = all.filter(r => r.date >= last14).length;
  const prev = all.filter(r => r.date >= last28 && r.date < last14).length;
  const delta = prev ? ((recent - prev)/prev)*100 : 0;

  return [
    { label: 'Total Tests', value: totalTests, deltaPct: +delta.toFixed(1) },
    { label: 'Pass Rate', value: +passRate.toFixed(1), hint: '% passed' },
    { label: 'Passed', value: passed },
    { label: 'Failed', value: failed },
  ];
}

export async function getTrend(range: DateRange, f: Filters): Promise<Series[]> {
  await new Promise(r=>setTimeout(r,30));
  const all = load().filter(row =>
    inRange(row.date, range) &&
    (f.product==='All' || row.product===f.product) &&
    (f.test==='All' || row.test===f.test)
  );
  const byDate = new Map<string, { total: number; pass: number }>();
  for (const r of all) {
    const cur = byDate.get(r.date) ?? { total: 0, pass: 0 };
    cur.total += 1; cur.pass += r.ok ? 1 : 0;
    byDate.set(r.date, cur);
  }
  const dates = Array.from(byDate.keys()).sort();
  const total: Series = { name: 'Total', points: dates.map(d => ({ date: d, value: byDate.get(d)!.total })) };
  const pass: Series = { name: 'Passed', points: dates.map(d => ({ date: d, value: byDate.get(d)!.pass })) };
  const fail: Series = { name: 'Failed', points: dates.map(d => ({ date: d, value: byDate.get(d)!.total - byDate.get(d)!.pass })) };
  return [total, pass, fail];
}

export async function getTopBreakdown(range: DateRange, f: Filters): Promise<{ key: string; total: number; passRate: number }[]> {
  await new Promise(r=>setTimeout(r,30));
  const all = load().filter(row =>
    inRange(row.date, range) &&
    (f.product==='All' || row.product===f.product) &&
    (f.test==='All' || row.test===f.test)
  );
  const byKey = new Map<string, { total: number; pass: number }>();
  for (const r of all) {
    const key = `${r.product} • ${r.test}`;
    const cur = byKey.get(key) ?? { total: 0, pass: 0 };
    cur.total += 1; cur.pass += r.ok ? 1 : 0;
    byKey.set(key, cur);
  }
  const rows = Array.from(byKey.entries()).map(([key,v]) => ({ key, total: v.total, passRate: v.total ? (v.pass/v.total)*100 : 0 }));
  rows.sort((a,b) => b.total - a.total);
  return rows.slice(0, 8);
}

