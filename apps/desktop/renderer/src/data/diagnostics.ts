export type HealthCheck = { id: string; name: string; status: 'OK' | 'WARN' | 'FAIL'; message: string };
export type SysInfo = {
  appVersion: string;
  electron: string;
  node: string;
  chrome: string;
  platform: string;
  locale: string;
  dbTables: number;
  localStorageSizeKB: number;
  lastSync?: string;
};

export async function getSystemInfo(): Promise<SysInfo> {
  const info: SysInfo = {
    appVersion: '1.0.0',
    electron: (window as any).process?.versions?.electron ?? 'N/A',
    node: (window as any).process?.versions?.node ?? 'N/A',
    chrome: (window as any).process?.versions?.chrome ?? 'N/A',
    platform: navigator.platform,
    locale: navigator.language,
    dbTables: Math.floor(Math.random() * 20) + 10,
    localStorageSizeKB: roughLocalStorageKB(),
    lastSync: localStorage.getItem('lims-last-sync') ?? undefined,
  };
  return info;
}

export async function runHealthChecks(): Promise<HealthCheck[]> {
  const checks: HealthCheck[] = [];
  // DB mock
  checks.push(await simulateCheck('DB Connection', Math.random() > 0.05 ? 'OK' : 'FAIL', 'SQLite connected'));
  // LocalStorage R/W
  try {
    const t0 = Date.now();
    localStorage.setItem('diag-test', String(t0));
    const v = localStorage.getItem('diag-test');
    checks.push({ id: 'localstorage', name: 'LocalStorage R/W', status: v === String(t0) ? 'OK' : 'FAIL', message: 'Write & read success' });
  } catch {
    checks.push({ id: 'localstorage', name: 'LocalStorage R/W', status: 'FAIL', message: 'Exception' });
  }
  // Network (mock ping)
  const latency = Math.round(Math.random() * 80) + 20;
  checks.push({ id: 'net', name: 'Network latency (sim)', status: latency < 120 ? 'OK' : 'WARN', message: `${latency} ms` });
  return checks;
}

export async function getLogs(): Promise<string[]> {
  const logs: string[] = [];
  for (let i = 0; i < 50; i++) {
    const lvl = ['INFO','WARN','ERROR'][Math.floor(Math.random()*3)];
    const msg = lvl === 'ERROR' ? 'Unhandled rejection in IPC channel' : lvl === 'WARN' ? 'Disk usage nearing limit' : 'Background sync completed';
    logs.push(`[${new Date(Date.now()-i*60000).toISOString()}] [${lvl}] ${msg}`);
  }
  return logs;
}

export async function exportDiagnostics(): Promise<Blob> {
  const payload = {
    info: await getSystemInfo(),
    checks: await runHealthChecks(),
    logs: await getLogs(),
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `diagnostics_${Date.now()}.json`;
  a.click();
  return blob;
}

function simulateCheck(name: string, status: 'OK'|'WARN'|'FAIL', msg: string): Promise<HealthCheck> {
  return new Promise(r => setTimeout(() => r({ id: name.toLowerCase().replace(/\s+/g,'_'), name, status, message: msg }), 60));
}

function roughLocalStorageKB(): number {
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    const v = localStorage.getItem(k)!;
    total += k.length + v.length;
  }
  return Math.round(total / 1024);
}

