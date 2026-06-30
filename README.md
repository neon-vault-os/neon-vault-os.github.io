# Neon Vault OS

**Neon Vault OS** is a cyberpunk-styled web operating system built with **React**, **TypeScript**, and **Vite**. It features a fully functional window manager, drag-and-drop kanban board, markdown notes, project management, file links, a command-line terminal, and more — all wrapped in a neon-themed, glassmorphic UI.

![Neon Vault OS](https://via.placeholder.com/1200x600/05060f/00f0ff?text=Neon+Vault+OS)

---

## ✨ Features

### 🖥️ **Desktop Environment**
- **Window Manager**: Open multiple app windows, drag them around, minimize/maximize/close, with persistent positions saved to `localStorage`.
- **Taskbar**: Running apps, quick launch, system clock, notification bell, online/offline indicator.
- **Start Menu**: App launcher with user profile and logout.
- **Mobile Support**: On mobile, windows become fullscreen overlays for a native-app feel.

### 📦 **Built-in Applications**
1. **Vault Projects** — Manage projects with statuses (active, paused, completed, archived), tags, and search.
2. **Notes** — Markdown editor with project linking, search, and live preview.
3. **Tasks** — Kanban board with drag-and-drop between columns (Backlog, In Progress, Testing, Done).
4. **File Links** — Store external links (GitHub repos, Google Drive, docs, websites) grouped by project.
5. **Terminal** — Interactive command-line interface that can open apps, list data, change themes, and more.
6. **Settings** — Theme switcher (Neon, Matrix, Synthwave, Ice), accent hue picker, animations toggle, data export/import (JSON).
7. **Admin Panel** — User and project overview (admin-only).
8. **System Monitor** — Decorative real-time stats display (projects, tasks, completion rate).

### 🔐 **Authentication**
- **Email/Password** registration and login (client-side simulation; swap for Firebase/Supabase in production).
- **Demo Mode** — Instant access without credentials for testing.
- **Role-based access** — First registered user becomes admin; admin-only apps are hidden from regular users.

### 🎨 **Theming & UI**
- **Cyberpunk aesthetic**: neon colors, glassmorphism, glow effects, scanlines, animated backgrounds.
- **Four built-in themes**: Neon (cyan), Matrix (green), Synthwave (magenta), Ice (blue).
- **Custom accent hue** slider (0-360°).
- **Animations toggle** for reduced-motion accessibility.
- **Responsive**: desktop grid + mobile fullscreen window mode.

### 💾 **Data Persistence**
- **Offline-first**: All data stored in `localStorage` via Zustand's `persist` middleware.
- **Export/Import**: Download your entire dataset as JSON, import it back later.
- **Sync-ready**: Structure prepared for Firebase/Supabase sync (stubbed in stores).

### 📱 **PWA Support**
- **Progressive Web App** via `vite-plugin-pwa`.
- Installable on mobile/desktop with offline fallback.
- Service worker caches assets for fast repeat loads.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ and **npm** (or yarn/pnpm).

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/neon-vault-os.git
cd neon-vault-os
npm install
```

### 2. Run Locally
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Build for Production
```bash
npm run build
npm run preview  # Preview the production build locally
```

---

## 📂 Project Structure

```
neon-vault-os/
├── .github/workflows/deploy.yml   # GitHub Actions → deploy to Pages
├── public/
│   ├── favicon.svg
│   ├── icon-192.png
│   └── icon-512.png               # PWA icons (create your own)
├── src/
│   ├── app/
│   ├── components/
│   │   ├── ui/                    # Shared UI primitives (Modal, Field, etc.)
│   │   └── window-system/         # Window, WindowManager
│   ├── features/
│   │   ├── auth/                  # Landing, Auth, ProtectedRoute
│   │   ├── desktop/               # Desktop, Taskbar, StartMenu, DesktopIcons
│   │   ├── projects/              # ProjectsApp
│   │   ├── notes/                 # NotesApp
│   │   ├── tasks/                 # TasksApp (kanban + DnD)
│   │   ├── links/                 # LinksApp
│   │   ├── terminal/              # TerminalApp + command engine
│   │   ├── settings/              # SettingsApp
│   │   ├── admin/                 # AdminApp
│   │   └── monitor/               # MonitorApp
│   ├── hooks/                     # useDraggable, useMediaQuery, useClock, etc.
│   ├── lib/                       # utils, storage, apps metadata, markdown renderer
│   ├── store/                     # Zustand stores (auth, windows, projects, notes, tasks, links, settings, notifications)
│   ├── styles/
│   │   └── globals.css
│   ├── types/
│   │   └── index.ts               # Domain types
│   ├── App.tsx                    # React Router setup
│   └── main.tsx                   # Entry point
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── README.md                      # You are here
```

---

## 🌐 Deploy to GitHub Pages

### 1. Enable GitHub Pages
1. Go to your repo **Settings → Pages**.
2. Under **Source**, select **GitHub Actions**.

### 2. Set Base Path (if needed)
If deploying to `https://yourusername.github.io/neon-vault-os/`, set the base path:

```bash
# In your repo Settings → Secrets and variables → Actions → Secrets
# Add a secret: VITE_BASE = /neon-vault-os
```

Or directly in `.github/workflows/deploy.yml`:
```yaml
env:
  VITE_BASE: /neon-vault-os
```

### 3. Push to `main`
The GitHub Action will automatically build and deploy to Pages.

```bash
git add .
git commit -m "Initial deploy"
git push origin main
```

Your app will be live at `https://yourusername.github.io/neon-vault-os/` in a few minutes.

---

## 🔧 Configuration

### Environment Variables
Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

**Example** (for Firebase):
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
```

**For Supabase**:
```env
VITE_SUPABASE_URL=https://your_project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

> ⚠️ **Security**: Only `VITE_`-prefixed variables are exposed to the client. Never put private backend keys in `.env` for a static site — use serverless functions or Supabase RLS instead.

---

## 🔐 Authentication & Backend

**Current setup**: Client-side auth simulation using `localStorage`. Passwords are hashed (toy hash, not production-safe) and stored in the browser. Perfect for demos and offline-first prototypes.

**Production upgrade**:
1. **Firebase Auth**: Swap `authStore` login/register logic with `signInWithEmailAndPassword` / `createUserWithEmailAndPassword`.
2. **Supabase Auth**: Use `supabase.auth.signUp` / `supabase.auth.signInWithPassword`.
3. **Database sync**: Replace `localStorage` persistence with Firestore or Supabase tables. Keep `localStorage` as an offline cache.

Example Firebase integration (in `authStore.ts`):
```ts
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';

login: async (email, password) => {
  const auth = getAuth();
  const cred = await signInWithEmailAndPassword(auth, email, password);
  set({ user: { id: cred.user.uid, email: cred.user.email!, ... } });
}
```

---

## 🎨 Theming

**Built-in themes**: `neon`, `matrix`, `synthwave`, `ice`.  
**Custom accent**: Drag the hue slider in **Settings** to pick any color (0–360°).

Themes are applied via CSS custom properties (`--accent`, `--accent-glow`, `--accent-soft`) on the `<html>` element. Tailwind classes like `text-accent`, `border-accent`, `shadow-neon` reference these variables.

To add a new theme:
1. Add it to `THEME_HUES` in `src/store/settingsStore.ts`.
2. The rest is automatic.

---

## 🧪 Terminal Commands

Open the **Terminal** app (or press the terminal icon in the taskbar) and try:

- `help` — Show all available commands
- `whoami` — Display current user
- `ls apps` — List installed apps
- `open projects` — Open the Projects app
- `close notes` — Close the Notes app
- `theme matrix` — Switch to Matrix theme
- `accent 180` — Set accent hue to 180° (cyan)
- `projects` — List all projects
- `notes` — List all notes
- `tasks` — List all tasks
- `notify Hello!` — Send a system notification
- `reboot` — Close all windows
- `clear` — Clear the terminal
- `exit` — Close the terminal window

Commands directly interact with the UI via Zustand stores. Add your own in `src/features/terminal/engine.ts`.

---

## 📦 Data Export / Import

In **Settings → Data**:
- **Export JSON**: Downloads a timestamped backup of all your projects, notes, tasks, links, and settings.
- **Import JSON**: Upload a previously exported `.json` file to restore your data.
- **Reset All**: Clears all local data (requires confirmation).

Great for:
- Backing up before experimenting
- Migrating between devices
- Sharing project structures with teammates

---

## 🛠️ Tech Stack

- **React 18** + **TypeScript** — UI library and type safety
- **Vite 5** — Lightning-fast dev server and bundler
- **Zustand** — Lightweight global state management with persistence
- **React Router 6** — Client-side routing
- **Tailwind CSS 3** — Utility-first styling
- **vite-plugin-pwa** — PWA support with Workbox
- **nanoid** — Unique ID generation for entities

No heavyweight dependencies — lean, fast, and fully tree-shakable.

---

## 🤝 Contributing

Contributions welcome! Ideas for enhancements:

- **Real backend sync** (Firebase/Supabase integration)
- **Collaborative features** (real-time task updates)
- **More apps** (Calendar, Code Editor, Music Player)
- **Advanced terminal** (autocomplete, command history persistence)
- **Accessibility audit** (ARIA labels, keyboard nav, screen reader testing)

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📜 License

**MIT License** — free to use, modify, and distribute.

---

## 🙏 Acknowledgments

- Inspired by retro terminal UIs, cyberpunk aesthetics, and modern web OS experiments.
- Fonts: **Orbitron**, **Rajdhani**, **JetBrains Mono** (Google Fonts).
- Icons: Text glyphs and emoji for a lightweight, asset-free design.

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/neon-vault-os/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/neon-vault-os/discussions)

---

**Built with 💙 and neon vibes by [Your Name](https://github.com/yourusername)**

---

**Ready to dive in?**

```bash
npm install && npm run dev
```

Welcome to the Neon Vault, Operator. 🔮
