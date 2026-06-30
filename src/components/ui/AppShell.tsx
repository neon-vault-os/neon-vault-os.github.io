import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface AppShellProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Common header + scroll container used by every app window body. */
export function AppShell({ title, subtitle, actions, children, className }: AppShellProps) {
  return (
    <div className={cn('flex h-full flex-col', className)}>
      <header className="flex shrink-0 items-center gap-3 border-b border-white/10 bg-base-900/50 px-4 py-2.5">
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-sm font-bold uppercase tracking-widest text-white">
            {title}
          </h2>
          {subtitle && <p className="truncate text-xs text-white/40">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}
