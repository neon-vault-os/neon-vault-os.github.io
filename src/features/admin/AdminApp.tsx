import { useAuthStore } from '@/store/authStore';
import { useProjectsStore } from '@/store/projectsStore';
import { useNotesStore } from '@/store/notesStore';
import { useTasksStore } from '@/store/tasksStore';
import { AppShell } from '@/components/ui/AppShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn, timeAgo } from '@/lib/utils';

export default function AdminApp({ windowId }: { windowId: string }) {
  const user = useAuthStore((s) => s.user);
  const projects = useProjectsStore((s) => s.projects);
  const notes = useNotesStore((s) => s.notes);
  const tasks = useTasksStore((s) => s.tasks);

  if (user?.role !== 'admin') {
    return (
      <AppShell title="Admin Panel">
        <EmptyState
          icon="🛡"
          title="Access Denied"
          hint="This panel is only available to administrators."
        />
      </AppShell>
    );
  }

  const demoActive = user?.isDemo ?? false;

  return (
    <AppShell title="Admin Panel" subtitle="System overview & statistics">
      <div className="space-y-4 p-4">
        {/* Stats grid */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <StatCard label="Projects" value={projects.length} accent="#00f0ff" />
          <StatCard label="Notes" value={notes.length} accent="#3dff9e" />
          <StatCard label="Tasks" value={tasks.length} accent="#ff4d6d" />
        </section>

        {/* Demo mode warning */}
        {demoActive && (
          <div className="rounded-lg border border-amber-400/40 bg-amber-400/5 p-3">
            <p className="text-sm font-semibold text-amber-300">⚠ Demo Mode Active</p>
            <p className="mt-1 text-xs text-amber-200/70">
              You're logged in as a demo user. Data is stored locally and won't persist across devices.
            </p>
          </div>
        )}

        {/* Recent projects */}
        <section className="space-y-2">
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-white">Recent Projects</h3>
          {projects.length === 0 ? (
            <p className="rounded-lg border border-white/10 bg-white/[0.03] p-4 text-center text-xs text-white/40">
              No projects
            </p>
          ) : (
            <div className="space-y-1">
              {projects.slice(0, 5).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] p-2.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-white/90">{p.title}</p>
                    <p className="text-xs text-white/40">{p.status} · {timeAgo(p.updatedAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      <span className="hidden" data-window-id={windowId} />
    </AppShell>
  );
}

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div
      className="rounded-lg border p-3 text-center"
      style={{ borderColor: accent + '40', background: accent + '08' }}
    >
      <p className="font-mono text-2xl font-bold" style={{ color: accent }}>
        {value}
      </p>
      <p className="text-xs text-white/50">{label}</p>
    </div>
  );
}
