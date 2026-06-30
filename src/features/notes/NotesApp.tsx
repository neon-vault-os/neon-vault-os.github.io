import { useMemo, useState } from 'react';
import { useNotesStore } from '@/store/notesStore';
import { useProjectsStore } from '@/store/projectsStore';
import { useNotificationsStore } from '@/store/notificationsStore';
import { AppShell } from '@/components/ui/AppShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { renderMarkdown } from '@/lib/markdown';
import { cn, timeAgo } from '@/lib/utils';

export default function NotesApp({ windowId }: { windowId: string }) {
  const { notes, create, update, remove } = useNotesStore();
  const projects = useProjectsStore((s) => s.projects);
  const notify = useNotificationsStore((s) => s.push);

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const [editing, setEditing] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)
    );
  }, [notes, query]);

  const selected = notes.find((n) => n.id === selectedId) ?? null;

  const handleNew = () => {
    const id = create({ title: 'New note', body: '' });
    setSelectedId(id);
    setEditing(true);
  };

  const projectLabel = (pid: string | null) =>
    pid ? projects.find((p) => p.id === pid)?.title ?? '—' : 'Inbox';

  return (
    <AppShell
      title="Notes"
      subtitle={`${notes.length} note${notes.length === 1 ? '' : 's'} · markdown`}
      actions={<button onClick={handleNew} className="btn-neon text-xs">+ New</button>}
    >
      <div className="flex h-full min-h-0 flex-col sm:flex-row">
        {/* List */}
        <aside className={cn(
          'flex shrink-0 flex-col border-white/10',
          'max-h-[35%] sm:max-h-full sm:w-56 sm:border-r',
          selected && 'hidden sm:flex'
        )}>
          <div className="border-b border-white/10 p-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes…"
              className="input-neon"
            />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
            {filtered.length === 0 ? (
              <p className="p-4 text-center text-xs text-white/40">No notes</p>
            ) : (
              filtered.map((n) => (
                <button
                  key={n.id}
                  onClick={() => { setSelectedId(n.id); setEditing(false); }}
                  className={cn(
                    'mb-1 w-full rounded-md border p-2 text-left transition',
                    n.id === selectedId
                      ? 'border-accent/50 bg-accent/10'
                      : 'border-transparent hover:bg-white/5'
                  )}
                >
                  <p className="truncate text-sm font-semibold text-white/90">{n.title}</p>
                  <p className="truncate text-xs text-white/40">
                    {n.body.replace(/[#*`>]/g, '').slice(0, 50) || 'Empty'}
                  </p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-wider text-white/30">
                    {projectLabel(n.projectId)} · {timeAgo(n.updatedAt)}
                  </p>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Detail */}
        <section className="flex min-h-0 flex-1 flex-col">
          {!selected ? (
            <EmptyState icon="✎" title="No note selected" hint="Pick a note from the list or create a new one." />
          ) : editing ? (
            <NoteEditor
              key={selected.id}
              note={selected}
              projects={projects}
              onCancel={() => setEditing(false)}
              onSave={(data) => {
                update(selected.id, data);
                setEditing(false);
                notify({ title: 'Notes', message: 'Note saved', level: 'success' });
              }}
            />
          ) : (
            <div className="flex h-full min-h-0 flex-col">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
                <button onClick={() => setSelectedId(null)} className="btn-ghost text-xs sm:hidden">← List</button>
                <span className="chip border-white/10 text-white/50">{projectLabel(selected.projectId)}</span>
                <div className="flex gap-2">
                  <button onClick={() => setEditing(true)} className="btn-ghost border border-white/10 text-xs">Edit</button>
                  <ConfirmButton onConfirm={() => { remove(selected.id); setSelectedId(null); }} className="text-xs">
                    Delete
                  </ConfirmButton>
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
                <h2 className="mb-2 font-display text-lg font-bold text-white">{selected.title}</h2>
                <article
                  className="prose-notes space-y-1.5"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(selected.body || '*No content yet.*') }}
                />
              </div>
            </div>
          )}
        </section>
      </div>
      <span className="hidden" data-window-id={windowId} />
    </AppShell>
  );
}

function NoteEditor({
  note,
  projects,
  onCancel,
  onSave,
}: {
  note: { title: string; body: string; projectId: string | null };
  projects: { id: string; title: string }[];
  onCancel: () => void;
  onSave: (data: { title: string; body: string; projectId: string | null }) => void;
}) {
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const [projectId, setProjectId] = useState<string | null>(note.projectId);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input-neon flex-1"
          placeholder="Note title"
        />
        <select
          value={projectId ?? ''}
          onChange={(e) => setProjectId(e.target.value || null)}
          className="input-neon w-40"
        >
          <option value="">Inbox</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.title}</option>
          ))}
        </select>
      </div>
      <textarea
        autoFocus
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write in markdown…"
        className="min-h-0 flex-1 resize-none bg-transparent p-4 font-mono text-sm text-white/90 outline-none"
      />
      <div className="flex justify-end gap-2 border-t border-white/10 px-3 py-2">
        <button onClick={onCancel} className="btn-ghost border border-white/10 text-xs">Cancel</button>
        <button onClick={() => onSave({ title, body, projectId })} className="btn-neon text-xs">Save</button>
      </div>
    </div>
  );
}
