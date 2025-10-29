import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import Card from '@/components/genesis/Card';
import { useToast } from '@/components/genesis/Toast';
import { listTemplates, ReportTemplate } from '@/data/reports';
import { Block, Layout, defaultLayout, loadLayout, saveLayout, materializeHTML } from '@/data/reportDesigner';
import DesignerCanvas from '@/components/reports/DesignerCanvas';

export default function ReportDesigner(){
  const { addToast } = useToast();
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [tpl, setTpl] = useState<ReportTemplate | null>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [html, setHtml] = useState<string>('');

  useEffect(() => { (async () => setTemplates(await listTemplates()))(); }, []);
  useEffect(() => { (async () => {
    if (!tpl) return;
    const L = await loadLayout(tpl.id, tpl.name);
    setLayout(L);
    setHtml(materializeHTML(L));
  })(); }, [tpl]);

  const palette: Block[] = useMemo(() => ([
    { kind: 'header', text: 'Heading', level: 2 },
    { kind: 'paragraph', text: 'Paragraph text…' },
    { kind: 'table', columns: ['A','B','C'], sampleRows: [['—','—','—']] },
    { kind: 'spacer', height: 12 },
  ]), []);

  function addBlock(b: Block) { if (!layout) return; setLayout({ ...layout, blocks: [...layout.blocks, structuredClone(b)] }); }
  function moveBlock(i: number, dir: -1|1) {
    if (!layout) return;
    const arr = layout.blocks.slice();
    const j = i + dir; if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    setLayout({ ...layout, blocks: arr });
  }
  function removeBlock(i: number) {
    if (!layout) return;
    const arr = layout.blocks.slice(); arr.splice(i,1);
    setLayout({ ...layout, blocks: arr });
  }
  function changeBlock(i: number, next: Block) {
    if (!layout) return;
    const arr = layout.blocks.slice(); arr[i] = next;
    setLayout({ ...layout, blocks: arr });
  }

  function refreshPreview() {
    if (!layout) return;
    const L = { ...layout, updatedAt: new Date().toISOString() };
    setHtml(materializeHTML(L));
  }

  async function persist() {
    if (!layout) return;
    await saveLayout(layout);
    addToast({ variant: 'success', title: 'Layout saved', message: layout.name });
  }

  function download() {
    if (!html || !layout) return;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${layout.name}.html`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      <SectionHeader title="Report Designer" sub="Assemble and customize printable report layouts" />

      <Toolbar
        left={<div className="flex items-center gap-2">
          <select className="g-input" value={tpl?.id ?? ''} onChange={(e)=>{
            const x = templates.find(t => t.id === e.target.value) || null;
            setTpl(x);
          }}>
            <option value="" disabled>Select a template…</option>
            {templates.map(t => <option key={t.id} value={t.id}>{t.name} — {t.scope}</option>)}
          </select>
          <button className="g-btn-ghost" onClick={()=>{ if (tpl) setLayout(defaultLayout(tpl.id, tpl.name)); }}>Reset Layout</button>
          <button className="g-btn-ghost" onClick={refreshPreview} disabled={!layout}>Preview</button>
        </div>}
        right={<div className="flex items-center gap-2">
          <button className="g-btn-ghost" onClick={persist} disabled={!layout}>Save Layout</button>
          <button className="g-btn-primary" onClick={download} disabled={!html}>Export HTML</button>
        </div>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Palette */}
        <Card className="lg:col-span-3">
          <div className="text-sm font-semibold mb-2">Palette</div>
          <div className="space-y-2">
            {palette.map((b, i) => (
              <button key={i} className="g-btn-ghost w-full text-left" onClick={()=>addBlock(b)}>
                + Add {b.kind.charAt(0).toUpperCase() + b.kind.slice(1)}
              </button>
            ))}
          </div>
        </Card>

        {/* Canvas */}
        <div className="lg:col-span-5">
          {!layout ? (
            <Card><div className="g-muted">Select a template to start designing…</div></Card>
          ) : (
            <DesignerCanvas blocks={layout.blocks} onMove={moveBlock} onRemove={removeBlock} onChange={changeBlock} />
          )}
        </div>

        {/* Preview */}
        <Card className="lg:col-span-4">
          <div className="text-sm font-semibold mb-2">Live Preview</div>
          {!html ? <div className="g-muted">Click Preview to render…</div> : <iframe title="report-preview" className="w-full h-[420px]" srcDoc={html} />}
        </Card>
      </div>
    </div>
  );
}
