import { useState, useRef, useEffect } from 'react';
import { useWindowStore } from '@/store/windowStore';
import { runCommand, type TerminalLine } from './engine';
import { cn, uid } from '@/lib/utils';

const BANNER = `
███╗   ██╗███████╗ ██████╗ ███╗   ██╗    ██╗   ██╗ █████╗ ██╗   ██╗██╗  ████████╗
████╗  ██║██╔════╝██╔═══██╗████╗  ██║    ██║   ██║██╔══██╗██║   ██║██║  ╚══██╔══╝
██╔██╗ ██║█████╗  ██║   ██║██╔██╗ ██║    ██║   ██║███████║██║   ██║██║     ██║   
██║╚██╗██║██╔══╝  ██║   ██║██║╚██╗██║    ╚██╗ ██╔╝██╔══██║██║   ██║██║     ██║   
██║ ╚████║███████╗╚██████╔╝██║ ╚████║     ╚████╔╝ ██║  ██║╚██████╔╝███████╗██║   
╚═╝  ╚═══╝╚══════╝ ╚═════╝ ╚═╝  ╚═══╝      ╚═══╝  ╚═╝  ╚═╝ ╚═════╝ ╚══════╝╚═╝   
                                                                       OS v1.0.0
Type 'help' for available commands.
`.trim();

export default function TerminalApp({ windowId }: { windowId: string }) {
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: uid(), kind: 'system', text: BANNER },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const close = useWindowStore((s) => s.close);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [lines]);

  const print = (text: string, kind: TerminalLine['kind'] = 'output') => {
    setLines((prev) => [...prev, { id: uid(), kind, text }]);
  };

  const clearScreen = () => {
    setLines([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) return;

    setLines((prev) => [...prev, { id: uid(), kind: 'input', text: `$ ${raw}` }]);
    setInput('');
    setHistory((prev) => [...prev, raw]);
    setHistoryIdx(-1);

    if (raw.toLowerCase() === 'exit') {
      close(windowId);
      return;
    }

    runCommand(raw, { print, clear: clearScreen });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const newIdx = historyIdx < 0 ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(newIdx);
      setInput(history[newIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx < 0) return;
      const newIdx = historyIdx + 1;
      if (newIdx >= history.length) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        setHistoryIdx(newIdx);
        setInput(history[newIdx]);
      }
    }
  };

  return (
    <div
      className="flex h-full flex-col bg-black font-mono text-sm"
      onClick={() => inputRef.current?.focus()}
    >
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto p-3 leading-relaxed">
        {lines.map((line) => (
          <div key={line.id} className={cn(lineClass(line.kind))}>
            {line.text.split('\n').map((seg, i) => (
              <div key={i}>{seg || '\u00A0'}</div>
            ))}
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-white/10 bg-base-900/50 px-3 py-2">
        <span className="text-accent">$</span>
        <input
          ref={inputRef}
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent text-white outline-none"
          spellCheck={false}
          autoComplete="off"
        />
      </form>
      <span className="hidden" data-window-id={windowId} />
    </div>
  );
}

function lineClass(kind: TerminalLine['kind']): string {
  switch (kind) {
    case 'input':
      return 'text-white font-semibold';
    case 'output':
      return 'text-white/80';
    case 'error':
      return 'text-red-400';
    case 'system':
      return 'text-accent';
  }
}
