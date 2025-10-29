import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ReportTemplate, ReportQuery } from '@/data/reports';

export default function GenerateReportModal({
  open,
  tpl,
  onClose,
  onGenerate,
}: {
  open: boolean;
  tpl: ReportTemplate | null;
  onClose: () => void;
  onGenerate: (q: ReportQuery) => Promise<string>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState<string>('');
  const [to, setTo] = useState<string>('');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [html, setHtml] = useState<string>('');

  useEffect(() => {
    if (open) {
      setFrom(''); setTo(''); setHtml('');
      const init: Record<string, boolean> = {};
      (tpl?.fields ?? []).forEach(f => { init[f] = true; });
      setChecked(init);
      setTimeout(() => ref.current?.querySelector<HTMLInputElement>('input[type="date"]')?.focus(), 40);
    }
  }, [open, tpl]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const selected = useMemo(() => Object.keys(checked).filter(k => checked[k]), [checked]);

  async function preview() {
    if (!tpl) return;
    const q: ReportQuery = { from, to, fields: selected };
    const out = await onGenerate(q);
    setHtml(out);
  }

  function download() {
    if (!html) return;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${tpl?.name ?? 'report'}.html`; a.click();
    URL.revokeObjectURL(url);
  }

  if (!open || !tpl) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal role="dialog">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={ref} className="relative g-card w-full max-w-5xl">
        <header className="px-5 py-4 border-b" style={{ borderColor: 'var(--g-border)' }}>
          <div className="text-sm font-semibold">Generate Report — {tpl.name}</div>
          <div className="text-[12px] g-muted">Choose range and fields, then preview.</div>
        </header>

        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="g-label">From</label>
              <input type="date" className="g-input w-full" value={from} onChange={(e)=>setFrom(e.target.value)} />
            </div>
            <div>
              <label className="g-label">To</label>
              <input type="date" className="g-input w-full" value={to} onChange={(e)=>setTo(e.target.value)} />
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold mb-2">Fields</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {(tpl.fields ?? []).map(f => (
                <label key={f} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={!!checked[f]} onChange={() => setChecked(c => ({ ...c, [f]: !c[f] }))} />
                  <span>{f}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="g-btn-primary" onClick={preview}>Preview</button>
            <button className="g-btn-ghost" onClick={download} disabled={!html}>Download HTML</button>
          </div>

          <div className="border rounded-lg overflow-hidden" style={{ borderColor: 'var(--g-border)' }}>
            {!html ? (
              <div className="p-5 text-sm g-muted">Preview will appear here…</div>
            ) : (
              <iframe title="report-preview" className="w-full h-[360px]" srcDoc={html} />
            )}
          </div>
        </div>

        <footer className="flex items-center justify-end gap-2 px-5 py-4 border-t" style={{ borderColor: 'var(--g-border)' }}>
          <button className="g-btn-ghost" onClick={onClose}>Close</button>
          <button className="g-btn-primary" onClick={download} disabled={!html}>Download</button>
        </footer>
      </div>
    </div>
  );
}

