import { useMemo } from 'react';
import { useWindowStore, selectTopmostId } from '@/store/windowStore';
import { Window } from './Window';
import { AppRouter } from '@/features/desktop/AppRouter';

/**
 * Renders all open windows. Each window receives its app content via AppRouter.
 * The topmost (highest z) non-minimized window is the "active" one.
 */
export function WindowManager() {
  const windows = useWindowStore((s) => s.windows);
  const activeId = useMemo(() => selectTopmostId(windows), [windows]);

  return (
    <>
      {windows.map((win) => (
        <Window key={win.id} win={win} active={win.id === activeId}>
          <AppRouter appId={win.appId} windowId={win.id} />
        </Window>
      ))}
    </>
  );
}
