import { lazy, Suspense, type ComponentType } from 'react';
import type { AppId } from '@/types';
import { AppSkeleton } from '@/components/ui/AppSkeleton';

interface Props {
  appId: AppId;
  windowId: string;
}

// Lazy-load each app so the initial desktop bundle stays lean and each window
// gets its own code-split chunk.
const ProjectsApp = lazy(() => import('@/features/projects/ProjectsApp'));
const NotesApp = lazy(() => import('@/features/notes/NotesApp'));
const TasksApp = lazy(() => import('@/features/tasks/TasksApp'));
const LinksApp = lazy(() => import('@/features/links/LinksApp'));
const TerminalApp = lazy(() => import('@/features/terminal/TerminalApp'));
const SettingsApp = lazy(() => import('@/features/settings/SettingsApp'));
const AdminApp = lazy(() => import('@/features/admin/AdminApp'));
const MonitorApp = lazy(() => import('@/features/monitor/MonitorApp'));

const REGISTRY: Record<AppId, ComponentType<{ windowId: string }>> = {
  projects: ProjectsApp,
  notes: NotesApp,
  tasks: TasksApp,
  links: LinksApp,
  terminal: TerminalApp,
  settings: SettingsApp,
  admin: AdminApp,
  monitor: MonitorApp,
};

export function AppRouter({ appId, windowId }: Props) {
  const App = REGISTRY[appId];
  return (
    <Suspense fallback={<AppSkeleton />}>
      <App windowId={windowId} />
    </Suspense>
  );
}
