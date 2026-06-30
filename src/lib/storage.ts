// ============================================================================
// Tiny typed localStorage wrapper with namespacing + JSON (de)serialization.
// Used for offline-first persistence across all stores.
// ============================================================================

const PREFIX = 'neon-vault:';

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* quota / disabled storage — ignore, app still works in-memory */
  }
}

export function removeKey(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

export function listKeys(): string[] {
  const out: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) out.push(k.slice(PREFIX.length));
    }
  } catch {
    /* ignore */
  }
  return out;
}

/** Dump the entire user dataset for export. */
export interface ExportBundle {
  app: 'neon-vault-os';
  version: 1;
  exportedAt: number;
  data: Record<string, unknown>;
}

export function exportAll(): ExportBundle {
  const data: Record<string, unknown> = {};
  for (const key of listKeys()) {
    data[key] = loadJSON(key, null);
  }
  return { app: 'neon-vault-os', version: 1, exportedAt: Date.now(), data };
}

export function importAll(bundle: ExportBundle): void {
  if (bundle.app !== 'neon-vault-os') throw new Error('Invalid bundle: wrong app marker');
  for (const [key, value] of Object.entries(bundle.data ?? {})) {
    if (value != null) saveJSON(key, value);
  }
}

export function resetAll(): void {
  for (const key of listKeys()) removeKey(key);
}
