export type BlockType = 'header' | 'paragraph' | 'table' | 'spacer';

export type HeaderBlock = { kind: 'header'; text: string; level: 1 | 2 | 3 };
export type ParagraphBlock = { kind: 'paragraph'; text: string };
export type SpacerBlock = { kind: 'spacer'; height: number };
export type TableBlock = {
  kind: 'table';
  columns: string[];        // column headers
  sampleRows: string[][];  // preview rows only; real data will come from generator
};

export type Block = HeaderBlock | ParagraphBlock | SpacerBlock | TableBlock;

export type Layout = {
  templateId: string;
  name: string;
  blocks: Block[];
  updatedAt: string;
};

function key(id: string) { return `lims-report-layout:${id}`; }

export function defaultLayout(templateId: string, name: string): Layout {
  return {
    templateId,
    name,
    updatedAt: new Date().toISOString(),
    blocks: [
      { kind: 'header', text: name, level: 1 },
      { kind: 'paragraph', text: 'Generated with UBP LIMS — Report Designer.' },
      { kind: 'spacer', height: 12 },
      { kind: 'table', columns: ['Col A', 'Col B', 'Col C'], sampleRows: [['—', '—', '—'], ['—', '—', '—']] },
    ],
  };
}

export async function loadLayout(templateId: string, name: string): Promise<Layout> {
  await new Promise((r) => setTimeout(r, 20));
  const raw = localStorage.getItem(key(templateId));
  if (!raw) {
    const d = defaultLayout(templateId, name);
    localStorage.setItem(key(templateId), JSON.stringify(d));
    return d;
  }
  return JSON.parse(raw);
}

export async function saveLayout(layout: Layout): Promise<void> {
  const L = { ...layout, updatedAt: new Date().toISOString() };
  localStorage.setItem(key(layout.templateId), JSON.stringify(L));
}

export function materializeHTML(layout: Layout): string {
  const css = `
  body { font: 13px system-ui; margin: 16px; color: #111; }
  h1, h2, h3 { margin: 12px 0 6px; }
  p { margin: 8px 0; }
  table { border-collapse: collapse; margin: 10px 0; width: 100%; }
  th, td { border: 1px solid #ddd; padding: 6px 8px; text-align: left; }
  small { color: #666; }
  `;
  const body = layout.blocks.map((b) => {
    if (b.kind === 'header') {
      const tag = b.level === 1 ? 'h1' : b.level === 2 ? 'h2' : 'h3';
      return `<${tag}>${escapeHtml(b.text)}</${tag}>`;
    }
    if (b.kind === 'paragraph') {
      return `<p>${escapeHtml(b.text)}</p>`;
    }
    if (b.kind === 'spacer') {
      return `<div style="height:${b.height}px"></div>`;
    }
    // table
    const head = b.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('');
    const rows = (b.sampleRows ?? []).map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('');
    return `<table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
  }).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(layout.name)}</title><style>${css}</style></head><body>${body}<small>Updated: ${new Date(layout.updatedAt).toLocaleString()}</small></body></html>`;
}

function escapeHtml(s: string) {
  return String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch] as string));
}

