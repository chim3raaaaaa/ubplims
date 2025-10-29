import { useEffect, useMemo, useState } from 'react';
import SectionHeader from '@/components/genesis/SectionHeader';
import Card from '@/components/genesis/Card';
import Toolbar from '@/components/genesis/Toolbar';
import { loadSettings, saveSettings, type Settings } from '@/data/settings';
import SettingRow from '@/components/settings/SettingRow';
import { useToast } from '@/components/genesis/Toast';

export default function SettingsPage(){
  const { addToast } = useToast();
  const [s, setS] = useState<Settings | null>(null);

  useEffect(() => { setS(loadSettings()); }, []);

  function set<K extends keyof Settings>(k: K, v: Settings[K]) { setS(cur => cur ? ({ ...cur, [k]: v }) : cur); }
  function setGen<K extends keyof Settings['general']>(k: K, v: Settings['general'][K]) { setS(cur => cur ? ({ ...cur, general: { ...cur.general, [k]: v } }) : cur); }
  function setLab<K extends keyof Settings['lab']>(k: K, v: Settings['lab'][K]) { setS(cur => cur ? ({ ...cur, lab: { ...cur.lab, [k]: v } }) : cur); }
  function setLabUnit<K extends keyof Settings['lab']['units']>(k: K, v: Settings['lab']['units'][K]) { setS(cur => cur ? ({ ...cur, lab: { ...cur.lab, units: { ...cur.lab.units, [k]: v } } }) : cur); }
  function setThr<T extends keyof Settings['lab']['thresholds']>(t: T, k: keyof Settings['lab']['thresholds'][T], v: number) {
    setS(cur => cur ? ({ ...cur, lab: { ...cur.lab, thresholds: { ...cur.lab.thresholds, [t]: { ...cur.lab.thresholds[t], [k]: v } } } }) : cur);
  }
  function setPath<K extends keyof Settings['paths']>(k: K, v: Settings['paths'][K]) { setS(cur => cur ? ({ ...cur, paths: { ...cur.paths, [k]: v } }) : cur); }

  function persist(){
    if (!s) return;
    saveSettings(s);
    addToast({ title: 'Settings saved' });
    // Apply theme immediately for Genesis
    const root = document.documentElement;
    root.classList.toggle('dark', s.general.theme === 'Dark' || (s.general.theme === 'System' && window.matchMedia?.('(prefers-color-scheme: dark)').matches));
  }

  if (!s) return <div className="g-muted">Loading…</div>;

  return (
    <div className="space-y-5">
      <SectionHeader title="Settings" sub="Application preferences and laboratory defaults" />
      <Toolbar right={<div className="flex items-center gap-2">
        <button className="g-btn-ghost" onClick={()=>setS(loadSettings())}>Reset to Seed</button>
        <button className="g-btn-primary" onClick={persist}>Save Changes</button>
      </div>} />

      {/* General */}
      <Card>
        <div className="g-card-pad space-y-4">
          <div className="text-sm font-semibold">General</div>
          <SettingRow label="Theme" hint="Light/Dark or follow the system">
            <select className="g-input w-full" value={s.general.theme} onChange={(e)=>setGen('theme', e.target.value as any)}>
              {['System','Light','Dark'].map(x => <option key={x}>{x}</option>)}
            </select>
          </SettingRow>
          <SettingRow label="Density" hint="Compact reduces paddings for data‑heavy tables">
            <select className="g-input w-full" value={s.general.density} onChange={(e)=>setGen('density', e.target.value as any)}>
              {['Comfortable','Compact'].map(x => <option key={x}>{x}</option>)}
            </select>
          </SettingRow>
          <SettingRow label="Date Format">
            <select className="g-input w-full" value={s.general.dateFmt} onChange={(e)=>setGen('dateFmt', e.target.value as any)}>
              {['YYYY-MM-DD','DD/MM/YYYY','MM/DD/YYYY'].map(x => <option key={x}>{x}</option>)}
            </select>
          </SettingRow>
          <SettingRow label="Number Format">
            <select className="g-input w-full" value={s.general.numFmt} onChange={(e)=>setGen('numFmt', e.target.value as any)}>
              {['1,234.56','1 234,56'].map(x => <option key={x}>{x}</option>)}
            </select>
          </SettingRow>
          <SettingRow label="Timezone">
            <input className="g-input w-full" value={s.general.timezone} onChange={(e)=>setGen('timezone', e.target.value)} placeholder="e.g., Indian/Mauritius" />
          </SettingRow>
        </div>
      </Card>

      {/* Lab Defaults */}
      <Card>
        <div className="g-card-pad space-y-4">
          <div className="text-sm font-semibold">Lab Defaults</div>
          <SettingRow label="Default Site">
            <input className="g-input w-full" value={s.lab.defaultSite} onChange={(e)=>setLab('defaultSite', e.target.value)} placeholder="TRI" />
          </SettingRow>
          <SettingRow label="Units">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <select className="g-input w-full" value={s.lab.units.length} onChange={(e)=>setLabUnit('length', e.target.value as any)}>
                {['mm','cm'].map(x => <option key={x}>{x}</option>)}
              </select>
              <select className="g-input w-full" value={s.lab.units.mass} onChange={(e)=>setLabUnit('mass', e.target.value as any)}>
                {['kg','g'].map(x => <option key={x}>{x}</option>)}
              </select>
              <select className="g-input w-full" value={s.lab.units.pressure} onChange={(e)=>setLabUnit('pressure', e.target.value as any)}>
                {['MPa','kPa'].map(x => <option key={x}>{x}</option>)}
              </select>
            </div>
          </SettingRow>
          <SettingRow label="Memo Prefix Pattern" hint="Tokens: {YYYY}, {YY}, {MM}, {SEQ4}">
            <input className="g-input w-full" value={s.lab.memoPrefix} onChange={(e)=>setLab('memoPrefix', e.target.value)} />
          </SettingRow>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="g-card">
              <div className="g-card-pad space-y-3">
                <div className="text-sm font-semibold">Block Thresholds</div>
                <SettingRow label="Height Min (mm)"><input type="number" className="g-input w-full" value={s.lab.thresholds.block.heightMinMM} onChange={(e)=>setThr('block','heightMinMM', Number(e.target.value))} /></SettingRow>
                <SettingRow label="Height Max (mm)"><input type="number" className="g-input w-full" value={s.lab.thresholds.block.heightMaxMM} onChange={(e)=>setThr('block','heightMaxMM', Number(e.target.value))} /></SettingRow>
                <SettingRow label="Weight Min (kg)"><input type="number" className="g-input w-full" value={s.lab.thresholds.block.weightMinKG} onChange={(e)=>setThr('block','weightMinKG', Number(e.target.value))} /></SettingRow>
                <SettingRow label="Weight Max (kg)"><input type="number" className="g-input w-full" value={s.lab.thresholds.block.weightMaxKG} onChange={(e)=>setThr('block','weightMaxKG', Number(e.target.value))} /></SettingRow>
              </div>
            </div>
            <div className="g-card">
              <div className="g-card-pad space-y-3">
                <div className="text-sm font-semibold">Cube Strength Bands</div>
                <SettingRow label="Low Band (MPa)"><input type="number" className="g-input w-full" value={s.lab.thresholds.cube.lowBandMPa} onChange={(e)=>setThr('cube','lowBandMPa', Number(e.target.value))} /></SettingRow>
                <SettingRow label="Target (MPa)"><input type="number" className="g-input w-full" value={s.lab.thresholds.cube.targetMPa} onChange={(e)=>setThr('cube','targetMPa', Number(e.target.value))} /></SettingRow>
                <SettingRow label="High Band (MPa)"><input type="number" className="g-input w-full" value={s.lab.thresholds.cube.highBandMPa} onChange={(e)=>setThr('cube','highBandMPa', Number(e.target.value))} /></SettingRow>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Paths */}
      <Card>
        <div className="g-card-pad space-y-4">
          <div className="text-sm font-semibold">Paths</div>
          <SettingRow label="OneDrive Root" hint="Used by Data Hub & Exports">
            <input className="g-input w-full" value={s.paths.oneDriveRoot} onChange={(e)=>setPath('oneDriveRoot', e.target.value)} placeholder="C:\\Users\\...\\OneDrive\\UBP\\LIMS" />
          </SettingRow>
          <SettingRow label="Export Folder" hint="Default folder for HTML/PDF/CSV exports">
            <input className="g-input w-full" value={s.paths.exportFolder} onChange={(e)=>setPath('exportFolder', e.target.value)} placeholder="C:\\UBP\\Exports" />
          </SettingRow>
          <div className="text-[12px] g-muted">Created {new Date(s.createdAt).toLocaleString()} • Updated {new Date(s.updatedAt).toLocaleString()}</div>
        </div>
      </Card>
    </div>
  );
}
