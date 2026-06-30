import { useCallback, useEffect, useRef } from 'react';

interface DragStart {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
}

export interface DragHandlers {
  onMove: (dx: number, dy: number, e: PointerEvent) => void;
  onEnd?: (e: PointerEvent) => void;
}

/**
 * Pointer-based dragging hook. Returns a handler to attach to the drag handle.
 * Uses pointer capture for buttery dragging even when the cursor leaves the element,
 * and supports both mouse and touch.
 */
export function useDraggable(
  handlers: DragHandlers,
  options: { disabled?: boolean } = {}
) {
  const stateRef = useRef<DragStart | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (options.disabled) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return; // left-click only on mouse

      const target = e.currentTarget as HTMLElement;
      const rect = target.getBoundingClientRect();
      stateRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        originX: rect.left,
        originY: rect.top,
      };
      target.setPointerCapture(e.pointerId);

      const handleMove = (ev: PointerEvent) => {
        const st = stateRef.current;
        if (!st || ev.pointerId !== st.pointerId) return;
        handlersRef.current.onMove(ev.clientX - st.startX, ev.clientY - st.startY, ev);
      };
      const handleUp = (ev: PointerEvent) => {
        const st = stateRef.current;
        if (!st || ev.pointerId !== st.pointerId) return;
        stateRef.current = null;
        target.removeEventListener('pointermove', handleMove);
        target.removeEventListener('pointerup', handleUp);
        target.removeEventListener('pointercancel', handleUp);
        try {
          target.releasePointerCapture(ev.pointerId);
        } catch {
          /* ignore */
        }
        handlersRef.current.onEnd?.(ev);
      };

      target.addEventListener('pointermove', handleMove);
      target.addEventListener('pointerup', handleUp);
      target.addEventListener('pointercancel', handleUp);
    },
    [options.disabled]
  );

  useEffect(() => {
    return () => {
      stateRef.current = null;
    };
  }, []);

  return { onPointerDown };
}
