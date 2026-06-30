import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

interface Props {
  children: React.ReactNode;
}

/**
 * Protects a route from unauthenticated access.
 * If no user is logged in, redirect to /auth.
 */
export function ProtectedRoute({ children }: Props) {
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
}
