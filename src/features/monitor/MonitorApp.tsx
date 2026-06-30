import { useMemo } from 'react';
import { useProjectsStore } from '@/store/projectsStore';
import { useNotesStore } from '@/store/notesStore';
import { useTasksStore } from '@/store/tasksStore';
import { useLinksStore } from '@/store/linksStore';
import { useWindowStore } from '@/store/windowStore';
import { AppShell } from '@/components/ui/AppShell';
import { cn } from '@/lib/utils';

export default function MonitorApp({ windowId }: { windowId: string }) {
  const projects = useProjectsStore((s) => s.projects);
  const notes = useNotesStore((s) => s.notes);
  const tasks = useTasksStore((s) => s.tasks);
  const links = useLinksStore((s) => s.links);
  const windows = useWindowStore((s) => s.windows);

  const stats = useMemo(() => {
    const doneTasks = tasks.filter((t) => t.status === 'done').length;
    const activeProjects = projects.filter((p) => p.status === 'active').length;
    const completionRate = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0;
    const avgNotesPerProject = projects.length
      ? (notes.filter((n) => n.projectId).length / projects.length).toFixed(1)
      : '0.0';
    return {
      projects: projects.length,
      activeProjects,
      notes: notes.length,
      tasks: tasks.length,
      doneTasks,
      completionRate,
      links: links.length,
      openWindows: windows.length,
      avgNotesPerProject,
    };
  }, [projects, notes, tasks, links, windows]);

  return (
    <AppShell title="System Monitor" subtitle="Real-time workspace metrics">
      <div className="space-y-4 p-4">
        {/* Overview */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard label="Projects" value={stats.projects} max={100} accent="#00f0ff" />
          <MetricCard label="Notes" value={stats.notes} max={200} accent="#3dff9e" />
          <MetricCard label="Tasks" value={stats.tasks} max={150} accent="#ffb000" />
          <MetricCard label="Links" value={stats.links} max={80} accent="#ff4d6d" />
        </section>

        {/* Task completion */}
        <section className="space-y-2">
          <h3 className="font-display text-xs font-bold uppercase tracking-widest text-white/60">
            Task Progress
          </h3>
          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-white/80">
                {stats.doneTasks} / {stats.tasks} completed
              </span>
              <span className="font-mono text-lg font-bold text-accent">{stats.completionRate}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
          </div>
        </section>

        {/* Project health */}
        <section className="space-y-2">
          <h3 className="font-display text-xs font-bold uppercase tracking-widest text-white/60">
            Project Health
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3 text-center">
              <p className="font-mono text-2xl font-bold text-accent">{stats.activeProjects}</p>
              <p className="text-xs text-white/50">Active</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3 text-center">
              <p className="font-mono text-2xl font-bold text-accent">{stats.avgNotesPerProject}</p>
              <p className="text-xs text-white/50">Notes/Project</p>
            </div>
          </div>
        </section>

        {/* System */}
        <section className="space-y-2">
          <h3 className="font-display text-xs font-bold uppercase tracking-widest text-white/60">
            System
          </h3>
          <div className="space-y-1.5">
            <SystemRow label="Open windows" value={stats.openWindows} />
            <SystemRow label="Local storage" value="Active" status="ok" />
            <SystemRow label="Sync status" value="Ready" status="ok" />
            <SystemRow label="Uptime" value={formatUptime()} />
          </div>
        </section>

        {/* Decorative chart placeholder */}
        <section className="space-y-2">
          <h3 className="font-display text-xs font-bold uppercase tracking-widest text-white/60">
            Activity Graph
          </h3>
          <div className="flex h-24 items-end justify-around gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-3">
            {Array.from({ length: 12 }, (_, i) => {
              const height = 20 + Math.random() * 60;
              return (
                <div
                  key={i}
                  className="w-full rounded-t bg-accent/60 transition-all hover:bg-accent"
                  style={{ height: `${height}%` }}
                />
              );
            })}
          </div>
          <p className="text-center text-xs text-white/30">Last 12 hours (simulated)</p>
        </section>
      </div>
      <span className="hidden" data-window-id={windowId} />
    </AppShell>
  );
}

function MetricCard({
  label,
  value,
  max,
  accent,
}: {
  label: string;
  value: number;
  max: number;
  accent: string;
}) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
      <p className="mb-1 text-xs text-white/50">{label}</p>
      <p className="font-mono text-2xl font-bold" style={{ color: accent }}>
        {value}
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: accent }} />
      </div>
    </div>
  );
}

function SystemRow({
  label,
  value,
  status,
}: {
  label: string;
  value: string | number;
  status?: 'ok' | 'warn';
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
      <span className="text-xs text-white/60">{label}</span>
      <span
        className={cn(
          'font-mono text-xs font-semibold',
          status === 'ok' ? 'text-emerald-300' : status === 'warn' ? 'text-amber-300' : 'text-white/80'
        )}
      >
        {value}
      </span>
    </div>
  );
}

function formatUptime(): string {
  // Decorative uptime; in a real app this would track session start time.
  const minutes = Math.floor(Math.random() * 120) + 5;
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}
