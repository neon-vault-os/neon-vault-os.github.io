import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { CyberBackground } from '@/components/ui/CyberBackground';
import { Field } from '@/components/ui/Field';
import { cn } from '@/lib/utils';

export function AuthPage() {
  const navigate = useNavigate();
  const { login, register, loginDemo, loading, error, clearError } = useAuthStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(email, password, displayName);
      }
      navigate('/desktop');
    } catch {
      // Error is set in store
    }
  };

  const handleDemo = () => {
    loginDemo();
    navigate('/desktop');
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden p-4">
      <CyberBackground />
      <div className="relative z-10 w-full max-w-md animate-scale-in">
        <div className="rounded-xl border border-white/10 glass-strong p-6 shadow-neon">
          {/* Header */}
          <div className="mb-6 text-center">
            <h2 className="mb-1 font-display text-2xl font-black uppercase tracking-wider neon-text">
              {mode === 'login' ? 'Access System' : 'Register'}
            </h2>
            <p className="text-sm text-white/50">
              {mode === 'login' ? 'Enter your credentials' : 'Create a new operator account'}
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-lg border border-red-400/40 bg-red-400/10 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <Field label="Display Name">
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Operator"
                  className="input-neon"
                  required
                />
              </Field>
            )}
            <Field label="Email">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@neonvault.os"
                className="input-neon"
                required
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-neon"
                required
              />
            </Field>
            <button type="submit" disabled={loading} className={cn('btn-neon w-full', loading && 'opacity-50')}>
              {loading ? 'Processing…' : mode === 'login' ? 'Login' : 'Register'}
            </button>
          </form>

          {/* Mode toggle */}
          <div className="mt-4 text-center text-sm">
            <button
              type="button"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); clearError(); }}
              className="text-accent hover:underline"
            >
              {mode === 'login' ? 'Need an account? Register' : 'Already registered? Login'}
            </button>
          </div>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <span className="text-xs uppercase tracking-wider text-white/30">Or</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          </div>

          {/* Demo */}
          <button onClick={handleDemo} className="btn-ghost w-full border border-white/20">
            Continue as Demo
          </button>

          {/* Back */}
          <button onClick={() => navigate('/')} className="btn-ghost mt-3 w-full text-xs">
            ← Back to landing
          </button>
        </div>
      </div>
    </div>
  );
}
