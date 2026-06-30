import { useNavigate } from 'react-router-dom';
import { CyberBackground } from '@/components/ui/CyberBackground';
import { cn } from '@/lib/utils';

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden">
      <CyberBackground />
      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
        {/* Logo */}
        <div className="mb-8 animate-scale-in">
          <h1 className="mb-2 font-display text-5xl font-black uppercase tracking-wider neon-text sm:text-6xl md:text-7xl">
            Neon Vault
          </h1>
          <p className="font-display text-lg uppercase tracking-widest text-white/60 sm:text-xl">
            Operating System
          </p>
        </div>

        {/* Tagline */}
        <p className="mb-8 max-w-2xl text-base text-white/70 animate-fade-in sm:text-lg" style={{ animationDelay: '0.2s' }}>
          A cyberpunk web OS for managing your projects, notes, tasks, and links.
          <br />
          Built with React, TypeScript, and pure neon vibes.
        </p>

        {/* Features */}
        <div className="mb-10 grid gap-4 text-left sm:grid-cols-3 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <FeatureCard
            icon="▦"
            title="Projects"
            desc="Organize your work with statuses, tags, and links."
          />
          <FeatureCard
            icon="✎"
            title="Notes & Tasks"
            desc="Markdown notes and a kanban board with drag & drop."
          />
          <FeatureCard
            icon="▸_"
            title="Terminal"
            desc="Control the OS with text commands like a real system."
          />
        </div>

        {/* CTA */}
        <div className="flex flex-wrap items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <button onClick={() => navigate('/auth')} className="btn-neon">
            Login / Register
          </button>
          <button
            onClick={() => navigate('/desktop')}
            className="btn-ghost border border-white/20"
          >
            Demo Mode
          </button>
        </div>

        {/* Info */}
        <p className="mt-8 text-xs text-white/40 animate-fade-in" style={{ animationDelay: '0.6s' }}>
          Offline-first · PWA-ready · All data stored locally
        </p>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="group rounded-xl border border-white/10 glass p-4 transition-all hover:border-accent/40 hover:shadow-neon-sm">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-2xl text-accent">{icon}</span>
        <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
          {title}
        </h3>
      </div>
      <p className="text-xs text-white/60">{desc}</p>
    </div>
  );
}
