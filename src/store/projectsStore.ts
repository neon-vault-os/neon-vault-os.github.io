import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Project, ProjectStatus } from '@/types';
import { uid } from '@/lib/utils';

interface ProjectsStore {
  projects: Project[];
  create: (input: { title: string; description: string; status?: ProjectStatus; tags?: string[] }) => string;
  update: (id: string, patch: Partial<Omit<Project, 'id' | 'createdAt'>>) => void;
  remove: (id: string) => void;
  replaceAll: (items: Project[]) => void;
}

export const useProjectsStore = create<ProjectsStore>()(
  persist(
    (set) => ({
      projects: [],
      create: (input) => {
        const id = uid('prj_');
        const now = Date.now();
        const project: Project = {
          id,
          title: input.title.trim() || 'Untitled project',
          description: input.description.trim(),
          status: input.status ?? 'active',
          tags: input.tags ?? [],
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ projects: [project, ...s.projects] }));
        return id;
      },
      update: (id, patch) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p
          ),
        })),
      remove: (id) =>
        set((s) => ({ projects: s.projects.filter((p) => p.id !== id) })),
      replaceAll: (items) => set({ projects: items }),
    }),
    { name: 'neon-vault:projects', version: 1 }
  )
);
