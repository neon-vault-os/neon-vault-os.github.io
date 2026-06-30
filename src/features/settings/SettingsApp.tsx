import { useState } from 'react';
import { useSettingsStore, THEME_HUES } from '@/store/settingsStore';
import { useProjectsStore } from '@/store/projectsStore';
import { useNotesStore } from '@/store/notesStore';
import { useTasksStore } from '@/store/tasksStore';
import { useLinksStore } from '@/store/linksStore';
import { useNotificationsStore } from '@/store/notificationsStore';
import { AppShell } from '@/components/ui/AppShell';
import { Field } from '@/components/ui/Field';
import { exportAll, importAll, resetAll, type ExportBundle } from '@/lib/storage';
import { cn } from '@/lib/utils';
import type { ThemeName } from '@/types';

export default function SettingsApp({ windowId }: { windowId: string }) {
  const settings = useSettingsStore();
  const notify = useNotificationsStore((s) => s.push);
  const [importError, setImportError] = useState('');

  const handleExport = () => {
    const bundle = exportAll();
    const json = JSON.stringify(bundle, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neon-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify({ title: 'Settings', message: 'Data exported successfully', level: 'success' });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const bundle = JSON.parse(reader.result as string) as ExportBundle;
        importAll(bundle);
        setImportError('');
        notify({ title: 'Settings', message: 'Data imported — refresh to apply', level: 'success' });
        setTimeout(() => window.location.reload(), 1500);
      } catch (err) {
        setImportError(String(err));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (!confirm('Reset all data? This cannot be undone.')) return;
    resetAll();
    notify({ title: 'Settings', message: 'All data cleared — reloading…', level: 'warning' });
    setTimeout(() => window.location.reload(), 800);
  };

  const stats = {
    projects: useProjectsStore.getState().projects.length,
    notes: useNotesStore.getState().notes.length,
    tasks: useTasksStore.getState().tasks.length,
    links: useLinksStore.getState().links.length,
  };

  return (
    <AppShell title="Settings" subtitle="Theme, data, and preferences">
      <div className="space-y-6 p-4">
        {/* Theme */}
        <section className="space-y-3">
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-white">Theme</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(Object.keys(THEME_HUES) as ThemeName[]).map((t) => (
              <button
                key={t}
                onClick={() => settings.setTheme(t)}
                className={cn(
                  'rounded-lg border p-3 transition-all',
                  settings.theme === t
                    ? 'border-accent bg-accent/10 shadow-neon-sm'
                    : 'border-white/10 hover:border-accent/40'
                )}
              >
                <div
                  className="mb-2 h-8 rounded"
                  style={{ background: `hsl(${THEME_HUES[t]} 100% 60%)` }}
                />
                <p className="text-center text-xs font-semibold capitalize text-white/80">{t}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Accent hue */}
        <section className="space-y-3">
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-white">Accent Hue</h3>
          <Field>
            <input
              type="range"
              min="0"
              max="360"
              step="1"
              value={settings.accentHue}
              onChange={(e) => settings.setAccentHue(Number(e.target.value))}
              className="w-full"
              style={{
                accentColor: `hsl(${settings.accentHue} 100% 60%)`,
              }}
            />
            <div className="mt-2 flex items-center gap-3">
              <div
                className="h-10 w-10 rounded-lg border border-white/20"
                style={{ background: `hsl(${settings.accentHue} 100% 60%)` }}
              />
              <span className="font-mono text-sm text-white/80">{settings.accentHue}°</span>
            </div>
          </Field>
        </section>

        {/* Toggles */}
        <section className="space-y-3">
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-white">Visual</h3>
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] p-3">
            <span className="text-sm text-white/80">Animations</span>
            <input
              type="checkbox"
              checked={settings.animations}
              onChange={settings.toggleAnimations}
              className="h-5 w-5 accent-accent"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] p-3">
            <span className="text-sm text-white/80">Scanlines</span>
            <input
              type="checkbox"
              checked={settings.scanlines}
              onChange={settings.toggleScanlines}
              className="h-5 w-5 accent-accent"
            />
          </label>
        </section>

        {/* Data */}
        <section className="space-y-3">
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-white">Data</h3>
          <div className="grid grid-cols-2 gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-center text-xs sm:grid-cols-4">
            <div>
              <p className="font-mono text-2xl font-bold text-accent">{stats.projects}</p>
              <p className="text-white/50">Projects</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-accent">{stats.notes}</p>
              <p className="text-white/50">Notes</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-accent">{stats.tasks}</p>
              <p className="text-white/50">Tasks</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-accent">{stats.links}</p>
              <p className="text-white/50">Links</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={handleExport} className="btn-neon text-xs">Export JSON</button>
            <label className="btn-neon cursor-pointer text-xs">
              Import JSON
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
            <button onClick={handleReset} className="btn-ghost border border-red-400/40 text-xs text-red-300">
              Reset All
            </button>
          </div>
          {importError && <p className="text-xs text-red-400">{importError}</p>}
        </section>

        {/* Info */}
        <section className="space-y-2 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-xs text-white/50">
          <p>Neon Vault OS v1.0.0</p>
          <p>Built with React + TypeScript + Vite + Zustand</p>
          <p>All data stored locally in your browser.</p>
        </section>
      </div>
      <span className="hidden" data-window-id={windowId} />
    </AppShell>
  );
}
