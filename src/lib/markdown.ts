/**
 * Minimal, safe markdown renderer — supports headings, bold/italic/code, lists,
 * links, blockquotes and inline code. Output is escaped to prevent XSS.
 * Intentionally small (no dependency) for an offline-first bundle.
 */
export function renderMarkdown(src: string): string {
  // 1. Escape HTML.
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const lines = esc(src).split(/\r?\n/);
  const html: string[] = [];
  let inList = false;
  let inCode = false;
  const codeLines: string[] = [];

  const closeList = () => {
    if (inList) { html.push('</ul>'); inList = false; }
  };

  const inline = (s: string) =>
    s
      // inline code
      .replace(/`([^`]+)`/g, '<code class="rounded bg-black/50 px-1 py-0.5 text-accent">$1</code>')
      // bold
      .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-white">$1</strong>')
      // italic
      .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
      // links [text](url) — only http(s)
      .replace(
        /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-accent underline">$1</a>'
      );

  for (const raw of lines) {
    const line = raw;
    if (/^```/.test(line)) {
      if (inCode) {
        // Закрываем блок кода — выводим накопленные строки
        html.push(codeLines.join('\n'));
        html.push('</code></pre>');
        codeLines.length = 0;
        inCode = false;
      } else {
        // Открываем блок кода
        closeList();
        html.push('<pre class="my-2 overflow-auto rounded-lg border border-white/10 bg-black/70 p-3 font-mono text-sm text-white/90"><code>');
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }

    if (/^#{1,3}\s/.test(line)) {
      closeList();
      const level = line.match(/^#+/)![0].length;
      const sizes = ['text-base', 'text-sm', 'text-xs'];
      html.push(
        `<h${level} class="mt-2 mb-1 font-display font-bold ${sizes[level - 1]} text-white">${inline(line.replace(/^#+\s/, ''))}</h${level}>`
      );
    } else if (/^\s*[-*]\s/.test(line)) {
      if (!inList) { html.push('<ul class="list-disc pl-5 text-sm text-white/80">'); inList = true; }
      html.push(`<li>${inline(line.replace(/^\s*[-*]\s/, ''))}</li>`);
    } else if (/^>\s/.test(line)) {
      closeList();
      html.push(`<blockquote class="border-l-2 border-accent/50 pl-3 text-sm italic text-white/60">${inline(line.replace(/^>\s/, ''))}</blockquote>`);
    } else if (line.trim() === '') {
      closeList();
    } else {
      closeList();
      html.push(`<p class="text-sm text-white/80">${inline(line)}</p>`);
    }
  }
  closeList();
  if (inCode) {
    html.push(codeLines.join('\n'));
    html.push('</code></pre>');
  }
  return html.join('');
}
