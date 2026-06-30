import clsx, { type ClassValue } from 'clsx';

/** Tailwind-friendly classname joiner. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/** Stable-ish unique id (nanoid is used in stores, this is a fallback). */
export function uid(prefix = ''): string {
  return prefix + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function formatDate(ts: number | string | null): string {
  if (ts == null) return '—';
  const d = typeof ts === 'string' ? new Date(ts) : new Date(ts);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

export function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return 'just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  return `${day}d ago`;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Sleep helper for async loading states. */
export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/** HSL string from hue for accent CSS vars. */
export function hueToAccent(hue: number): { accent: string; glow: string; soft: string } {
  return {
    accent: `hsl(${hue} 100% 55%)`,
    glow: `hsla(${hue}, 100%, 60%, 0.55)`,
    soft: `hsla(${hue}, 100%, 60%, 0.12)`,
  };
}
