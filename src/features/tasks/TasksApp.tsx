import { useMemo, useState } from 'react';
import { useTasksStore, TASK_COLUMNS } from '@/store/tasksStore';
import { useProjectsStore } from '@/store/projectsStore';
import { useNotificationsStore } from '@/store/notificationsStore';
import { AppShell } from '@/components/ui/AppShell';
import { Modal } from '@/components/ui/Modal';
import { Field } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import type { Task, TaskPriority, TaskStatus } from '@/types';
import { cn, formatDate } from '@/lib/utils';

const PRIORITIES: { id: TaskPriority; label: string; color: string }[] = [
  { id: 'low', label: 'Low', color: '#8b95b3' },
  { id: 'medium', label: 'Medium', color: '#00f0ff' },
  { id: 'high', label: 'High', color: '#ffb000' },
  { id: 'critical', label: 'Critical', color: '#ff4d6d' },
];

export default function TasksApp({ windowId }: { windowId: string }) {
  const { tasks, create, update, remove, move } = useTasksStore();
  const projects = useProjectsStore((s) => s.projects);
  const notify = useNotificationsStore((s) => s.push);

  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [editing, setEditing] = useState<Task | 'new' | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const removeTask = useTasksStore((s) => s.remove);

  const filtered = useMemo(() => {
    return tasks
      .filter((t) => projectFilter === 'all' || t.projectId === projectFilter)
      .sort((a, b) => a.order - b.order);
  }, [tasks, projectFilter]);

  const byCol = (status: TaskStatus) => filtered.filter((t) => t.status === status);

  const handleDrop = (status: TaskStatus, index: number) => {
    if (dragId) {
      const t = tasks.find((x) => x.id === dragId);
      if (t && (t.status !== status || true)) {
        move(dragId, status, index);
        if (t.status !== status) {
          notify({ title: 'Tasks', message: `Moved "${t.title}" → ${TASK_COLUMNS.find((c) => c.id === status)?.label}`, level: 'info' });
        }
      }
      setDragId(null);
    }
  };

  const completionPct = tasks.length
    ? Math.round((tasks.filter((t) => t.status === 'done').length / tasks.length) * 100)
    : 0;

  return (
    <AppShell
      title="Tasks"
      subtitle={`${tasks.length} total · ${completionPct}% done`}
      actions={<button onClick={() => setEditing('new')} className="btn-neon text-xs">+ Task</button>}
    >
      <div className="flex h-full min-h-0 flex-col">
        {/* Toolbar */}
        <div className="flex items-center gap-2 border-b border-white/10 p-2">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="input-neon w-auto"
          >
            <option value="all">All projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
          <span className="ml-auto text-xs text-white/30">Drag cards between columns</span>
        </div>

        {/* Board */}
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-x-auto p-2 sm:grid-cols-2 md:grid-cols-4">
          {TASK_COLUMNS.map((col) => (
            <Column
              key={col.id}
              label={col.label}
              accent={col.accent}
              count={byCol(col.id).length}
              onDropCard={(index) => handleDrop(col.id, index)}
            >
              {byCol(col.id).map((t, idx) => (
                <TaskCard
                  key={t.id}
                  task={t}
                  index={idx}
                  projectName={projects.find((p) => p.id === t.projectId)?.title}
                  isDragging={dragId === t.id}
                  onDragStart={() => setDragId(t.id)}
                  onDragEnd={() => setDragId(null)}
                  onClick={() => setEditing(t)}
                  onAdvance={() => {
                    const order: TaskStatus[] = ['backlog', 'in_progress', 'testing', 'done'];
                    const next = order[Math.min(order.indexOf(t.status) + 1, order.length - 1)];
                    if (next !== t.status) {
                      move(t.id, next, byCol(next).length);
                      notify({ title: 'Tasks', message: `"${t.title}" → ${next}`, level: 'success' });
                    }
                  }}
                />
              ))}
            </Column>
          ))}
        </div>

        {tasks.length === 0 && (
          <div className="absolute inset-0 top-[92px]">
            <EmptyState icon="✓" title="No tasks" hint="Create your first task to populate the board." />
          </div>
        )}
      </div>

      {editing && (
        <TaskEditor
          key={editing === 'new' ? 'new' : editing.id}
          task={editing === 'new' ? null : editing}
          projects={projects}
          onCancel={() => setEditing(null)}
          onDelete={editing !== 'new' ? (id) => { removeTask(id); setEditing(null); } : undefined}
          onSave={(data) => {
            if (editing === 'new') {
              create(data);
              notify({ title: 'Tasks', message: `Created "${data.title}"`, level: 'success' });
            } else if (editing) {
              update(editing.id, data);
            }
            setEditing(null);
          }}
        />
      )}
      <span className="hidden" data-window-id={windowId} />
    </AppShell>
  );
}

