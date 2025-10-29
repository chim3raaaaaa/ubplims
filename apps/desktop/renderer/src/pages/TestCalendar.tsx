import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Card from '@/components/genesis/Card';
import Toolbar from '@/components/genesis/Toolbar';
import { useToast } from '@/components/genesis/Toast';
import EventModal from '@/components/calendar/EventModal';
import { addEvent, CalendarEvent, deleteEvent, listEvents } from '@/data/calendar';

type ViewMode = 'month' | 'week';

export default function TestCalendar(){
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [view, setView] = useState<ViewMode>('month');
  const [cursor, setCursor] = useState(new Date());
  const [filters, setFilters] = useState({ product: 'All', test: 'All' });
  const [open, setOpen] = useState<null | { date?: string }>(null);
  const { addToast } = useToast();

  useEffect(() => { (async () => setEvents(await listEvents()))(); }, []);

  const filtered = useMemo(() => {
    return events.filter(e =>
      (filters.product === 'All' || e.productType === filters.product) &&
      (filters.test === 'All' || e.testType === filters.test)
    );
  }, [events, filters]);

  function startOfMonth(d: Date) { return new Date(d.getFullYear(), d.getMonth(), 1); }
  function endOfMonth(d: Date) { return new Date(d.getFullYear(), d.getMonth()+1, 0); }
  function startOfWeek(d: Date) {
    const x = new Date(d);
    const day = (x.getDay() + 6) % 7; // Monday=0
    x.setDate(x.getDate() - day);
    x.setHours(0,0,0,0);
    return x;
  }
  function addDays(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate()+n); return x; }
  function fmt(d: Date) {
    const yyyy = d.getFullYear(); const mm = String(d.getMonth()+1).padStart(2,'0'); const dd = String(d.getDate()).padStart(2,'0');
    return `${yyyy}-${mm}-${dd}`;
  }

  // Build grid cells
  const cells = useMemo(() => {
    if (view === 'week') {
      const start = startOfWeek(cursor);
      return Array.from({ length: 7 }, (_, i) => addDays(start, i));
    } else {
      const first = startOfMonth(cursor);
      const last = endOfMonth(cursor);
      const pre = (first.getDay() + 6) % 7; // days from previous month (Mon start)
      const total = pre + last.getDate();
      const rows = Math.ceil(total / 7) * 7;
      const start = addDays(first, -pre);
      return Array.from({ length: rows }, (_, i) => addDays(start, i));
    }
  }, [cursor, view]);

  function isSameDay(a: Date, b: Date) { return a.toDateString() === b.toDateString(); }
  function isToday(d: Date) { return isSameDay(d, new Date()); }
  function inCurrentMonth(d: Date) { return d.getMonth() === cursor.getMonth(); }

  async function handleCreate(payload: Omit<CalendarEvent, 'id'>) {
    const e: CalendarEvent = { id: cryptoRandom(), ...payload };
    await addEvent(e);
    setEvents(await listEvents());
    addToast({ variant: 'success', title: 'Event added', message: `${e.title} on ${e.date}` });
  }

  async function handleDelete(id: string) {
    await deleteEvent(id);
    setEvents(await listEvents());
    addToast({ variant: 'success', title: 'Event removed' });
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Test Calendar" sub="Schedule and view sampling & tests" />

      {/* Toolbar */}
      <Toolbar
        left={<div className="flex items-center gap-2">
          <button className="g-btn-ghost" onClick={() => setCursor(new Date())}>Today</button>
          <button className="g-btn-ghost" onClick={() => setCursor(addDays(cursor, view==='week' ? -7 : -30))}>◀</button>
          <div className="px-2 text-sm">{cursor.toLocaleString(undefined, { month: 'long', year: 'numeric' })}</div>
          <button className="g-btn-ghost" onClick={() => setCursor(addDays(cursor, view==='week' ? 7 : 30))}>▶</button>
        </div>}
        right={<div className="flex items-center gap-2">
          <select className="g-input" value={filters.product} onChange={(e) => setFilters(f => ({ ...f, product: e.target.value }))}>
            {['All','Blocks','Pavers','Aggregates','Kerbs','Flagstone','Dynamic'].map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select className="g-input" value={filters.test} onChange={(e) => setFilters(f => ({ ...f, test: e.target.value }))}>
            {['All','Compression','Dimensions','Sieve Analysis','Density','Flexural Strength','Custom'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <div className="border-l mx-1" style={{borderColor:'var(--g-border)'}}></div>
          <button className={`g-btn-ghost ${view==='month' ? 'ring-1 ring-gray-300 dark:ring-gray-700' : ''}`} onClick={() => setView('month')}>Month</button>
          <button className={`g-btn-ghost ${view==='week' ? 'ring-1 ring-gray-300 dark:ring-gray-700' : ''}`} onClick={() => setView('week')}>Week</button>
          <button className="g-btn-primary" onClick={() => setOpen({})}>+ New</button>
        </div>}
      />

      {/* Calendar Grid */}
      <Card>
        <div className={view==='week' ? 'grid grid-cols-7 gap-[1px]' : 'grid grid-cols-7 gap-[1px]'}>
          {cells.map((d, idx) => {
            const dayStr = fmt(d);
            const dayEvents = filtered.filter(ev => ev.date === dayStr);
            const muted = view==='month' && !inCurrentMonth(d);
            return (
              <div key={idx} className={`min-h-[120px] p-2 border ${muted ? 'opacity-50' : ''}`} style={{borderColor:'var(--g-border)'}}>
                <div className="flex items-center justify-between mb-1">
                  <div className={`text-[12px] ${isToday(d) ? 'font-semibold' : 'g-muted'}`}>{d.getDate()}</div>
                  <button className="g-btn-ghost text-[12px] px-2 py-1" onClick={() => setOpen({ date: dayStr })}>New</button>
                </div>
                <div className="space-y-1">
                  {dayEvents.map(ev => (
                    <div key={ev.id} className="rounded-lg px-2 py-1 text-[12px] border hover:bg-gray-50 dark:hover:bg-gray-900/40" style={{borderColor:'var(--g-border)'}}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="truncate"><span className="font-semibold">{ev.time ?? ''}</span> {ev.title}</div>
                        <button className="g-btn-ghost text-[11px] px-1 py-0.5" onClick={() => handleDelete(ev.id)}>×</button>
                      </div>
                      <div className="g-muted truncate">{ev.sampleId} • {ev.productType} • {ev.testType} • {ev.site}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {open && (
        <EventModal
          open={!!open}
          initialDate={open.date}
          onClose={() => setOpen(null)}
          onSave={async (payload) => {
            await handleCreate(payload);
          }}
        />
      )}
    </div>
  );
}

function cryptoRandom(){
  try { return crypto.getRandomValues(new Uint32Array(1))[0].toString(16); } catch { return Math.random().toString(16).slice(2); }
}
