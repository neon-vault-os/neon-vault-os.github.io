import { useState } from 'react';
import { useWindowStore, selectTopmostId } from '@/store/windowStore';
import { useNotificationsStore } from '@/store/notificationsStore';
import { useClock } from '@/hooks/useClock';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { APPS } from '@/lib/apps';
import { StartMenu } from './StartMenu';
import { NotificationPanel } from './NotificationPanel';
import { cn } from '@/lib/utils';

export function Taskbar() {
  const windows = useWindowStore((s) => s.windows);
  const open = useWindowStore((s) => s.open);
  const focus = useWindowStore((s) => s.focus);
  const restore = useWindowStore((s) => s.restore);
  const minimize = useWindowStore((s) => s.minimize);
  const activeId = selectTopmostId(windows);
  const unread = useNotificationsStore((s) => s.notifications.filter((n) => !n.read).length);

  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const now = useClock(1000);
  const online = useOnlineStatus();

  const handleTaskClick = (id: string) => {
    const w = windows.find((x) => x.id === id);
    if (!w) return;
    if (w.minimized) {
      restore(id);
      focus(id);
    } else if (id === activeId) {
      minimize(id);
    } else {
      focus(id);
    }
  };

  return (
    <>
      <StartMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <NotificationPanel open={notifOpen} onClose={() => setNotifOpen(false)} />

      <footer className="absolute inset-x-0 bottom-0 z-[1500] h-16 px-2 sm:px-4">
        <div className="glass-strong flex h-12 items-center gap-1 rounded-xl border-white/10 px-2 shadow-glass sm:gap-2 sm:px-3">
          {/* Start button */}
          <button
            onClick={() => { setMenuOpen((v) => !v); setNotifOpen(false); }}
            className={cn(
              'grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition-all',
              menuOpen
                ? 'border-accent bg-accent/15 shadow-neon-sm'
                : 'border-white/10 hover:border-accent/50 hover:bg-white/5'
            )}
            title="Start"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" className="text-accent">
              <rect x="1" y="1" width="6" height="6" fill="currentColor" />
              <rect x="9" y="1" width="6" height="6" fill="currentColor" opacity="0.6" />
              <rect x="1" y="9" width="6" height="6" fill="currentColor" opacity="0.6" />
              <rect x="9" y="9" width="6" height="6" fill="currentColor" />
            </svg>
          </button>

          <div className="mx-1 h-6 w-px bg-white/10" />

          {/* Running windows */}
          <div className="flex flex-1 items-center gap-1 overflow-x-auto no-scrollbar">
            {windows.length === 0 && (
              <span className="hidden px-2 text-xs text-white/30 sm:inline">
                Desktop ready · double-click an icon to begin
              </span>
            )}
            {windows.map((w) => {
              const app = APPS[w.appId];
              const isActive = w.id === activeId && !w.minimized;
              return (
                <button
                  key={w.id}
                  onClick={() => handleTaskClick(w.id)}
                  title={w.title}
                  className={cn(
                    'flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 transition-all',
                    isActive
                      ? 'border-accent/60 bg-accent/10 shadow-neon-sm'
                      : w.minimized
                        ? 'border-white/5 opacity-50 hover:opacity-90'
                        : 'border-white/10 hover:border-accent/40 hover:bg-white/5'
                  )}
                >
                  <span className="font-mono text-sm text-accent">{app.icon}</span>
                  <span className="hidden max-w-[120px] truncate text-xs font-medium text-white/80 sm:inline">
                    {app.short}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Tray */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <OnlineIndicator online={online} />

            <button
              onClick={() => open('terminal', { singleton: true })}
              className="hidden h-9 w-9 place-items-center rounded-lg border border-white/10 text-white/60 transition hover:border-accent/40 hover:text-accent sm:grid"
              title="Quick terminal"
            >▸_</button>

            <button
              onClick={() => { setNotifOpen((v) => !v); setMenuOpen(false); }}
              className={cn(
                'relative grid h-9 w-9 place-items-center rounded-lg border transition',
                notifOpen
                  ? 'border-accent bg-accent/15'
                  : 'border-white/10 hover:border-accent/40 hover:bg-white/5'
              )}
              title="Notifications"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" className="text-white/70">
                <path d="M8 1a4 4 0 0 0-4 4v3l-1.5 2.5h11L12 8V5a4 4 0 0 0-4-4z" fill="currentColor" />
                <path d="M6 13a2 2 0 0 0 4 0z" fill="currentColor" />
              </svg>
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {unread}
                </span>
              )}
            </button>

            <div className="hidden flex-col items-end px-1 font-mono leading-tight sm:flex">
              <span className="text-xs font-semibold text-white">
                {now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-white/40">
                {now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

function OnlineIndicator({ online }: { online: boolean }) {
  return (
    <div
      className={cn(
        'flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-wider',
        online ? 'border-emerald-400/40 text-emerald-300' : 'border-amber-400/40 text-amber-300'
      )}
      title={online ? 'Online · changes synced' : 'Offline · changes saved locally'}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', online ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse')} />
      <span className="hidden sm:inline">{online ? 'Online' : 'Offline'}</span>
    </div>
  );
}
