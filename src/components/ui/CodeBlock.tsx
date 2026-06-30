import { useState } from 'react';

interface CodeBlockProps {
  content: string;
  maxHeight?: number;
}

export function CodeBlock({ content, maxHeight = 200 }: CodeBlockProps) {
  const [expanded, setExpanded] = useState(false);
  const lines = content.split('\n');
  const isTall = lines.length > 10;

  return (
    <div className="relative my-2">
      <pre
        className="overflow-auto rounded-lg border border-white/10 bg-black/70 p-3 font-mono text-sm text-white/90"
        style={isTall && !expanded ? { maxHeight, overflow: 'hidden' } : undefined}
      >
        <code>{content}</code>
      </pre>
      {isTall && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="absolute bottom-2 right-2 rounded bg-accent/80 px-2 py-1 text-xs font-medium text-black hover:bg-accent"
        >
          {expanded ? '▲ Collapse' : '▼ Expand'}
        </button>
      )}
    </div>
  );
}
