export type NoticeLevel = 'info' | 'warning' | 'error' | 'success';
export type Notice = {
  id: string;
  title: string;
  message: string;
  level: NoticeLevel;
  ts: string;     // ISO datetime
  read: boolean;
};

const seed: Notice[] = [
  { id: 'n1', title: 'Memo submitted', message: 'MEMO-2025-0104 was submitted for approval.', level: 'info', ts: isoMinutesAgo(30), read: false },
  { id: 'n2', title: 'Test scheduled', message: 'Compression test added for S-1045-1 (10:00).', level: 'success', ts: isoMinutesAgo(90), read: false },
  { id: 'n3', title: 'OOS alert', message: 'Density exceeded tolerance for sample S-997.', level: 'warning', ts: isoMinutesAgo(150), read: true },
  { id: 'n4', title: 'System notice', message: 'Daily backup completed.', level: 'info', ts: isoMinutesAgo(240), read: true },
];

function isoMinutesAgo(mins: number) {
  const d = new Date(Date.now() - mins * 60000);
  return d.toISOString();
}

function load(): Notice[] {
  const raw = localStorage.getItem('lims-notices');
  if (raw) return JSON.parse(raw);
  localStorage.setItem('lims-notices', JSON.stringify(seed));
  return seed;
}
function save(list: Notice[]) {
  localStorage.setItem('lims-notices', JSON.stringify(list));
}

export async function listNotices(): Promise<Notice[]> {
  await new Promise((r) => setTimeout(r, 40));
  return load();
}
export async function addNotice(n: Notice) {
  const list = load();
  list.unshift(n);
  save(list);
}
export async function markRead(id: string) {
  const list = load().map((n) => (n.id === id ? { ...n, read: true } : n));
  save(list);
}
export async function markAllRead() {
  const list = load().map((n) => ({ ...n, read: true }));
  save(list);
}
export async function removeNotice(id: string) {
  const list = load().filter((n) => n.id !== id);
  save(list);
}

