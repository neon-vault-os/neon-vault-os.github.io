import { useState } from 'react';
import { cn } from '@/lib/utils';

interface ConfirmButtonProps {
  onConfirm: () => void;
  title?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * A destructive button that requires a second click to confirm.
 * Avoids accidental deletes in windows where there's no room for a dialog.
 */
export function ConfirmButton({ onConfirm, title, className, children }: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);

  return (
    <button
      title={title}
      onClick={() => {
        if (armed) {
          onConfirm();
          setArmed(false);
        } else {
          setArmed(true);
          setTimeout(() => setArmed(false), 2500);
        }
      }}
      className={cn(
        'rounded px-2 py-1 text-xs font-medium uppercase tracking-wider transition-all',
        armed
          ? 'bg-red-500/80 text-white'
          : 'border border-white/10 text-white/50 hover:text-red-300',
        className
      )}
    >
      {armed ? 'Confirm?' : children}
    </button>
  );
}
