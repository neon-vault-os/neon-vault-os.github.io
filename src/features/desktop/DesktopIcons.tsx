import { APPS, APP_ORDER } from '@/lib/apps';
import { useWindowStore } from '@/store/windowStore';
import { useAuthStore } from '@/store/authStore';
import type { AppId } from '@/types';
import { cn } from '@/lib/utils';

/** Desktop grid of double-click-to-open app icons. */
export function DesktopIcons() {
  const open = useWindowStore((s) => s.open);
  const role = useAuthStore((s) => s.user?.role);
  const desktopApps = APP_ORDER.filter((id) => !APPS[id].adminOnly || role === 'admin');

  const handleOpen = (id: AppId) => open(id, { singleton: true });

  return (
    <div className="grid grid-flow-col grid-rows-[repeat(4,auto)] gap-2 p-4 sm:gap-3 sm:p-6">
      {desktopApps.map((id) => {
        const app = APPS[id];
        return (
          <button
            key={id}
            onDoubleClick={() => handleOpen(id)}
            onClick={(e) => {
              // single tap on touch / quick click also opens on small screens
              if (e.detail === 1 && window.matchMedia('(pointer: coarse)').matches) {
                handleOpen(id);
              }
            }}
            className={cn(
              'group flex w-20 flex-col items-center gap-1 rounded-lg p-2 transition-colors',
              'hover:bg-white/[0.06] focus:outline-none focus-visible:neon-border'
            )}
          >
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 bg-base-800/60 font-mono text-xl text-accent shadow-glass transition-all group-hover:scale-105 group-hover:border-accent/40 group-hover:shadow-neon-sm">
              {app.icon}
            </span>
            <span className="text-center text-[11px] font-medium leading-tight text-white/70 group-hover:text-white">
              {app.short}
            </span>
          </button>
        );
      })}
    </div>
  );
}
