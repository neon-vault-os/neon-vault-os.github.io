import { useMemo, useState } from 'react';
import { useProjectsStore } from '@/store/projectsStore';
import { useNotesStore } from '@/store/notesStore';
import { useTasksStore } from '@/store/tasksStore';
import { useNotificationsStore } from '@/store/notificationsStore';
import { AppShell } from '@/components/ui/AppShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Field } from '@/components/ui/Field';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import type { Project, ProjectStatus } from '@/types';
import { cn, formatDate, timeAgo } from '@/lib/utils';

const STATUSES: { id: ProjectStatus; label: string; color: string }[] = [
  { id: 'active', label: 'Active', color: '#00f0ff' },
  { id: 'paused', label: 'Paused', color: '#ffb000' },
  { id: 'completed', label: 'Completed', color: '#3dff9e' },
  { id: 'archived', label: 'Archived', color: '#8b95b3' },
];

const STATUS_FILTERS: (ProjectStatus | 'all')[] = ['all', 'active', 'paused', 'completed', 'archived'];

export default function ProjectsApp({ windowId }: { windowId: string }) {
  const { projects, create, update, remove } = useProjectsStore();
  const notes = useNotesStore((s) => s.notes);
  const tasks = useTasksStore((s) => s.tasks);
  const notify = useNotificationsStore((s) => s.push);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [editing, setEditing] = useState<Project | 'new' | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, query, statusFilter]);

  const handleSave = (data: { title: string; description: string; status: ProjectStatus; tags: string[] }) => {
    if (editing === 'new') {
      create(data);
      notify({ title: 'Projects', message: `Created "${data.title}"`, level: 'success' });
    } else if (editing) {
      update(editing.id, data);
      notify({ title: 'Projects', message: `Updated "${data.title}"`, level: 'info' });
    }
    setEditing(null);
  };

  return (
    <AppShell
      title="Vault Projects"
      subtitle={`${projects.length} project${projects.length === 1 ? '' : 's'}`}
      actions={
        <button onClick={() => setEditing('new')} className="btn-neon text-xs">
          + New
        </button>
      }
    >
      <div className="space-y-3 p-3">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, tags…"
            className="input-neon flex-1 min-w-[160px]"
          />
          <div className="flex flex-wrap gap-1">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  'rounded-md border px-2 py-1 text-xs font-medium uppercase tracking-wider transition',
                  statusFilter === s
                    ? 'border-accent bg-accent/15 text-white'
                    : 'border-white/10 text-white/50 hover:text-white'
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <EmptyState
            icon="▦"
            title={projects.length === 0 ? 'No projects yet' : 'No matches'}
            hint={projects.length === 0 ? 'Create your first project to get started.' : 'Try a different search or filter.'}
            action={
              projects.length === 0 && (
                <button onClick={() => setEditing('new')} className="btn-neon text-xs">
                  Create project
                </button>
              )
            }
          />
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {filtered.map((p) => {
              const noteCount = notes.filter((n) => n.projectId === p.id).length;
              const taskCount = tasks.filter((t) => t.projectId === p.id).length;
              const status = STATUSES.find((s) => s.id === p.status)!;
              return (
                <article
                  key={p.id}
                  className="group relative overflow-hidden rounded-lg border border-white/10 bg-white/[0.03] p-3 transition-all hover:border-accent/40 hover:bg-white/[0.05]"
                >
                  <span
                    className="absolute left-0 top-0 h-full w-1"
                    style={{ background: status.color }}
                  />
                  <div className="pl-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-white">{p.title}</h3>
                      <span
                        className="chip shrink-0"
                        style={{ borderColor: status.color + '66', color: status.color }}
                      >
                        {status.label}
                      </span>
                    </div>
                    {p.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-white/50">{p.description}</p>
                    )}
                    {p.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {p.tags.map((t) => (
                          <span key={t} className="chip border-white/10 text-white/50">#{t}</span>
                        ))}
                      </div>
                    )}
                    <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-white/30">
                      <span>{noteCount} notes · {taskCount} tasks</span>
                      <span>{timeAgo(p.updatedAt)}</span>
                    </div>
                    <div className="mt-2 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                      <button onClick={() => setEditing(p)} className="btn-ghost text-xs">Edit</button>
                      <ConfirmButton onConfirm={() => remove(p.id)} className="text-xs">
                        Delete
                      </ConfirmButton>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {editing && (
        <ProjectEditor
          key={editing === 'new' ? 'new' : editing.id}
          project={editing === 'new' ? null : editing}
          onCancel={() => setEditing(null)}
          onSave={handleSave}
        />
      )}
      {/* windowId reserved for future per-window focus behaviors */}
      <span className="hidden" data-window-id={windowId} />
    </AppShell>
  );
}

function ProjectEditor({
  project,
  onCancel,
  onSave,
}: {
  project: Project | null;
  onCancel: () => void;
  onSave: (data: { title: string; description: string; status: ProjectStatus; tags: string[] }) => void;
}) {
  const [title, setTitle] = useState(project?.title ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? 'active');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(project?.tags ?? []);

  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/^#/, '');
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput('');
  };

  return (
    <Modal
      open
      onClose={onCancel}
      title={project ? 'Edit Project' : 'New Project'}
      className="max-w-lg"
    >
      <div className="space-y-3">
        <Field label="Title">
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-neon"
            placeholder="Project name"
          />
        </Field>
        <Field label="Description">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="input-neon resize-none"
            placeholder="What is this project about?"
          />
        </Field>
        <Field label="Status">
          <div className="flex flex-wrap gap-1.5">
            {STATUSES.map((s) => (
              <button
                key={s.id}
                onClick={() => setStatus(s.id)}
                className={cn(
                  'chip transition',
                  status === s.id ? 'border-accent text-white' : 'border-white/10 text-white/50'
                )}
                style={status === s.id ? { borderColor: s.color, color: s.color } : undefined}
              >
                {s.label}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Tags">
          <div className="flex gap-2">
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
              className="input-neon flex-1"
              placeholder="Type a tag and press Enter"
            />
            <button onClick={addTag} className="btn-ghost border border-white/10">Add</button>
          </div>
          {tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {tags.map((t) => (
                <button
                  key={t}
                  onClick={() => setTags(tags.filter((x) => x !== t))}
                  className="chip border-accent/40 text-accent hover:border-red-400/60 hover:text-red-300"
                >
                  #{t} ✕
                </button>
              ))}
            </div>
          )}
        </Field>
        <div className="flex justify-between gap-2 pt-2">
          {project && (
            <span className="text-xs text-white/30">Updated {formatDate(project.updatedAt)}</span>
          )}
          <div className="ml-auto flex gap-2">
            <button onClick={onCancel} className="btn-ghost border border-white/10">Cancel</button>
            <button
              onClick={() => onSave({ title, description, status, tags })}
              className="btn-neon text-xs"
              disabled={!title.trim()}
            >
              {project ? 'Save' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
