import { cn } from '@/lib/utils';

/** Loading placeholder shown while an app chunk is fetched. */
export function AppSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('flex h-full w-full flex-col gap-3 p-4', className)}>
      <div className="flex items-center justify-between">
        <div className="h-5 w-40 rounded bg-white/5" />
        <div className="h-5 w-24 rounded bg-white/5" />
      </div>
      <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 rounded-lg bg-white/[0.03]" />
        ))}
      </div>
      <div className="mt-auto space-y-2">
        <div className="h-3 w-full rounded bg-white/5" />
        <div className="h-3 w-3/4 rounded bg-white/5" />
      </div>
      <div className="pointer-events-none absolute inset-0 animate-pulse-glow" />
    </div>
  );
}
