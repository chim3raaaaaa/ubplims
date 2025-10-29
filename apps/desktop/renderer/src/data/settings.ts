export type Theme = 'System' | 'Light' | 'Dark';
export type Density = 'Comfortable' | 'Compact';
export type DateFmt = 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'MM/DD/YYYY';
export type NumFmt = '1,234.56' | '1 234,56';

export type Thresholds = {
  block: {
    heightMinMM: number;
    heightMaxMM: number;
    weightMinKG: number;
    weightMaxKG: number;
  };
  cube: {
    lowBandMPa: number;    // warning if below
    targetMPa: number;     // nominal
    highBandMPa: number;   // flag outlier
  };
};

export type Settings = {
  general: {
    theme: Theme;
    density: Density;
    dateFmt: DateFmt;
    numFmt: NumFmt;
    timezone: string; // IANA
  };
  lab: {
    defaultSite: string;           // e.g., TRI
    units: {
      length: 'mm' | 'cm';
      mass: 'kg' | 'g';
      pressure: 'MPa' | 'kPa';
    };
    memoPrefix: string;            // e.g., MEMO-{YYYY}-{SEQ4}
    thresholds: Thresholds;
  };
  paths: {
    oneDriveRoot: string;          // e.g., C:\Users\...\OneDrive\UBP\LIMS
    exportFolder: string;          // e.g., C:\UBP\Exports
  };
  updatedAt: string;
  createdAt: string;
};

const KEY = 'lims-settings';

function now(){ return new Date().toISOString(); }

export function loadSettings(): Settings {
  const raw = localStorage.getItem(KEY);
  if (raw) return JSON.parse(raw);
  const seed: Settings = {
    general: { theme: 'System', density: 'Comfortable', dateFmt: 'YYYY-MM-DD', numFmt: '1,234.56', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Indian/Mauritius' },
    lab: {
      defaultSite: 'TRI',
      units: { length: 'mm', mass: 'kg', pressure: 'MPa' },
      memoPrefix: 'MEMO-{YYYY}-{SEQ4}',
      thresholds: {
        block: { heightMinMM: 195, heightMaxMM: 205, weightMinKG: 3.0, weightMaxKG: 4.8 },
        cube: { lowBandMPa: 20, targetMPa: 25, highBandMPa: 40 },
      }
    },
    paths: { oneDriveRoot: 'C:\\UBP\\OneDrive\\LIMS', exportFolder: 'C:\\UBP\\Exports' },
    createdAt: now(),
    updatedAt: now(),
  };
  localStorage.setItem(KEY, JSON.stringify(seed));
  return seed;
}

export function saveSettings(s: Settings){
  const next = { ...s, updatedAt: now() };
  localStorage.setItem(KEY, JSON.stringify(next));
}

export function fmtDate(d: string, fmt: DateFmt): string {
  if (!d) return '';
  const [Y,M,D] = d.split('-');
  if (fmt === 'YYYY-MM-DD') return `${Y}-${M}-${D}`;
  if (fmt === 'DD/MM/YYYY') return `${D}/${M}/${Y}`;
  return `${M}/${D}/${Y}`; // MM/DD/YYYY
}

export function fmtNum(n: number, fmt: NumFmt): string {
  if (fmt === '1,234.56') return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  // Use fr-FR-style space and comma
  return n.toLocaleString('fr-FR', { maximumFractionDigits: 2 }).replace('\u202f',' ');
}

