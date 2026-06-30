import type { AppId, ThemeName } from '@/types';
import { APPS } from '@/lib/apps';
import { useWindowStore } from '@/store/windowStore';
import { useProjectsStore } from '@/store/projectsStore';
import { useNotesStore } from '@/store/notesStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useAuthStore } from '@/store/authStore';
import { useNotificationsStore } from '@/store/notificationsStore';
import { useTasksStore } from '@/store/tasksStore';

export interface TerminalLine {
  id: string;
  kind: 'input' | 'output' | 'error' | 'system';
  text: string;
}

export interface CommandContext {
  /** Push lines into the terminal UI. */
  print: (text: string, kind?: TerminalLine['kind']) => void;
  /** Clear the terminal. */
  clear: () => void;
}

const THEME_ALIASES: Record<string, ThemeName> = {
  neon: 'neon',
  matrix: 'matrix',
  green: 'matrix',
  synthwave: 'synthwave',
  pink: 'synthwave',
  ice: 'ice',
  blue: 'ice',
};

const APP_ALIASES: Record<string, AppId> = {
  projects: 'projects',
  project: 'projects',
  notes: 'notes',
  note: 'notes',
  tasks: 'tasks',
  task: 'tasks',
  links: 'links',
  link: 'links',
  terminal: 'terminal',
  term: 'terminal',
  settings: 'settings',
  config: 'settings',
  monitor: 'monitor',
  admin: 'admin',
};

export interface CommandResult {
  /** Some commands echo nothing special; results are pushed via ctx.print. */
  ok: boolean;
}

export function runCommand(raw: string, ctx: CommandContext): CommandResult {
  const input = raw.trim();
  if (!input) return { ok: true };

  const [cmd, ...args] = input.split(/\s+/);
  const arg = args.join(' ');

  switch (cmd.toLowerCase()) {
    case 'help':
      ctx.print('Available commands:', 'system');
      ctx.print('  help                 show this help');
      ctx.print('  clear                clear the screen');
      ctx.print('  whoami               current operator');
      ctx.print('  about                about Neon Vault OS');
      ctx.print('  ls apps              list installed apps');
      ctx.print('  open <app>           open an app window');
      ctx.print('  close <app>          close an app window');
      ctx.print('  projects             list projects');
      ctx.print('  notes                list notes');
      ctx.print('  tasks                list tasks');
      ctx.print('  theme <name>         set theme: neon | matrix | synthwave | ice');
      ctx.print('  accent <0-360>       set accent hue');
      ctx.print('  notify <message>     push a notification');
      ctx.print('  reboot               close all windows');
      ctx.print('  exit                 close the terminal');
      return { ok: true };

    case 'clear':
    case 'cls':
      ctx.clear();
      return { ok: true };

    case 'whoami': {
      const user = useAuthStore.getState().user;
      ctx.print(user ? `${user.displayName}  <${user.email}>  [${user.role}]` : 'guest');
      return { ok: true };
    }

    case 'about':
      ctx.print('Neon Vault OS  v1.0.0', 'system');
      ctx.print('A cyberpunk web operating system.');
      ctx.print('Built with React + TypeScript + Vite + Zustand.');
      return { ok: true };

    case 'ls': {
      if (args[0] === 'apps') {
        Object.values(APPS).forEach((a) => ctx.print(`  ${a.icon}  ${a.short.padEnd(10)} ${a.description}`));
        return { ok: true };
      }
      ctx.print(`unknown list target: ${args[0] ?? ''}`, 'error');
      return { ok: false };
    }

    case 'open': {
      const appId = APP_ALIASES[args[0]?.toLowerCase() ?? ''];
      if (!appId) {
        ctx.print(`unknown app: ${args[0] ?? ''}. Try: ${Object.keys(APP_ALIASES).join(', ')}`, 'error');
        return { ok: false };
      }
      useWindowStore.getState().open(appId, { singleton: true });
      ctx.print(`opening ${APPS[appId].name}…`, 'system');
      return { ok: true };
    }

    case 'close': {
      const appId = APP_ALIASES[args[0]?.toLowerCase() ?? ''];
      if (!appId) {
        ctx.print(`unknown app: ${args[0] ?? ''}`, 'error');
        return { ok: false };
      }
      const win = useWindowStore.getState().windows.find((w) => w.appId === appId);
      if (win) {
        useWindowStore.getState().close(win.id);
        ctx.print(`closed ${APPS[appId].name}`, 'system');
      } else {
        ctx.print(`${APPS[appId].name} is not open`, 'error');
      }
      return { ok: true };
    }

    case 'projects': {
      const items = useProjectsStore.getState().projects;
      if (!items.length) { ctx.print('(no projects)'); return { ok: true }; }
      items.forEach((p) => ctx.print(`  [${p.status}] ${p.title}${p.tags.length ? '  #' + p.tags.join(' #') : ''}`));
      return { ok: true };
    }

    case 'notes': {
      const items = useNotesStore.getState().notes;
      if (!items.length) { ctx.print('(no notes)'); return { ok: true }; }
      items.forEach((n) => ctx.print(`  ${n.title}`));
      return { ok: true };
    }

    case 'tasks': {
      const items = useTasksStore.getState().tasks;
      if (!items.length) { ctx.print('(no tasks)'); return { ok: true }; }
      items.forEach((t) => ctx.print(`  (${t.status}) ${t.title}  [${t.priority}]`));
      return { ok: true };
    }

    case 'theme': {
      const theme = THEME_ALIASES[args[0]?.toLowerCase() ?? ''];
      if (!theme) {
        ctx.print(`unknown theme: ${args[0] ?? ''}. Try: neon, matrix, synthwave, ice`, 'error');
        return { ok: false };
      }
      useSettingsStore.getState().setTheme(theme);
      ctx.print(`theme → ${theme}`, 'system');
      return { ok: true };
    }

    case 'accent': {
      const hue = Number(args[0]);
      if (Number.isNaN(hue) || hue < 0 || hue > 360) {
        ctx.print('accent expects a hue 0-360', 'error');
        return { ok: false };
      }
      useSettingsStore.getState().setAccentHue(hue);
      ctx.print(`accent hue → ${hue}`, 'system');
      return { ok: true };
    }

    case 'notify': {
      if (!arg) { ctx.print('notify requires a message', 'error'); return { ok: false }; }
      useNotificationsStore.getState().push({
        title: 'Terminal',
        message: arg,
        level: 'info',
      });
      ctx.print('notification sent', 'system');
      return { ok: true };
    }

    case 'reboot':
      useWindowStore.getState().closeAll();
      ctx.print('rebooting desktop…', 'system');
      return { ok: true };

    case 'exit':
      ctx.print('session ended', 'system');
      // close the terminal window that owns this session
      return { ok: true };

    default:
      ctx.print(`command not found: ${cmd}. Type 'help'.`, 'error');
      return { ok: false };
  }
}
