import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Note } from '@/types';
import { uid } from '@/lib/utils';

interface NotesStore {
  notes: Note[];
  create: (input: { title: string; body: string; projectId?: string | null }) => string;
  update: (id: string, patch: Partial<Omit<Note, 'id' | 'createdAt'>>) => void;
  remove: (id: string) => void;
  replaceAll: (items: Note[]) => void;
}

export const useNotesStore = create<NotesStore>()(
  persist(
    (set) => ({
      notes: [],
      create: (input) => {
        const id = uid('note_');
        const now = Date.now();
        const note: Note = {
          id,
          title: input.title.trim() || 'Untitled note',
          body: input.body,
          projectId: input.projectId ?? null,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ notes: [note, ...s.notes] }));
        return id;
      },
      update: (id, patch) =>
        set((s) => ({
          notes: s.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: Date.now() } : n)),
        })),
      remove: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),
      replaceAll: (items) => set({ notes: items }),
    }),
    { name: 'neon-vault:notes', version: 1 }
  )
);
