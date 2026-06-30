import { useEffect, useRef } from 'react';
import { APPS, APP_ORDER } from '@/lib/apps';
import { useWindowStore } from '@/store/windowStore';
import { useAuthStore } from '@/store/authStore';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface StartMenuProps {
  open: boolean;
  onClose: () => void;
}

export function StartMenu({ open: menuOpen, onClose }: StartMenuProps) {
  const openWindow = useWindowStore((s) => s.open);
  const role = useAuthStore((s) => s.user?.role);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click / Esc.
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen, onClose]);

  if (!menuOpen) return null;

  const handleOpen = (id: (typeof APP_ORDER)[number]) => {
    openWindow(id, { singleton: true });
    onClose();
  };

  return (
    <div
      ref={ref}
      className="absolute bottom-16 left-2 z-[2000] w-72 animate-slide-up overflow-hidden rounded-xl glass-strong p-3 shadow-neon sm:left-4"
    >
      <div className="mb-3 flex items-center gap-3 border-b border-white/10 pb-3">
        <div className="grid h-10 w-10 place-items-center rounded-full border border-accent/40 bg-base-800 text-accent">
          {user?.displayName?.[0]?.toUpperCase() ?? '?'}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{user?.displayName}</p>
          <p className="truncate text-xs text-white/40">{user?.email}</p>
        </div>
        {user?.isDemo && <span className="chip border-accent/40 text-accent">DEMO</span>}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {APP_ORDER.filter((id) => !APPS[id].adminOnly || role === 'admin').map((id) => {
          const app = APPS[id];
          return (
            <button
              key={id}
              onClick={() => handleOpen(id)}
              className={cn(
                'flex flex-col items-center gap-1 rounded-lg p-2 transition-colors hover:bg-white/[0.08]'
              )}
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-base-800 font-mono text-base text-accent">
                {app.icon}
              </span>
              <span className="text-[10px] text-white/60">{app.short}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3">
        <button
          onClick={() => { onClose(); navigate('/'); }}
          className="btn-ghost flex-1"
        >
          Lock
        </button>
        <button
          onClick={() => { logout(); navigate('/'); }}
          className="btn-ghost flex-1 text-red-300 hover:text-red-200"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
