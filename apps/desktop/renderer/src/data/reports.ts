export type ReportScope = 'Memos' | 'Results' | 'Mix Designs' | 'Reference Data';
export type ReportTemplate = {
  id: string;
  name: string;
  scope: ReportScope;
  description?: string;
  fields: string[];     // available columns/sections
  createdAt: string;    // ISO
  updatedAt: string;    // ISO
};

export type ReportQuery = {
  from?: string; // YYYY-MM-DD
  to?: string;   // YYYY-MM-DD
  filters?: Record<string, string>;
  fields?: string[]; // selected columns
};

const seed: ReportTemplate[] = [
  { id: 't1', name: 'Memo Register', scope: 'Memos', description: 'List of test memos with status', fields: ['Memo Ref', 'Test Ref', 'Product', 'Test', 'Site', 'DOS', 'Status'], createdAt: nowISO(), updatedAt: nowISO() },
  { id: 't2', name: 'Result Summary', scope: 'Results', description: 'Readings and summary by test', fields: ['Memo Ref', 'Sample ID', 'Product', 'Test', 'Status', 'Tested On', 'Tested By'], createdAt: nowISO(), updatedAt: nowISO() },
  { id: 't3', name: 'Mix Design Register', scope: 'Mix Designs', description: 'Mix targets and approvals', fields: ['Mix Code', 'Product', 'Target Strength', 'Status'], createdAt: nowISO(), updatedAt: nowISO() },
];

function nowISO(){ return new Date().toISOString(); }
function storageKey(){ return 'lims-report-templates'; }
function load(): ReportTemplate[] {
  const raw = localStorage.getItem(storageKey());
  if (raw) return JSON.parse(raw);
  localStorage.setItem(storageKey(), JSON.stringify(seed));
  return seed;
}
function save(list: ReportTemplate[]){ localStorage.setItem(storageKey(), JSON.stringify(list)); }

export async function listTemplates(): Promise<ReportTemplate[]> {
  await new Promise((r)=>setTimeout(r,40));
  return load();
}
export async function upsertTemplate(t: ReportTemplate){
  const list = load();
  const i = list.findIndex(x => x.id === t.id);
  if (i >= 0) list[i] = { ...t, updatedAt: nowISO() };
  else list.unshift({ ...t, createdAt: nowISO(), updatedAt: nowISO() });
  save(list);
}
export async function removeTemplate(id: string){
  const list = load().filter(x => x.id !== id); save(list);
}

// Generates a trivial HTML table as string to preview/export
export async function generateReport(tpl: ReportTemplate, q: ReportQuery): Promise<string> {
  // Placeholder: in real app, this would IPC to main/service to fetch actual rows
  await new Promise((r)=>setTimeout(r,60));
  const cols = q.fields?.length ? q.fields : tpl.fields;
  const rows: string[][] = mockRows(tpl.scope, cols);
  const head = cols.map(c => `<th style="border:1px solid #ccc;padding:6px;text-align:left;">${c}</th>`).join('');
  const body = rows.map(r => `<tr>${r.map(c => `<td style="border:1px solid #ddd;padding:6px;">${c}</td>`).join('')}</tr>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${tpl.name}</title></head><body>
  <h2 style="font-family:system-ui;margin:12px 0;">${tpl.name}</h2>
  <div style="color:#666;font:12px system-ui;margin:4px 0;">Scope: ${tpl.scope} • From ${q.from || '—'} to ${q.to || '—'}</div>
  <table style="border-collapse:collapse;font:13px system-ui;margin-top:8px;"> <thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
  </body></html>`;
}

function mockRows(scope: ReportScope, cols: string[]): string[][] {
  const sample = {
    'Memo Ref': 'MEMO-2025-0101',
    'Test Ref': 'T-554',
    'Product': 'Blocks',
    'Test': 'Compression',
    'Site': 'Trianon',
    'DOS': '2025-10-28',
    'Status': 'Submitted',
    'Memo Count': '3',
    'Sample ID': 'S-1045-1',
    'Tested On': '2025-10-29',
    'Tested By': 'Neel',
    'Target Strength': '25 MPa',
    'Mix Code': 'B25',
  } as Record<string,string>;
  const row = cols.map(c => sample[c] ?? '-');
  return [row, row, row];
}

