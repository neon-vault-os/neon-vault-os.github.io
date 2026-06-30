import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser, UserRole } from '@/types';
import { auth } from '@/lib/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';

interface AuthStore {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, displayName?: string) => Promise<void>;
  loginDemo: () => void;
  logout: () => Promise<void>;
  clearError: () => void;
  setUser: (user: AuthUser | null) => void;
}

// Helper: convert Firebase User to our AuthUser shape
function toAuthUser(firebaseUser: FirebaseUser, role: UserRole = 'user'): AuthUser {
  return {
    id: firebaseUser.uid,
    email: firebaseUser.email || '',
    displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
    role,
  };
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      loading: false,
      error: null,

      clearError: () => set({ error: null }),

      setUser: (user) => set({ user }),

      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const credential = await signInWithEmailAndPassword(auth, email, password);
          // Role stored in localStorage per-user (simple approach for demo)
          const roleKey = `user-role:${credential.user.uid}`;
          const role = (localStorage.getItem(roleKey) as UserRole) || 'user';
          const user = toAuthUser(credential.user, role);
          set({ user, loading: false });
        } catch (err: any) {
          let message = 'Login failed.';
          if (err.code === 'auth/user-not-found') message = 'No account found with that email.';
          if (err.code === 'auth/wrong-password') message = 'Incorrect password.';
          if (err.code === 'auth/invalid-credential') message = 'Invalid email or password.';
          set({ loading: false, error: message });
          throw err;
        }
      },

      register: async (email, password, displayName) => {
        set({ loading: true, error: null });
        try {
          const credential = await createUserWithEmailAndPassword(auth, email, password);
          // First registered user becomes admin (check if localStorage has any roles yet)
          const allKeys = Object.keys(localStorage);
          const hasUsers = allKeys.some((k) => k.startsWith('user-role:'));
          const role: UserRole = hasUsers ? 'user' : 'admin';
          const roleKey = `user-role:${credential.user.uid}`;
          localStorage.setItem(roleKey, role);

          // Update profile if displayName provided
          if (displayName) {
            const { updateProfile } = await import('firebase/auth');
            await updateProfile(credential.user, { displayName: displayName.trim() });
          }

          const user = toAuthUser(credential.user, role);
          set({ user, loading: false });
        } catch (err: any) {
          let message = 'Registration failed.';
          if (err.code === 'auth/email-already-in-use') message = 'Email already registered.';
          if (err.code === 'auth/weak-password') message = 'Password is too weak.';
          set({ loading: false, error: message });
          throw err;
        }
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

      logout: async () => {
        try {
          await signOut(auth);
          set({ user: null });
        } catch (err) {
          console.error('Logout error:', err);
        }
      },
    }),
    {
      name: 'neon-vault:auth',
      partialize: (s) => ({ user: s.user }),
      version: 2, // Bump version to clear old localStorage format
    }
  )
);

// Listen to Firebase auth state changes and sync with store
onAuthStateChanged(auth, (firebaseUser) => {
  if (firebaseUser) {
    const roleKey = `user-role:${firebaseUser.uid}`;
    const role = (localStorage.getItem(roleKey) as UserRole) || 'user';
    useAuthStore.getState().setUser(toAuthUser(firebaseUser, role));
  } else {
    // Only clear if not demo mode
    const current = useAuthStore.getState().user;
    if (!current?.isDemo) {
      useAuthStore.getState().setUser(null);
    }
  }
});
