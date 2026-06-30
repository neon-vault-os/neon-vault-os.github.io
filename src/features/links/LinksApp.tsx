import { useMemo, useState } from 'react';
import { useLinksStore } from '@/store/linksStore';
import { useProjectsStore } from '@/store/projectsStore';
import { useNotificationsStore } from '@/store/notificationsStore';
import { AppShell } from '@/components/ui/AppShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Field } from '@/components/ui/Field';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import type { LinkKind } from '@/types';
import { cn, timeAgo } from '@/lib/utils';

const KIND_ICONS: Record<LinkKind, string> = {
  github: '🐙',
  drive: '📁',
  docs: '📄',
  website: '🌐',
  file: '📎',
  other: '🔗',
};

export default function LinksApp({ windowId }: { windowId: string }) {
  const { links, create, remove } = useLinksStore();
  const projects = useProjectsStore((s) => s.projects);
  const notify = useNotificationsStore((s) => s.push);

  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [adding, setAdding] = useState(false);

  const filtered = useMemo(() => {
    return links.filter((l) => projectFilter === 'all' || l.projectId === projectFilter);
  }, [links, projectFilter]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof links>();
    for (const l of filtered) {
      const key = l.projectId ?? 'inbox';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(l);
    }
    return Array.from(map.entries()).map(([key, items]) => ({
      project: key === 'inbox' ? null : projects.find((p) => p.id === key),
      items,
    }));
  }, [filtered, projects]);

  const handleAdd = (data: { label: string; url: string; kind?: LinkKind; projectId?: string | null }) => {
    create(data);
    notify({ title: 'Links', message: `Added "${data.label}"`, level: 'success' });
    setAdding(false);
  };

  return (
    <AppShell
      title="File Links"
      subtitle={`${links.length} link${links.length === 1 ? '' : 's'}`}
      actions={<button onClick={() => setAdding(true)} className="btn-neon text-xs">+ Add</button>}
    >
      <div className="space-y-3 p-3">
        <div className="flex items-center gap-2">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="input-neon w-auto"
          >
            <option value="all">All projects</option>
            <option value="null">Inbox</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </div>

        {links.length === 0 ? (
          <EmptyState
            icon="🔗"
            title="No links yet"
            hint="Add external links to repos, docs, drives, and resources."
            action={<button onClick={() => setAdding(true)} className="btn-neon text-xs">Add link</button>}
          />
        ) : grouped.length === 0 ? (
          <EmptyState icon="🔍" title="No matches" hint="Try a different filter." />
        ) : (
          grouped.map(({ project, items }) => (
            <section key={project?.id ?? 'inbox'} className="space-y-1.5">
              <h3 className="font-display text-xs font-bold uppercase tracking-widest text-white/60">
                {project?.title ?? 'Inbox'}
              </h3>
              <div className="space-y-1">
                {items.map((link) => (
                  <article
                    key={link.id}
                    className="group flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-2.5 transition hover:border-accent/40 hover:bg-white/[0.05]"
                  >
                    <span className="text-2xl">{KIND_ICONS[link.kind]}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-white/90">{link.label}</p>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="block truncate text-xs text-accent hover:underline"
                      >
                        {link.url}
                      </a>
                      <p className="mt-0.5 text-[10px] uppercase tracking-wider text-white/30">
                        {timeAgo(link.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost border border-white/10 text-xs"
                      >
                        Open
                      </a>
                      <ConfirmButton onConfirm={() => remove(link.id)} className="text-xs">
                        Delete
                      </ConfirmButton>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      {adding && (
        <LinkEditor projects={projects} onCancel={() => setAdding(false)} onSave={handleAdd} />
      )}
      <span className="hidden" data-window-id={windowId} />
    </AppShell>
  );
}

function LinkEditor({
  projects,
  onCancel,
  onSave,
}: {
  projects: { id: string; title: string }[];
  onCancel: () => void;
  onSave: (data: { label: string; url: string; kind?: LinkKind; projectId?: string | null }) => void;
}) {
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [projectId, setProjectId] = useState<string | null>(null);

  return (
    <Modal open onClose={onCancel} title="Add Link">
      <div className="space-y-3">
        <Field label="Label">
          <input
            autoFocus
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="GitHub repo, Google Doc, etc."
            className="input-neon"
          />
        </Field>
        <Field label="URL">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            className="input-neon"
          />
        </Field>
        <Field label="Project">
          <select
            value={projectId ?? ''}
            onChange={(e) => setProjectId(e.target.value || null)}
            className="input-neon"
          >
            <option value="">Inbox</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </Field>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onCancel} className="btn-ghost border border-white/10 text-xs">Cancel</button>
          <button
            onClick={() => onSave({ label, url, projectId })}
            className="btn-neon text-xs"
            disabled={!label.trim() || !url.trim()}
          >
            Add
          </button>
        </div>
      </div>
    </Modal>
  );
}
