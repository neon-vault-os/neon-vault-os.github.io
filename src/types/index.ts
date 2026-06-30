// ============================================================================
// Neon Vault OS — Core domain types
// ============================================================================

export type AppId =
  | 'projects'
  | 'notes'
  | 'tasks'
  | 'links'
  | 'terminal'
  | 'settings'
  | 'admin'
  | 'monitor';

export type ProjectStatus = 'active' | 'paused' | 'completed' | 'archived';

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Note {
  id: string;
  title: string;
  body: string; // markdown
  projectId: string | null;
  createdAt: number;
  updatedAt: number;
}

export type TaskStatus = 'backlog' | 'in_progress' | 'testing' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string | null;
  deadline: string | null; // ISO date
  createdAt: number;
  updatedAt: number;
  order: number;
}

export type LinkKind = 'github' | 'drive' | 'docs' | 'website' | 'file' | 'other';

export interface FileLink {
  id: string;
  label: string;
  url: string;
  kind: LinkKind;
  projectId: string | null;
  createdAt: number;
}

// ---- Window system ----

export interface WindowState {
  id: string; // unique instance id
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  // last non-maximized geometry, so un-maximize restores it
  prev?: { x: number; y: number; width: number; height: number };
}

// ---- Auth ----

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  isDemo?: boolean;
}

// ---- Settings / theming ----

export type ThemeName = 'neon' | 'matrix' | 'synthwave' | 'ice';

export interface Settings {
  theme: ThemeName;
  accentHue: number; // 0-360
  animations: boolean;
  scanlines: boolean;
}

// ---- Notifications ----

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  level: 'info' | 'success' | 'warning' | 'error';
  ts: number;
  read: boolean;
}
