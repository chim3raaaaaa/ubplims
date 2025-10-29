export type DashboardStats = {
  totalSamples: number;
  pendingResults: number;
  approvalsWaiting: number;
  oosFlags: number;
  recent: { id: string; text: string; ts: string }[];
};

const seed: DashboardStats = {
  totalSamples: 1284,
  pendingResults: 42,
  approvalsWaiting: 17,
  oosFlags: 3,
  recent: [
    { id: "1", text: "Result approved for Sample S-1045", ts: "2025-10-28 15:35" },
    { id: "2", text: "New sample S-1099 created", ts: "2025-10-28 14:02" },
    { id: "3", text: "Workflow 'Stability 30D' updated", ts: "2025-10-27 09:41" },
  ],
};

export async function getDashboardStats(): Promise<DashboardStats> {
  // Placeholder: replace with IPC call later
  await new Promise((r) => setTimeout(r, 60));
  const raw = localStorage.getItem("lims-dashboard-seed");
  if (raw) return JSON.parse(raw);
  localStorage.setItem("lims-dashboard-seed", JSON.stringify(seed));
  return seed;
}

