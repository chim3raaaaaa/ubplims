import { useEffect, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Toolbar from '@/components/genesis/Toolbar';
import { SysInfoCard, HealthCard, LogViewer } from '@/components/diagnostics/DiagCard';
import { getSystemInfo, runHealthChecks, getLogs, exportDiagnostics } from '@/data/diagnostics';
import { useToast } from '@/components/genesis/Toast';

export default function DiagnosticsPage(){
  const { addToast } = useToast();
  const [info, setInfo] = useState<any>(null);
  const [checks, setChecks] = useState<any[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function refresh(){
    setLoading(true);
    const [i,c,l] = await Promise.all([getSystemInfo(), runHealthChecks(), getLogs()]);
    setInfo(i); setChecks(c); setLogs(l);
    setLoading(false);
  }

  useEffect(() => { refresh(); }, []);

  return (
    <div className="space-y-5">
      <SectionHeader title="Diagnostics" sub="System info, health checks and logs" />
      <Toolbar right={<div className="flex gap-2 items-center">
        <button className="g-btn-ghost" onClick={refresh}>Refresh</button>
        <button className="g-btn-primary" onClick={async ()=>{ await exportDiagnostics(); addToast({ title: 'Exported', message: 'Diagnostics JSON downloaded' }); }}>Export</button>
      </div>} />

      {loading && <div className="text-sm g-muted">Running checks…</div>}
      {info && <SysInfoCard info={info} />}
      {checks.length > 0 && <HealthCard checks={checks} />}
      {logs.length > 0 && <LogViewer logs={logs} />}
    </div>
  );
}
