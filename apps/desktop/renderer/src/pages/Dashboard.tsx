import { useEffect, useState } from "react";
import SectionHeader from "@/components/genesis/SectionHeader";
import Card from "@/components/genesis/Card";
import Toolbar from "@/components/genesis/Toolbar";
import KPIStat from "@/components/genesis/KPIStat";
import { getDashboardStats, DashboardStats } from "@/data/stats";
import TableLite from "@/components/genesis/TableLite";
import { useToast } from "@/components/genesis/Toast";

export default function Dashboard(){
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const { addToast } = useToast();

  useEffect(() => { (async () => setStats(await getDashboardStats()))(); }, []);

  return (
    <div className="space-y-5">
      <SectionHeader title="Dashboard" sub="Overview of key LIMS metrics" right={
        <Toolbar right={<>
          <button className="g-btn-ghost" onClick={()=>addToast({ variant:"info", title:"Refresh", message:"Data refreshed" })}>Refresh</button>
          <button className="g-btn-ghost" onClick={()=>addToast({ variant:"info", title:"Export", message:"Coming soon" })}>Export</button>
        </>} />
      } />

      {/* KPI grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPIStat label="Total Samples" value={stats?.totalSamples ?? "—"} delta="+3.2% WoW" />
        <KPIStat label="Pending Results" value={stats?.pendingResults ?? "—"} hint="-5 since yesterday" />
        <KPIStat label="Approvals Waiting" value={stats?.approvalsWaiting ?? "—"} delta="+2 today" />
        <KPIStat label="OOS Flags" value={stats?.oosFlags ?? "—"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Activity */}
        <Card title="Recent Activity">
          <ul className="space-y-2 text-sm">
            {(stats?.recent ?? []).map((r) => (
              <li key={r.id} className="flex items-center justify-between">
                <span>{r.text}</span>
                <span className="text-[11px] g-muted">{r.ts}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Workload Overview (placeholder table) */}
        <Card title="Workload Overview" subtitle="By module (today)">
          <TableLite columns={[
            { key: "module", label: "Module" },
            { key: "open", label: "Open" },
            { key: "due", label: "Due Today" },
          ] as any} rows={[
            { module: "Memos", open: 5, due: 2 },
            { module: "Results", open: 12, due: 3 },
            { module: "Approvals", open: 4, due: 1 },
          ] as any} />
        </Card>
      </div>

      {/* Quick actions */}
      <Card title="Quick Actions">
        <div className="flex flex-wrap gap-2">
          <a href="/memos" className="g-btn-primary">Open Memo Management</a>
          <a href="/results" className="g-btn-ghost">Open Result Manager</a>
          <a href="/reports" className="g-btn-ghost">Generate Reports</a>
        </div>
      </Card>
    </div>
  );
}
