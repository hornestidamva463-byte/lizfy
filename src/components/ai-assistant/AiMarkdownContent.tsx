import type { ReactNode } from 'react';
import { ChemText } from '../ui/ChemText';
import styles from './GlobalAiAssistant.module.css';

interface AiMarkdownContentProps {
  content: string;
}

type CellAlign = 'left' | 'center' | 'right';

type MarkdownBlock =
  | { type: 'heading'; level: number; text: string }
  | { type: 'table'; headers: string[]; alignments: CellAlign[]; rows: string[][] }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'blockquote'; lines: string[] }
  | { type: 'code'; code: string }
  | { type: 'hr' }
  | { type: 'paragraph'; lines: string[] };

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) {
    return false;
  }
  const cells = splitTableRow(trimmed);
  if (cells.length === 0) {
    return false;
  }
  return cells.every((cell) => /^:?-{2,}:?$/.test(cell.trim()));
}

function splitTableRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) {
    trimmed = trimmed.slice(1);
  }
  if (trimmed.endsWith('|')) {
    trimmed = trimmed.slice(0, -1);
  }
  return trimmed.split('|').map((cell) => cell.trim());
}

function parseAlignments(separatorLine: string): CellAlign[] {
  return splitTableRow(separatorLine).map((cell) => {
    const trimmed = cell.trim();
    const startsColon = trimmed.startsWith(':');
    const endsColon = trimmed.endsWith(':');
    if (startsColon && endsColon) return 'center';
    if (endsColon) return 'right';
    return 'left';
  });
}

function isTableRowCandidate(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || !trimmed.includes('|')) {
    return false;
  }
  return splitTableRow(trimmed).length >= 2;
}

function parseBlocks(content: string): MarkdownBlock[] {
  const rawLines = content.replace(/\r\n?/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let index = 0;

  while (index < rawLines.length) {
    const line = rawLines[index] ?? '';
    const trimmed = line.trim();

    if (!trimmed) {
      index += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      index += 1;
      while (index < rawLines.length && !(rawLines[index] ?? '').trim().startsWith('```')) {
        codeLines.push(rawLines[index] ?? '');
        index += 1;
      }
      if (index < rawLines.length) {
        index += 1;
      }
      blocks.push({ type: 'code', code: codeLines.join('\n') });
      continue;
    }

    // Horizontal rule
    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      index += 1;
      continue;
    }

    // Heading (# to ####)
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      index += 1;
      continue;
    }

    // GFM Table
    if (
      isTableRowCandidate(line) &&
      index + 1 < rawLines.length &&
      isTableSeparatorLine(rawLines[index + 1] ?? '')
    ) {
      const headers = splitTableRow(line);
      const alignments = parseAlignments(rawLines[index + 1] ?? '');
      const rows: string[][] = [];
      index += 2;
      while (index < rawLines.length) {
        const rowLine = rawLines[index] ?? '';
        if (!rowLine.trim() || !isTableRowCandidate(rowLine)) {
          break;
        }
        const cells = splitTableRow(rowLine);
        const normalized = headers.map((_, colIdx) => cells[colIdx] ?? '');
        rows.push(normalized);
        index += 1;
      }
      blocks.push({ type: 'table', headers, alignments, rows });
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (index < rawLines.length && (rawLines[index] ?? '').trim().startsWith('>')) {
        quoteLines.push((rawLines[index] ?? '').trim().replace(/^>\s?/, ''));
        index += 1;
      }
      blocks.push({ type: 'blockquote', lines: quoteLines });
      continue;
    }

    // Unordered list
    if (/^(?:[-*•])\s+/.test(trimmed)) {
      const items: string[] = [];
      while (index < rawLines.length && /^(?:[-*•])\s+/.test((rawLines[index] ?? '').trim())) {
        items.push((rawLines[index] ?? '').trim().replace(/^(?:[-*•])\s+/, ''));
        index += 1;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (index < rawLines.length && /^\d+[.)]\s+/.test((rawLines[index] ?? '').trim())) {
        items.push((rawLines[index] ?? '').trim().replace(/^\d+[.)]\s+/, ''));
        index += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Regular paragraph (stop at blank line or next block construct)
    const paraLines: string[] = [line];
    index += 1;
    while (index < rawLines.length) {
      const next = rawLines[index] ?? '';
      const nextTrim = next.trim();
      if (
        !nextTrim ||
        nextTrim.startsWith('```') ||
        /^(?:-{3,}|\*{3,}|_{3,})$/.test(nextTrim) ||
        /^#{1,4}\s+/.test(nextTrim) ||
        nextTrim.startsWith('>') ||
        /^(?:[-*•])\s+/.test(nextTrim) ||
        /^\d+[.)]\s+/.test(nextTrim) ||
        (isTableRowCandidate(next) &&
          index + 1 < rawLines.length &&
          isTableSeparatorLine(rawLines[index + 1] ?? ''))
      ) {
        break;
      }
      paraLines.push(next);
      index += 1;
    }
    blocks.push({ type: 'paragraph', lines: paraLines });
  }

  return blocks;
}

