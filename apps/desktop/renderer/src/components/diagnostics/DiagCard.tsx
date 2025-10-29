import React from 'react';
import type { HealthCheck, SysInfo } from '@/data/diagnostics';

export function SysInfoCard({ info }: { info: SysInfo }) {
  const items = [
    ['App Version', info.appVersion],
    ['Electron', info.electron],
    ['Node', info.node],
    ['Chrome', info.chrome],
    ['Platform', info.platform],
    ['Locale', info.locale],
    ['DB Tables', String(info.dbTables)],
    ['LocalStorage (KB)', String(info.localStorageSizeKB)],
    ['Last Sync', info.lastSync ?? '—'],
  ];
  return (
    <div className="g-card">
      <div className="g-card-pad space-y-2">
        <div className="text-sm font-semibold mb-1">System Info</div>
        <table className="w-full text-[13px]">
          <tbody>
            {items.map(([k,v]) => (
              <tr key={k}>
                <td className="pr-2 py-0.5 text-[12px] g-muted w-36">{k}</td>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function HealthCard({ checks }: { checks: HealthCheck[] }) {
  return (
    <div className="g-card">
      <div className="g-card-pad space-y-2">
        <div className="text-sm font-semibold mb-1">Health Checks</div>
        {checks.map(c => (
          <div key={c.id} className="flex items-center justify-between text-[13px] border-b border-dashed py-0.5" style={{ borderColor: 'var(--g-border)' }}>
            <span>{c.name}</span>
            <span className={c.status === 'OK' ? 'text-green-600 dark:text-green-400' : c.status === 'WARN' ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}>{c.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LogViewer({ logs }: { logs: string[] }) {
  return (
    <div className="g-card">
      <div className="g-card-pad">
        <div className="text-sm font-semibold mb-2">Recent Logs</div>
        <div className="bg-black text-green-400 font-mono text-[11px] p-2 rounded-md h-64 overflow-y-auto">
          {logs.map((l,i) => <div key={i}>{l}</div>)}
        </div>
      </div>
    </div>
  );
}

