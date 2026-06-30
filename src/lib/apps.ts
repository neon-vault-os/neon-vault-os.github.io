import type { AppId } from '@/types';

export interface AppMeta {
  id: AppId;
  name: string;
  short: string;
  icon: string; // single glyph / emoji used in icons
  description: string;
  defaultSize: { width: number; height: number };
  /** Apps that should only be reachable for admins. */
  adminOnly?: boolean;
}

export const APPS: Record<AppId, AppMeta> = {
  projects: {
    id: 'projects',
    name: 'Vault Projects',
    short: 'Projects',
    icon: '▦',
    description: 'Manage your projects, statuses and tags.',
    defaultSize: { width: 820, height: 560 },
  },
  notes: {
    id: 'notes',
    name: 'Notes',
    short: 'Notes',
    icon: '✎',
    description: 'Markdown notes linked to projects.',
    defaultSize: { width: 720, height: 540 },
  },
  tasks: {
    id: 'tasks',
    name: 'Tasks',
    short: 'Tasks',
    icon: '✓',
    description: 'Kanban board with drag & drop.',
    defaultSize: { width: 920, height: 600 },
  },
  links: {
    id: 'links',
    name: 'File Links',
    short: 'Links',
    icon: '🔗',
    description: 'External links grouped by project.',
    defaultSize: { width: 760, height: 540 },
  },
  terminal: {
    id: 'terminal',
    name: 'Terminal',
    short: 'Term',
    icon: '▸_',
    description: 'Control the OS with text commands.',
    defaultSize: { width: 680, height: 440 },
  },
  settings: {
    id: 'settings',
    name: 'Settings',
    short: 'Config',
    icon: '⚙',
    description: 'Theme, accent, data import/export.',
    defaultSize: { width: 720, height: 560 },
  },
  admin: {
    id: 'admin',
    name: 'Admin Panel',
    short: 'Admin',
    icon: '🛡',
    description: 'User & project administration.',
    defaultSize: { width: 820, height: 560 },
    adminOnly: true,
  },
  monitor: {
    id: 'monitor',
    name: 'System Monitor',
    short: 'Monitor',
    icon: '∬',
    description: 'Decorative system statistics.',
    defaultSize: { width: 720, height: 520 },
  },
};

export const APP_ORDER: AppId[] = [
  'projects',
  'notes',
  'tasks',
  'links',
  'terminal',
  'monitor',
  'settings',
  'admin',
];
