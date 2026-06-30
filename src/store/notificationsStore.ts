import { create } from 'zustand';
import type { AppNotification } from '@/types';
import { uid } from '@/lib/utils';

interface NotificationsStore {
  notifications: AppNotification[];
  push: (n: Omit<AppNotification, 'id' | 'ts' | 'read'>) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  dismiss: (id: string) => void;
  clear: () => void;
}

export const useNotificationsStore = create<NotificationsStore>((set) => ({
  notifications: [],
  push: (n) =>
    set((s) => ({
      notifications: [
        { ...n, id: uid('n_'), ts: Date.now(), read: false },
        ...s.notifications,
      ].slice(0, 50),
    })),
  markRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),
  markAllRead: () =>
    set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
  dismiss: (id) =>
    set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),
  clear: () => set({ notifications: [] }),
}));