function Column({
  label,
  accent,
  count,
  onDropCard,
  children,
}: {
  label: string;
  accent: string;
  count: number;
  onDropCard: (index: number) => void;
  children: React.ReactNode;
}) {
  const [overIndex, setOverIndex] = useState<number | null>(null);

  return (
    <div className="flex min-h-0 flex-col rounded-lg border border-white/10 bg-black/20">
      <header className="flex items-center gap-2 px-3 py-2" style={{ color: accent }}>
        <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
        <span className="font-display text-xs font-bold uppercase tracking-widest">{label}</span>
        <span className="ml-auto text-xs text-white/40">{count}</span>
      </header>
      <div
        className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-1.5"
        onDragOver={(e) => { e.preventDefault(); if (overIndex === null) setOverIndex(count); }}
        onDragLeave={(e) => { if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) setOverIndex(null); }}
        onDrop={(e) => { e.preventDefault(); onDropCard(overIndex ?? count); setOverIndex(null); }}
      >
        {children}
        {/* Drop zone at the end */}
        <div
          onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setOverIndex(count); }}
          onDrop={(e) => { e.preventDefault(); e.stopPropagation(); onDropCard(count); setOverIndex(null); }}
          className={cn(
            'rounded-md border border-dashed transition-all',
            overIndex === count ? 'border-accent bg-accent/10 h-12' : 'border-transparent h-2'
          )}
        />
      </div>
    </div>
  );
}

function TaskCard({
  task,
  index,
  projectName,
  isDragging,
  onDragStart,
  onDragEnd,
  onClick,
  onAdvance,
}: {
  task: Task;
  index: number;
  projectName?: string;
  isDragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onClick: () => void;
  onAdvance: () => void;
}) {
  const priority = PRIORITIES.find((p) => p.id === task.priority)!;
  const overdue =
    task.deadline && task.status !== 'done' && new Date(task.deadline).getTime() < Date.now();

  return (
    <article
      data-index={index}
      draggable
      onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; onDragStart(); }}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className={cn(
        'group cursor-pointer rounded-md border border-white/10 bg-base-800/70 p-2 transition-all',
        'hover:border-accent/40 hover:bg-base-800',
        isDragging && 'opacity-40'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-white/90">{task.title}</p>
        <span className="chip shrink-0" style={{ borderColor: priority.color + '66', color: priority.color }}>
          {priority.label}
        </span>
      </div>
      {task.description && <p className="mt-1 line-clamp-2 text-xs text-white/40">{task.description}</p>}
      <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-wider">
        <span className="text-white/30">{projectName ?? 'Inbox'}</span>
        {task.deadline && (
          <span className={cn(overdue ? 'text-red-400' : 'text-white/40')}>
            {formatDate(task.deadline)}{overdue ? ' ⚠' : ''}
          </span>
        )}
      </div>
      {task.status !== 'done' && (
        <button
          onClick={(e) => { e.stopPropagation(); onAdvance(); }}
          className="mt-2 w-full rounded border border-white/10 py-0.5 text-[10px] uppercase tracking-wider text-white/40 opacity-0 transition-opacity hover:text-accent group-hover:opacity-100"
        >
          → Advance
        </button>
      )}
    </article>
  );
}

function TaskEditor({
  task,
  projects,
  onCancel,
  onDelete,
  onSave,
}: {
  task: Task | null;
  projects: { id: string; title: string }[];
  onCancel: () => void;
  onDelete?: (id: string) => void;
  onSave: (data: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    projectId: string | null;
    deadline: string | null;
  }) => void;
}) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'backlog');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium');
  const [projectId, setProjectId] = useState<string | null>(task?.projectId ?? null);
  const [deadline, setDeadline] = useState(task?.deadline ?? '');

  return (
    <Modal open onClose={onCancel} title={task ? 'Edit Task' : 'New Task'} className="max-w-lg">
      <div className="space-y-3">
        <Field label="Title">
          <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} className="input-neon" />
        </Field>
        <Field label="Description">
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="input-neon resize-none" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Status">
            <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)} className="input-neon">
              {TASK_COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </Field>
          <Field label="Priority">
            <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className="input-neon">
              {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Project">
            <select value={projectId ?? ''} onChange={(e) => setProjectId(e.target.value || null)} className="input-neon">
              <option value="">Inbox</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </Field>
          <Field label="Deadline">
            <input type="date" value={deadline ? deadline.slice(0, 10) : ''} onChange={(e) => setDeadline(e.target.value ? new Date(e.target.value).toISOString() : '')} className="input-neon" />
          </Field>
        </div>
        <div className="flex justify-between gap-2 pt-2">
          {task && onDelete && (
            <ConfirmButton onConfirm={() => onDelete(task.id)} className="text-xs">
              Delete
            </ConfirmButton>
          )}
          <div className="ml-auto flex gap-2">
            <button onClick={onCancel} className="btn-ghost border border-white/10 text-xs">Cancel</button>
            <button onClick={() => onSave({ title, description, status, priority, projectId, deadline: deadline || null })} className="btn-neon text-xs" disabled={!title.trim()}>
              {task ? 'Save' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
