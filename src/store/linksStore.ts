import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FileLink, LinkKind } from '@/types';
import { uid } from '@/lib/utils';

interface LinksStore {
  links: FileLink[];
  create: (input: { label: string; url: string; kind?: LinkKind; projectId?: string | null }) => string;
  remove: (id: string) => void;
  update: (id: string, patch: Partial<Omit<FileLink, 'id' | 'createdAt'>>) => void;
  replaceAll: (items: FileLink[]) => void;
}

function detectKind(url: string): LinkKind {
  const u = url.toLowerCase();
  if (u.includes('github.com')) return 'github';
  if (u.includes('drive.google.com') || u.includes('docs.google.com')) return 'drive';
  if (u.includes('swagger') || u.includes('/docs') || u.includes('documentation')) return 'docs';
  if (u.startsWith('file://')) return 'file';
  return 'website';
}

export const useLinksStore = create<LinksStore>()(
  persist(
    (set) => ({
      links: [],
      create: (input) => {
        const id = uid('lnk_');
        const link: FileLink = {
          id,
          label: input.label.trim() || input.url,
          url: input.url.trim(),
          kind: input.kind ?? detectKind(input.url),
          projectId: input.projectId ?? null,
          createdAt: Date.now(),
        };
        set((s) => ({ links: [link, ...s.links] }));
        return id;
      },
      remove: (id) => set((s) => ({ links: s.links.filter((l) => l.id !== id) })),
      update: (id, patch) =>
        set((s) => ({ links: s.links.map((l) => (l.id === id ? { ...l, ...patch } : l)) })),
      replaceAll: (items) => set({ links: items }),
    }),
    { name: 'neon-vault:links', version: 1 }
  )
);
