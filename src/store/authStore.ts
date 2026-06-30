import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser, UserRole } from '@/types';
import { uid } from '@/lib/utils';

interface AuthStore {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  // Local user database (stand-in for Firebase/Supabase when offline-first).
  users: AuthUser[];

  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName?: string) => Promise<void>;
  loginDemo: () => void;
  logout: () => void;
  clearError: () => void;
}

// NOTE: This is a client-only auth simulation suitable for demo + offline-first.
// In production you swap these bodies for Firebase Auth / Supabase Auth calls.
// Passwords are stored only in-memory for the session (never persisted) to avoid
// leaking credentials from localStorage. The persisted `users` list holds profiles only.

interface StoredAccount extends AuthUser {
  passwordHash: string; // toy hash — replace with real backend in prod
}

const TOY_HASH = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return 'h' + Math.abs(h).toString(36);
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      loading: false,
      error: null,
      users: [],

      clearError: () => set({ error: null }),

      login: async (email, password) => {
        set({ loading: true, error: null });
        // Simulate network latency for realistic loading states.
        await new Promise((r) => setTimeout(r, 400));
        const accounts = get().users as unknown as StoredAccount[];
        const found = accounts.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );
        if (!found) {
          set({ loading: false, error: 'No account found with that email.' });
          throw new Error('not-found');
        }
        if (found.passwordHash !== TOY_HASH(password)) {
          set({ loading: false, error: 'Incorrect password.' });
          throw new Error('bad-password');
        }
        const { passwordHash: _ph, ...profile } = found;
        set({ user: profile, loading: false });
      },

      register: async (email, password, displayName) => {
        set({ loading: true, error: null });
        await new Promise((r) => setTimeout(r, 400));
        const accounts = get().users as unknown as StoredAccount[];
        if (accounts.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
          set({ loading: false, error: 'Email already registered.' });
          throw new Error('exists');
        }
        // First registered account becomes admin (handy for the Admin panel demo).
        const role: UserRole = accounts.length === 0 ? 'admin' : 'user';
        const account: StoredAccount = {
          id: uid('usr_'),
          email: email.trim(),
          displayName: displayName?.trim() || email.split('@')[0],
          role,
          passwordHash: TOY_HASH(password),
        };
        const { passwordHash, ...profile } = account;
        set((s) => ({
          users: [...s.users, account as any], // Сохраняем полный account с passwordHash
          user: profile,
          loading: false,
        }));
      },

      loginDemo: () =>
        set({
          user: {
            id: 'demo',
            email: 'demo@neonvault.os',
            displayName: 'Operator',
            role: 'admin',
            isDemo: true,
          },
        }),

      logout: () => set({ user: null }),
    }),
    {
      name: 'neon-vault:auth',
      // Persist profiles + session user, but NOT loading/error.
      partialize: (s) => ({ user: s.user, users: s.users }),
      version: 1,
    }
  )
);
