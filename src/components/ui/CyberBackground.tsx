import { cn } from '@/lib/utils';

/**
 * Decorative animated background: gradient + perspective grid + drifting orbs
 * + optional scanlines. Purely presentational.
 */
export function CyberBackground({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden>
      {/* base gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-base-950 via-base-900 to-base-950" />

      {/* perspective grid */}
      <div className="absolute inset-0 cyber-grid opacity-60" />

      {/* drifting neon orbs */}
      <div
        className="absolute -left-32 top-10 h-96 w-96 rounded-full opacity-20 blur-3xl animate-pulse-glow"
        style={{ background: 'var(--accent)' }}
      />
      <div
        className="absolute -right-40 bottom-0 h-[28rem] w-[28rem] rounded-full opacity-15 blur-3xl"
        style={{ background: 'var(--accent)', animationDelay: '1.5s' }}
      />

      {/* vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.6)_100%)]" />
    </div>
  );
}
