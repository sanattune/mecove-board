import React from "react";

// Minimal inline markdown: **bold**, *italic*, `code`, line breaks.
// No dependencies.

function renderInline(text: string, baseKey: string): React.ReactNode[] {
  const pattern = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)/g;
  const result: React.ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) result.push(text.slice(last, match.index));
    const key = `${baseKey}-${match.index}`;
    if (match[0].startsWith("**")) {
      result.push(<strong key={key}>{match[2]}</strong>);
    } else if (match[0].startsWith("`")) {
      result.push(
        <code key={key} className="text-[11px] bg-muted px-1 rounded font-mono">
          {match[4]}
        </code>
      );
    } else {
      result.push(<em key={key}>{match[3]}</em>);
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) result.push(text.slice(last));
  return result;
}

export function renderMarkdown(text: string): React.ReactNode {
  const lines = text.split("\n");
  return lines.map((line, i) => (
    <React.Fragment key={i}>
      {renderInline(line, String(i))}
      {i < lines.length - 1 && <br />}
    </React.Fragment>
  ));
}
