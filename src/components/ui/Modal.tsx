import { type ReactNode, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}

/** Lightweight modal rendered within a window. Closes on backdrop click + Esc. */
export function Modal({ open, onClose, title, children, className }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className={cn(
          'w-full max-w-md rounded-xl glass-strong p-5 shadow-neon-sm animate-scale-in',
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <h3 className="mb-3 font-display text-lg font-bold uppercase tracking-wider neon-text">
            {title}
          </h3>
        )}
        {children}
      </div>
    </div>
  );
}
