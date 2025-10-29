import React from "react";

type Col<T> = { key: keyof T & string; label: string; width?: string; render?: (row: T) => React.ReactNode; };
export default function TableLite<T extends Record<string, any>>({ columns, rows }: { columns: Col<T>[]; rows: T[]; }) {
  return (
    <div className="overflow-x-auto">
      <table className="g-table">
        <thead>
          <tr>
            {columns.map(c => (
              <th key={c.key} className="g-th" style={{width: c.width}}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-900/40">
              {columns.map(c => (
                <td key={c.key} className="g-td">
                  {c.render ? c.render(r) : (r[c.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
