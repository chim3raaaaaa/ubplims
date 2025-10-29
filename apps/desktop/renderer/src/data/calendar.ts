export type CalendarEvent = {
  id: string;
  title: string;
  sampleId: string;
  productType: string;   // Blocks, Pavers, Aggregates...
  testType: string;      // Compression, Sieve...
  site: string;
  date: string;          // YYYY-MM-DD
  time?: string;         // HH:mm
};

const seed: CalendarEvent[] = [
  { id: 'e1', title: 'Compression Test', sampleId: 'S-1045-1', productType: 'Blocks', testType: 'Compression', site: 'Trianon', date: ymd(0), time: '10:00' },
  { id: 'e2', title: 'Sampling — Aggregates', sampleId: 'A-778', productType: 'Aggregates', testType: 'Sieve Analysis', site: 'St Julien', date: ymd(1), time: '09:00' },
  { id: 'e3', title: 'Dimensions Check', sampleId: 'P-220', productType: 'Pavers', testType: 'Dimensions', site: 'Terre Rouge', date: ymd(2), time: '13:30' },
];

function ymd(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export async function listEvents(): Promise<CalendarEvent[]> {
  await new Promise((r) => setTimeout(r, 40));
  const raw = localStorage.getItem('lims-calendar');
  if (raw) return JSON.parse(raw);
  localStorage.setItem('lims-calendar', JSON.stringify(seed));
  return seed;
}

export async function addEvent(e: CalendarEvent): Promise<void> {
  const all = await listEvents();
  all.push(e);
  localStorage.setItem('lims-calendar', JSON.stringify(all));
}

export async function deleteEvent(id: string): Promise<void> {
  const all = await listEvents();
  const next = all.filter((x) => x.id !== id);
  localStorage.setItem('lims-calendar', JSON.stringify(next));
}

