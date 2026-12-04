import type { ReactNode } from 'react';
import notes from '../../docs/interview-notes.md?raw';

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*.+?\*\*|`[^`]+`)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(text.slice(last, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(<code key={key++}>{token.slice(1, -1)}</code>);
    } else {
      nodes.push(token);
    }
    last = match.index + token.length;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function isTableSeparator(line: string) {
  return /^\|?(\s*:?-+:?\s*\|)+(\s*:?-+:?\s*)?$/.test(line);
}

function renderMarkdown(source: string): ReactNode[] {
  const parts = source.split(/```/);
  const nodes: ReactNode[] = [];
  let key = 0;

  for (let i = 0; i < parts.length; i++) {
    const chunk = parts[i] ?? '';
    if (i % 2 === 1) {
      const newline = chunk.indexOf('\n');
      const code = newline === -1 ? chunk : chunk.slice(newline + 1);
      nodes.push(
        <pre key={key++}>
          <code>{code.trimEnd()}</code>
        </pre>,
      );
      continue;
    }

    const lines = chunk.split('\n');
    let listItems: ReactNode[] = [];
    let tableRows: ReactNode[] = [];

    const flushList = () => {
      if (listItems.length === 0) return;
      nodes.push(<ul key={key++}>{listItems}</ul>);
      listItems = [];
    };

    const flushTable = () => {
      if (tableRows.length === 0) return;
      nodes.push(<table key={key++}>{tableRows}</table>);
      tableRows = [];
    };

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();

      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        flushList();
        if (isTableSeparator(trimmed)) continue;
        const cells = trimmed
          .slice(1, -1)
          .split('|')
          .map((cell, cellIndex) => (
            <td key={cellIndex}>{renderInline(cell.trim())}</td>
          ));
        tableRows.push(<tr key={tableRows.length}>{cells}</tr>);
        continue;
      }

      flushTable();

      if (trimmed.startsWith('- ')) {
        listItems.push(
          <li key={listItems.length}>{renderInline(trimmed.slice(2))}</li>,
        );
        continue;
      }

      flushList();

      if (!trimmed) continue;
      if (trimmed === '---') {
        nodes.push(<hr key={key++} />);
        continue;
      }
      if (trimmed.startsWith('### ')) {
        nodes.push(<h3 key={key++}>{renderInline(trimmed.slice(4))}</h3>);
        continue;
      }
      if (trimmed.startsWith('## ')) {
        nodes.push(<h2 key={key++}>{renderInline(trimmed.slice(3))}</h2>);
        continue;
      }
      if (trimmed.startsWith('# ')) {
        nodes.push(<h1 key={key++}>{renderInline(trimmed.slice(2))}</h1>);
        continue;
      }
      nodes.push(<p key={key++}>{renderInline(trimmed)}</p>);
    }

    flushList();
    flushTable();
  }

  return nodes;
}

export function InterviewNotes() {
  return (
    <section className="panel notes-panel">
      <p className="note">
        源文件：<code>docs/interview-notes.md</code>。也可在 IDE 里直接打开预览。
      </p>
      <article className="markdown-body">{renderMarkdown(notes)}</article>
    </section>
  );
}
