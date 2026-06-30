import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from '@/features/auth/LandingPage';
import { AuthPage } from '@/features/auth/AuthPage';
import { Desktop } from '@/features/desktop/Desktop';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/desktop"
          element={
            <ProtectedRoute>
              <Desktop />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
