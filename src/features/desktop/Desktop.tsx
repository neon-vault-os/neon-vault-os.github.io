import { useEffect } from 'react';
import { CyberBackground } from '@/components/ui/CyberBackground';
import { DesktopIcons } from './DesktopIcons';
import { Taskbar } from './Taskbar';
import { WindowManager } from '@/components/window-system/WindowManager';
import { useSettingsStore, applySettingsToDom } from '@/store/settingsStore';
import { useNotificationsStore } from '@/store/notificationsStore';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

/**
 * The OS desktop: animated background, icons, all open windows, and the taskbar.
 * Mounts a settings-sync effect to push theme vars onto <html>.
 */
export function Desktop() {
  const settings = useSettingsStore();
  const online = useOnlineStatus();
  const push = useNotificationsStore((s) => s.push);

  // Apply theme + motion flags whenever settings change.
  useEffect(() => {
    applySettingsToDom(settings);
  }, [settings]);

  // Welcome + online/offline transitions.
  useEffect(() => {
    push({ title: 'System', message: 'Neon Vault OS online. Welcome, Operator.', level: 'success' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!online) {
      push({
        title: 'Network',
        message: 'Offline mode — changes are saved locally and will sync later.',
        level: 'warning',
      });
    } else {
      push({ title: 'Network', message: 'Connection restored.', level: 'success' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <CyberBackground />
      <div className="relative z-10 h-full w-full">
        <DesktopIcons />
        <WindowManager />
      </div>
      <Taskbar />
    </div>
  );
}
