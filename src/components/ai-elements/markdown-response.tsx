import type { ReactNode } from 'react';

function safeLinkTarget(target: string) {
  const value = target.trim();
  if (value.startsWith('/') || value.startsWith('#')) return value;

  try {
    const url = new URL(value);
    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? value : null;
  } catch {
    return null;
  }
}

function renderInline(source: string): ReactNode[] {
  const tokenPattern =
    /(\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|`[^`]+`|\*[^*]+\*|_[^_]+_|\[[^\]]+\]\([^)]+\))/g;
  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const match of source.matchAll(tokenPattern)) {
    const token = match[0];
    const index = match.index ?? 0;
    if (index > cursor) nodes.push(source.slice(cursor, index));

    if (token.startsWith('**') || token.startsWith('__')) {
      nodes.push(<strong key={index}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('~~')) {
      nodes.push(<del key={index}>{token.slice(2, -2)}</del>);
    } else if (token.startsWith('`')) {
      nodes.push(
        <code
          key={index}
          className="rounded bg-[#E7EBDA] px-1.5 py-0.5 font-mono text-[0.9em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      const href = link ? safeLinkTarget(link[2]) : null;
      nodes.push(
        href && link ? (
          <a
            key={index}
            href={href}
            target={href.startsWith('http') ? '_blank' : undefined}
            rel={href.startsWith('http') ? 'noreferrer noopener' : undefined}
            className="font-medium text-[#21633A] underline underline-offset-2"
          >
            {link[1]}
          </a>
        ) : (
          token
        )
      );
    } else {
      nodes.push(<em key={index}>{token.slice(1, -1)}</em>);
    }
    cursor = index + token.length;
  }

  if (cursor < source.length) nodes.push(source.slice(cursor));
  return nodes;
}

function isBlockStart(lines: string[], index: number) {
  const line = lines[index] ?? '';
  return (
    /^\s*```/.test(line) ||
    /^#{1,6}\s+/.test(line) ||
    /^\s*[-*+]\s+/.test(line) ||
    /^\s*\d+[.)]\s+/.test(line) ||
    /^\s*>\s?/.test(line) ||
    /^\s*([-*_]\s*){3,}$/.test(line)
  );
}

export function MarkdownResponse({ content }: { content: string }) {
  const lines = content.replace(/\r\n?/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? '';
    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (/^\s*```/.test(line)) {
      const language = line.trim().slice(3).trim();
      index += 1;
      const code: string[] = [];
      while (index < lines.length && !/^\s*```/.test(lines[index] ?? '')) {
        code.push(lines[index] ?? '');
        index += 1;
      }
      if (index < lines.length) index += 1;
      blocks.push(
        <pre
          key={`code-${blocks.length}`}
          className="overflow-x-auto rounded-xl bg-[#132A1D] p-4 text-xs text-[#FDFDF8]"
          data-language={language || undefined}
        >
          <code>{code.join('\n')}</code>
        </pre>
      );
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (heading) {
      const level = heading[1]?.length ?? 2;
      const className =
        level <= 2
          ? 'text-lg font-semibold text-[#132A1D]'
          : 'text-base font-semibold text-[#132A1D]';
      blocks.push(
        <h3 key={`heading-${blocks.length}`} className={className}>
          {renderInline(heading[2] ?? '')}
        </h3>
      );
      index += 1;
      continue;
    }

    if (/^\s*([-*_]\s*){3,}$/.test(line)) {
      blocks.push(
        <hr key={`hr-${blocks.length}`} className="border-[#D4DAC8]" />
      );
      index += 1;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const quote: string[] = [];
      while (index < lines.length && /^\s*>\s?/.test(lines[index] ?? '')) {
        quote.push((lines[index] ?? '').replace(/^\s*>\s?/, ''));
        index += 1;
      }
      blocks.push(
        <blockquote
          key={`quote-${blocks.length}`}
          className="border-l-2 border-[#83A376] pl-3 text-[#526457]"
        >
          {quote.map((part, quoteIndex) => (
            <p key={quoteIndex}>{renderInline(part)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    const unordered = /^\s*[-*+]\s+/.test(line);
    const ordered = /^\s*\d+[.)]\s+/.test(line);
    if (unordered || ordered) {
      const items: string[] = [];
      const itemPattern = unordered ? /^\s*[-*+]\s+/ : /^\s*\d+[.)]\s+/;
      while (
        index < lines.length &&
        (itemPattern.test(lines[index] ?? '') || !(lines[index] ?? '').trim())
      ) {
        const itemLine = lines[index] ?? '';
        if (!itemLine.trim()) {
          if (itemPattern.test(lines[index + 1] ?? '')) {
            index += 1;
            continue;
          }
          break;
        }
        items.push(itemLine.replace(itemPattern, ''));
        index += 1;
      }
      const List = unordered ? 'ul' : 'ol';
      blocks.push(
        <List
          key={`list-${blocks.length}`}
          className={unordered ? 'list-disc pl-5' : 'list-decimal pl-5'}
        >
          {items.map((item, itemIndex) => (
            <li key={itemIndex} className="pl-1">
              {renderInline(item)}
            </li>
          ))}
        </List>
      );
      continue;
    }

    const paragraph = [line];
    index += 1;
    while (
      index < lines.length &&
      (lines[index] ?? '').trim() &&
      !isBlockStart(lines, index)
    ) {
      paragraph.push(lines[index] ?? '');
      index += 1;
    }
    blocks.push(
      <p key={`paragraph-${blocks.length}`}>
        {renderInline(paragraph.join(' '))}
      </p>
    );
  }

  return <div className="space-y-3 break-words">{blocks}</div>;
}
