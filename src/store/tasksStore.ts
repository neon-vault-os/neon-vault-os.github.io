import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task, TaskPriority, TaskStatus } from '@/types';
import { uid } from '@/lib/utils';

export const TASK_COLUMNS: { id: TaskStatus; label: string; accent: string }[] = [
  { id: 'backlog', label: 'Backlog', accent: '#8b95b3' },
  { id: 'in_progress', label: 'In Progress', accent: '#00f0ff' },
  { id: 'testing', label: 'Testing', accent: '#ffb000' },
  { id: 'done', label: 'Done', accent: '#3dff9e' },
];

interface TasksStore {
  tasks: Task[];
  create: (input: {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    projectId?: string | null;
    deadline?: string | null;
  }) => string;
  update: (id: string, patch: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  remove: (id: string) => void;
  /** Move task to a column; reorders neighbors so it lands at `index`. */
  move: (id: string, toStatus: TaskStatus, index: number) => void;
  replaceAll: (items: Task[]) => void;
}

function maxOrder(tasks: Task[], status: TaskStatus): number {
  return tasks.filter((t) => t.status === status).reduce((m, t) => Math.max(m, t.order), -1);
}

export const useTasksStore = create<TasksStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      create: (input) => {
        const id = uid('task_');
        const now = Date.now();
        const status = input.status ?? 'backlog';
        const task: Task = {
          id,
          title: input.title.trim() || 'New task',
          description: input.description ?? '',
          status,
          priority: input.priority ?? 'medium',
          projectId: input.projectId ?? null,
          deadline: input.deadline ?? null,
          createdAt: now,
          updatedAt: now,
          order: maxOrder(get().tasks, status) + 1,
        };
        set((s) => ({ tasks: [...s.tasks, task] }));
        return id;
      },
      update: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: Date.now() } : t)),
        })),
      remove: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      move: (id, toStatus, index) =>
        set((s) => {
          const task = s.tasks.find((t) => t.id === id);
          if (!task) return {};
          // Build ordered list of target column without the moved task.
          const others = s.tasks
            .filter((t) => t.status === toStatus && t.id !== id)
            .sort((a, b) => a.order - b.order);
          others.splice(index, 0, { ...task, status: toStatus });
          const reindexed = others.map((t, i) => ({ ...t, order: i }));
          const untouched = s.tasks.filter(
            (t) => !(t.status === toStatus || t.id === id)
          );
          const moved = { ...task, status: toStatus, updatedAt: Date.now() };
          return {
            tasks: [...untouched, ...reindexed.map((t) =>
              t.id === id ? { ...moved, order: t.order } : t
            )],
          };
        }),
      replaceAll: (items) => set({ tasks: items }),
    }),
    { name: 'neon-vault:tasks', version: 1 }
  )
);
