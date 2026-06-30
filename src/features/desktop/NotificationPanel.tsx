import { useEffect, useRef } from 'react';
import { useNotificationsStore } from '@/store/notificationsStore';
import { cn, formatTime } from '@/lib/utils';

interface Props {
  open: boolean;
  onClose: () => void;
}

const LEVEL_STYLES: Record<string, string> = {
  info: 'border-cyan-400/40 text-cyan-300',
  success: 'border-emerald-400/40 text-emerald-300',
  warning: 'border-amber-400/40 text-amber-300',
  error: 'border-red-400/40 text-red-300',
};

export function NotificationPanel({ open, onClose }: Props) {
  const { notifications, markAllRead, dismiss, clear } = useNotificationsStore();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      className="absolute bottom-16 right-2 z-[2000] w-80 max-w-[calc(100vw-1rem)] animate-slide-up overflow-hidden rounded-xl glass-strong shadow-neon sm:right-4"
    >
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <span className="font-display text-sm font-bold uppercase tracking-wider text-white">
          Notifications
        </span>
        <div className="flex gap-2">
          <button onClick={markAllRead} className="btn-ghost text-xs">Read all</button>
          <button onClick={clear} className="btn-ghost text-xs text-red-300">Clear</button>
        </div>
      </header>
      <div className="max-h-80 overflow-y-auto p-2">
        {notifications.length === 0 ? (
          <p className="py-8 text-center text-sm text-white/40">No notifications</p>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={cn(
                'group mb-1 rounded-lg border-l-2 bg-white/[0.03] p-3 transition-colors hover:bg-white/[0.06]',
                LEVEL_STYLES[n.level],
                !n.read && 'bg-white/[0.06]'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">{n.title}</p>
                  <p className="text-xs text-white/60">{n.message}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-wider text-white/30">
                    {formatTime(n.ts)}
                  </p>
                </div>
                <button
                  onClick={() => dismiss(n.id)}
                  className="opacity-0 transition-opacity group-hover:opacity-100 text-white/40 hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
