import { type ReactNode, useEffect, useRef } from 'react';
import type { WindowState } from '@/types';
import { useWindowStore } from '@/store/windowStore';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { useDraggable } from '@/hooks/useDraggable';
import { cn, clamp } from '@/lib/utils';
import { APPS } from '@/lib/apps';

interface WindowProps {
  win: WindowState;
  active: boolean;
  children: ReactNode;
}

const MIN_W = 320;
const MIN_H = 200;

export function Window({ win, active, children }: WindowProps) {
  const isMobile = useIsMobile();
  const { focus, move, resize, minimize, close, toggleMaximize, setDragging } = useWindowStore();
  const frameRef = useRef<HTMLDivElement>(null);

  // Bring to front on mount.
  useEffect(() => {
    focus(win.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Dragging the title bar.
  const dragStartPos = useRef({ x: 0, y: 0 });
  const drag = useDraggable({
    onMove: (dx, dy) => {
      const nx = dragStartPos.current.x + dx;
      const ny = dragStartPos.current.y + dy;
      move(win.id, nx, ny);
    },
    onEnd: () => setDragging(null),
  });
  // Begin drag also flips z and sets dragging flag.
  const onTitlePointerDown = (e: React.PointerEvent) => {
    if (win.maximized) return; // maximized windows are not draggable
    dragStartPos.current = { x: win.x, y: win.y };
    focus(win.id);
    setDragging(win.id);
    drag.onPointerDown(e);
  };

  // ---- Resize handles ----
  const startResize = (
    e: React.PointerEvent,
    edge: 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'
  ) => {
    e.stopPropagation();
    focus(win.id);
    const startX = e.clientX;
    const startY = e.clientY;
    const { x, y, width, height } = win;
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);

    const handle = (ev: PointerEvent) => {
      let nx = x;
      let ny = y;
      let nw = width;
      let nh = height;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;

      if (edge.includes('e')) nw = clamp(width + dx, MIN_W, window.innerWidth - x);
      if (edge.includes('s')) nh = clamp(height + dy, MIN_H, window.innerHeight - y);
      if (edge.includes('w')) {
        nw = clamp(width - dx, MIN_W, x + width);
        nx = x + (width - nw);
      }
      if (edge.includes('n')) {
        nh = clamp(height - dy, MIN_H, y + height);
        ny = y + (height - nh);
      }
      resize(win.id, nw, nh, nx, ny);
    };
    const end = (ev: PointerEvent) => {
      target.removeEventListener('pointermove', handle);
      target.removeEventListener('pointerup', end);
      target.removeEventListener('pointercancel', end);
      try {
        target.releasePointerCapture(ev.pointerId);
      } catch {
        /* ignore */
      }
    };
    target.addEventListener('pointermove', handle);
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', end);
  };

  // ----- Mobile: render as a fullscreen screen -----
  if (isMobile) {
    return (
      <div
        ref={frameRef}
        className="absolute inset-0 z-[1000] flex flex-col bg-base-950 animate-scale-in"
        onPointerDown={() => focus(win.id)}
      >
        <MobileHeader
          title={win.title}
          icon={APPS[win.appId].icon}
          onClose={() => close(win.id)}
          onMinimize={() => minimize(win.id)}
        />
        <div className="relative flex-1 overflow-auto">{children}</div>
      </div>
    );
  }

  // ----- Desktop: floating window -----
  const style: React.CSSProperties = win.maximized
    ? { left: 0, top: 36, width: '100vw', height: 'calc(100vh - 36px - 64px)', zIndex: win.z }
    : {
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: win.z,
      };

  if (win.minimized) return null;

  return (
    <div
      ref={frameRef}
      style={style}
      className={cn(
        'absolute flex flex-col overflow-hidden rounded-lg glass-strong',
        'transition-shadow duration-200',
        active ? 'shadow-neon ring-1 ring-accent/40' : 'shadow-glass'
      )}
      onPointerDown={() => focus(win.id)}
    >
      {/* Title bar */}
      <header
        onPointerDown={onTitlePointerDown}
        onDoubleClick={() => toggleMaximize(win.id)}
        className={cn(
          'flex h-9 shrink-0 items-center gap-2 border-b border-white/10 px-2',
          'bg-gradient-to-r from-base-800/90 to-base-900/70',
          'cursor-grab active:cursor-grabbing select-none'
        )}
      >
        <span className="px-1 font-mono text-sm leading-none text-accent">{APPS[win.appId].icon}</span>
        <span
          className={cn(
            'flex-1 truncate text-xs font-display font-semibold uppercase tracking-wider',
            active ? 'text-white' : 'text-white/50'
          )}
        >
          {win.title}
        </span>
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); minimize(win.id); }}
          className="grid h-5 w-5 place-items-center rounded text-white/50 transition hover:bg-white/10 hover:text-white"
          title="Minimize"
        >
          <svg width="10" height="10" viewBox="0 0 10 10"><rect y="4.5" width="10" height="1.2" fill="currentColor" /></svg>
        </button>
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); toggleMaximize(win.id); }}
          className="grid h-5 w-5 place-items-center rounded text-white/50 transition hover:bg-white/10 hover:text-white"
          title="Maximize"
        >
          <svg width="10" height="10" viewBox="0 0 10 10"><rect x="0.5" y="0.5" width="9" height="9" fill="none" stroke="currentColor" /></svg>
        </button>
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); close(win.id); }}
          className="grid h-5 w-5 place-items-center rounded text-white/50 transition hover:bg-red-500/80 hover:text-white"
          title="Close"
        >
          <svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 1 L9 9 M9 1 L1 9" stroke="currentColor" strokeWidth="1.3" /></svg>
        </button>
      </header>

      {/* Body */}
      <div className="relative flex-1 overflow-auto bg-base-950/40">
        {children}
      </div>

      {/* Resize handles (desktop only) */}
      {!win.maximized && (
        <>
          <ResizeHandle edge="n" onDown={startResize} />
          <ResizeHandle edge="s" onDown={startResize} />
          <ResizeHandle edge="e" onDown={startResize} />
          <ResizeHandle edge="w" onDown={startResize} />
          <ResizeHandle edge="ne" onDown={startResize} />
          <ResizeHandle edge="nw" onDown={startResize} />
          <ResizeHandle edge="se" onDown={startResize} />
          <ResizeHandle edge="sw" onDown={startResize} />
        </>
      )}
    </div>
  );
}