const INLINE_TOKEN_RE = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`)/g;

function renderInline(text: string): ReactNode {
  const parts = text.split(INLINE_TOKEN_RE);
  if (parts.length === 1) {
    return <ChemText text={text} />;
  }

  return parts.map((part, idx) => {
    if (!part) return null;
    if (
      (part.startsWith('**') && part.endsWith('**') && part.length > 4) ||
      (part.startsWith('__') && part.endsWith('__') && part.length > 4)
    ) {
      const inner = part.slice(2, -2);
      return (
        <strong key={idx} className={styles.mdStrong}>
          <ChemText text={inner} />
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className={styles.mdInlineCode}>
          {part.slice(1, -1)}
        </code>
      );
    }
    return <ChemText key={idx} text={part} />;
  });
}

export function AiMarkdownContent({ content }: AiMarkdownContentProps) {
  const blocks = parseBlocks(content);

  return (
    <div className={styles.msgBody}>
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'heading':
            return block.level <= 2 ? (
              <h3 key={idx} className={styles.mdHeading}>
                {renderInline(block.text)}
              </h3>
            ) : (
              <h4 key={idx} className={styles.mdSubheading}>
                {renderInline(block.text)}
              </h4>
            );

          case 'table':
            return (
              <div key={idx} className={styles.mdTableWrap}>
                <table className={styles.mdTable}>
                  <thead>
                    <tr>
                      {block.headers.map((header, colIdx) => (
                        <th key={colIdx} style={{ textAlign: block.alignments[colIdx] ?? 'left' }}>
                          {renderInline(header)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIdx) => (
                      <tr key={rowIdx}>
                        {row.map((cell, colIdx) => (
                          <td
                            key={colIdx}
                            style={{ textAlign: block.alignments[colIdx] ?? 'left' }}
                          >
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'ul':
            return (
              <ul key={idx} className={styles.mdList}>
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>{renderInline(item)}</li>
                ))}
              </ul>
            );

          case 'ol':
            return (
              <ol key={idx} className={styles.mdOrderedList}>
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>{renderInline(item)}</li>
                ))}
              </ol>
            );

          case 'blockquote':
            return (
              <blockquote key={idx} className={styles.mdQuote}>
                {block.lines.map((line, lineIdx) => (
                  <p key={lineIdx} className={styles.msgLine}>
                    {renderInline(line)}
                  </p>
                ))}
              </blockquote>
            );

          case 'code':
            return (
              <pre key={idx} className={styles.mdCodeBlock}>
                <code>{block.code}</code>
              </pre>
            );

          case 'hr':
            return <hr key={idx} className={styles.mdHr} />;

          case 'paragraph':
            return (
              <div key={idx} className={styles.mdParagraphGroup}>
                {block.lines.map((line, lineIdx) => (
                  <p key={lineIdx} className={styles.msgLine}>
                    {renderInline(line)}
                  </p>
                ))}
              </div>
            );
        }
      })}
    </div>
  );
}
