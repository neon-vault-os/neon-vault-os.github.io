import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppId, WindowState } from '@/types';
import { APPS } from '@/lib/apps';
import { uid, clamp } from '@/lib/utils';

interface OpenOptions {
  title?: string;
  /** Override default geometry. */
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  /** Focus existing instance of same app instead of opening a duplicate. */
  singleton?: boolean;
}

interface WindowStore {
  windows: WindowState[];
  topZ: number;
  /** Instance currently being dragged — informational, used for cursor. */
  draggingId: string | null;

  open: (appId: AppId, opts?: OpenOptions) => string;
  close: (id: string) => void;
  focus: (id: string) => void;
  minimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  restore: (id: string) => void;
  move: (id: string, x: number, y: number) => void;
  resize: (id: string, width: number, height: number, x?: number, y?: number) => void;
  setDragging: (id: string | null) => void;
  closeAll: () => void;
}

const BASE_Z = 10;

/** Cascade offset so consecutive windows don't stack perfectly. */
function cascadedPosition(existing: number) {
  const offset = (existing % 6) * 28;
  const baseX = 80 + offset;
  const baseY = 70 + offset;
  return { x: baseX, y: baseY };
}

function clampToViewport(w: WindowState): WindowState {
  if (typeof window === 'undefined') return w;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  // Keep at least part of the window on screen on desktop.
  const isMobile = vw < 768;
  if (isMobile) return w; // mobile uses fullscreen layout
  const width = clamp(w.width, 280, vw - 20);
  const height = clamp(w.height, 220, vh - 80);
  const x = clamp(w.x, -width + 120, vw - 120);
  const y = clamp(w.y, 36, vh - 90);
  return { ...w, x, y, width, height };
}

export const useWindowStore = create<WindowStore>()(
  persist(
    (set, get) => ({
      windows: [],
      topZ: BASE_Z,
      draggingId: null,

      open: (appId, opts = {}) => {
        const meta = APPS[appId];
        const state = get();

        // Singleton apps: focus existing instead of duplicate.
        if (opts.singleton !== false) {
          const existing = state.windows.find((w) => w.appId === appId);
          if (existing) {
            get().focus(existing.id);
            if (existing.minimized) get().restore(existing.id);
            return existing.id;
          }
        }

        const id = uid('win_');
        const pos = cascadedPosition(state.windows.length);
        const nextZ = state.topZ + 1;
        const win: WindowState = clampToViewport({
          id,
          appId,
          title: opts.title ?? meta.name,
          x: opts.x ?? pos.x,
          y: opts.y ?? pos.y,
          width: opts.width ?? meta.defaultSize.width,
          height: opts.height ?? meta.defaultSize.height,
          z: nextZ,
          minimized: false,
          maximized: false,
        });

        set((s) => ({ windows: [...s.windows, win], topZ: nextZ, draggingId: null }));
        return id;
      },

      close: (id) =>
        set((s) => ({ windows: s.windows.filter((w) => w.id !== id) })),

      focus: (id) =>
        set((s) => {
          const top = s.topZ + 1;
          return {
            topZ: top,
            windows: s.windows.map((w) => (w.id === id ? { ...w, z: top, minimized: false } : w)),
          };
        }),

      minimize: (id) =>
        set((s) => ({
          windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: true } : w)),
        })),

      toggleMaximize: (id) =>
        set((s) => ({
          windows: s.windows.map((w) => {
            if (w.id !== id) return w;
            if (w.maximized) {
              const prev = w.prev ?? { x: w.x, y: w.y, width: w.width, height: w.height };
              return { ...w, ...prev, maximized: false, prev: undefined };
            }
            return {
              ...w,
              maximized: true,
              prev: { x: w.x, y: w.y, width: w.width, height: w.height },
            };
          }),
        })),

      restore: (id) =>
        set((s) => ({
          windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: false } : w)),
        })),

      move: (id, x, y) =>
        set((s) => ({
          windows: s.windows.map((w) => {
            if (w.id !== id) return w;
            if (w.maximized) return w; // don't move maximized windows
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            return {
              ...w,
              x: clamp(x, -w.width + 120, Math.max(0, vw - 120)),
              y: clamp(y, 36, Math.max(36, vh - 90)),
            };
          }),
        })),

      resize: (id, width, height, x, y) =>
        set((s) => ({
          windows: s.windows.map((w) => {
            if (w.id !== id) return w;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            return {
              ...w,
              width: clamp(width, 320, vw),
              height: clamp(height, 200, vh),
              x: x ?? w.x,
              y: y ?? w.y,
            };
          }),
        })),

      setDragging: (id) => set({ draggingId: id }),

      closeAll: () => set({ windows: [], topZ: BASE_Z }),
    }),
    {
      name: 'neon-vault:windows',
      // Persist geometry + open apps, but always start un-minimized & visible.
      partialize: (s) => ({
        windows: s.windows.map((w) => ({ ...w, minimized: false })),
        topZ: s.topZ,
      }),
      version: 1,
    }
  )
);

// ---- Selectors / helpers -------------------------------------------------

export function selectTopmostId(windows: WindowState[]): string | null {
  return windows.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0]?.id ?? null;
}
