import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  hint?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, hint, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex h-full flex-col items-center justify-center gap-2 p-8 text-center',
        className
      )}
    >
      {icon && (
        <div className="mb-2 grid h-14 w-14 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-2xl text-accent">
          {icon}
        </div>
      )}
      <p className="font-display text-base font-semibold text-white/80">{title}</p>
      {hint && <p className="max-w-xs text-sm text-white/40">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
