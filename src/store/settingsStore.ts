import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Settings, ThemeName } from '@/types';
import { hueToAccent } from '@/lib/utils';

// Theme presets expressed as accent hues.
export const THEME_HUES: Record<ThemeName, number> = {
  neon: 185, // cyan
  matrix: 130, // green
  synthwave: 320, // magenta/pink
  ice: 215, // blue
};

interface SettingsStore extends Settings {
  setTheme: (t: ThemeName) => void;
  setAccentHue: (h: number) => void;
  toggleAnimations: () => void;
  toggleScanlines: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      theme: 'neon',
      accentHue: THEME_HUES.neon,
      animations: true,
      scanlines: true,

      setTheme: (theme) => set({ theme, accentHue: THEME_HUES[theme] }),
      setAccentHue: (accentHue) => set({ accentHue: Math.round(accentHue) }),
      toggleAnimations: () => set((s) => ({ animations: !s.animations })),
      toggleScanlines: () => set((s) => ({ scanlines: !s.scanlines })),
    }),
    {
      name: 'neon-vault:settings',
      version: 1,
    }
  )
);

/** Apply theme variables + motion flags to <html> whenever settings change. */
export function applySettingsToDom(settings: Settings): void {
  const root = document.documentElement;
  const { accent, glow, soft } = hueToAccent(settings.accentHue);
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-glow', glow);
  root.style.setProperty('--accent-soft', soft);

  root.classList.toggle('reduce-motion', !settings.animations);
  document.body.classList.toggle('scanlines', settings.scanlines);
}