function MobileHeader({
  title,
  icon,
  onClose,
  onMinimize,
}: {
  title: string;
  icon: string;
  onClose: () => void;
  onMinimize: () => void;
}) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-white/10 bg-base-900/90 px-3">
      <span className="font-mono text-accent">{icon}</span>
      <span className="flex-1 truncate font-display text-sm font-semibold uppercase tracking-wider text-white">
        {title}
      </span>
      <button
        onClick={onMinimize}
        className="btn-ghost"
        title="Minimize"
      >—</button>
      <button
        onClick={onClose}
        className="grid h-8 w-8 place-items-center rounded bg-red-500/80 text-white"
        title="Close"
      >✕</button>
    </header>
  );
}

const EDGE_CLASS: Record<string, string> = {
  n: 'top-0 left-2 right-2 h-1.5 cursor-ns-resize',
  s: 'bottom-0 left-2 right-2 h-1.5 cursor-ns-resize',
  e: 'top-2 bottom-2 right-0 w-1.5 cursor-ew-resize',
  w: 'top-2 bottom-2 left-0 w-1.5 cursor-ew-resize',
  ne: 'top-0 right-0 h-3 w-3 cursor-nesw-resize',
  nw: 'top-0 left-0 h-3 w-3 cursor-nwse-resize',
  se: 'bottom-0 right-0 h-3 w-3 cursor-nwse-resize',
  sw: 'bottom-0 left-0 h-3 w-3 cursor-nesw-resize',
};

type EdgeType = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

function ResizeHandle({
  edge,
  onDown,
}: {
  edge: EdgeType;
  onDown: (e: React.PointerEvent, edge: EdgeType) => void;
}) {
  return (
    <div
      onPointerDown={(e) => onDown(e, edge)}
      className={cn('absolute z-10', EDGE_CLASS[edge])}
    />
  );
}
