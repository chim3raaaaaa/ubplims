import React from 'react';
import type { Block } from '@/data/reportDesigner';

export default function DesignerCanvas({
  blocks,
  onMove,
  onRemove,
  onChange,
}: {
  blocks: Block[];
  onMove: (index: number, dir: -1 | 1) => void;
  onRemove: (index: number) => void;
  onChange: (index: number, next: Block) => void;
}) {
  return (
    <div className="space-y-3">
      {blocks.map((b, i) => (
        <div key={i} className="g-card">
          <div className="g-card-pad space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold capitalize">{b.kind}</div>
              <div className="flex items-center gap-1">
                <button className="g-btn-ghost text-[12px]" onClick={() => onMove(i, -1)} disabled={i===0}>↑</button>
                <button className="g-btn-ghost text-[12px]" onClick={() => onMove(i, +1)} disabled={i===blocks.length-1}>↓</button>
                <button className="g-btn-ghost text-[12px]" onClick={() => onRemove(i)}>Remove</button>
              </div>
            </div>

            {b.kind === 'header' && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="md:col-span-3">
                  <label className="g-label">Text</label>
                  <input className="g-input w-full" value={b.text} onChange={(e) => onChange(i, { ...b, text: e.target.value })} />
                </div>
                <div>
                  <label className="g-label">Level</label>
                  <select className="g-input w-full" value={b.level} onChange={(e) => onChange(i, { ...b, level: Number(e.target.value) as any })}>
                    {[1,2,3].map(l => <option key={l} value={l}>H{l}</option>)}
                  </select>
                </div>
              </div>
            )}

            {b.kind === 'paragraph' && (
              <div>
                <label className="g-label">Text</label>
                <textarea className="g-input w-full min-h-[100px]" value={b.text} onChange={(e) => onChange(i, { ...b, text: e.target.value })} />
              </div>
            )}

            {b.kind === 'spacer' && (
              <div>
                <label className="g-label">Height (px)</label>
                <input type="number" className="g-input w-full" value={b.height} onChange={(e) => onChange(i, { ...b, height: Number(e.target.value) || 0 })} />
              </div>
            )}

            {b.kind === 'table' && (
              <div className="space-y-2">
                <div>
                  <label className="g-label">Columns (comma separated)</label>
                  <input className="g-input w-full" value={b.columns.join(', ')} onChange={(e) => onChange(i, { ...b, columns: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
                </div>
                <div>
                  <label className="g-label">Sample Rows</label>
                  <div className="space-y-2">
                    {(b.sampleRows ?? []).map((row, ridx) => (
                      <div key={ridx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                        <input className="g-input md:col-span-10" value={row.join(' | ')}
                          onChange={(e) => {
                            const parts = e.target.value.split('|').map(s => s.trim());
                            const next = (b.sampleRows ?? []).slice();
                            next[ridx] = parts;
                            onChange(i, { ...b, sampleRows: next });
                          }}
                          placeholder="Cell1 | Cell2 | Cell3" />
                        <button className="g-btn-ghost md:col-span-2" onClick={() => {
                          const next = (b.sampleRows ?? []).slice(); next.splice(ridx,1);
                          onChange(i, { ...b, sampleRows: next });
                        }}>Remove Row</button>
                      </div>
                    ))}
                    <button className="g-btn-ghost" onClick={() => onChange(i, { ...b, sampleRows: [...(b.sampleRows ?? []), ['—']] })}>+ Add Row</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

