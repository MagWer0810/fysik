import katex from 'katex';

interface Props {
  text: string;
  block?: boolean;
  className?: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderInlineFormatting(plain: string): string {
  const cleanedPlain = plain.replace(/[⌊⌞␣]{2,}/g, '________');
  const escaped = escapeHtml(cleanedPlain);
  return escaped
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br />');
}

export function normalizeMathInput(raw: string): string {
  return raw
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, inner: string) => `$$${inner.trim()}$$`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, inner: string) => `$${inner.trim()}$`);
}

const BLANK_SYMBOL = String.raw`(?:\{\s*(?:\\lfloor|\\llcorner|⌊|⌞|␣|\\_)\s*\}|\\lfloor|\\llcorner|⌊|⌞|␣|\\_)`;
const BLANK_GAP = String.raw`(?:[\s\\,;~{}]|\\(?:quad|qquad|enspace|thinspace|hspace\{[^}]*\}|text\{[^}]*\}|mathrm\{[^}]*\}))*`;
const BLANK_RUN_RE = new RegExp(`${BLANK_SYMBOL}(?:${BLANK_GAP}${BLANK_SYMBOL})+`, 'g');

export function sanitizeTexCommand(tex: string): string {
  let cleaned = tex
    .replace(/\text\{/g, '\\text{')
    .replace(/\frac\{/g, '\\frac{')
    .replace(/[\b]ar\{/g, '\\bar{')
    .replace(BLANK_RUN_RE, '\\;\\underline{\\hspace{1.4cm}}');

  if (!/\\rfloor|⌋/.test(cleaned)) {
    cleaned = cleaned.replace(/\\lfloor|\\llcorner|⌊|⌞/g, '\\underline{\\hspace{0.4cm}}');
  }

  return cleaned.replace(
    /(^|[^\\\p{L}])(dfrac|tfrac|frac|sqrt|sin|cos|tan|ln|log|pi|int|left|right|approx|cdot|pm|le|ge|neq|to|lim|displaystyle|arg|quad|Leftrightarrow|Rightarrow|infty)(?!\p{L})/gu,
    '$1\\$2'
  );
}

function renderWithKatex(input: string): string {
  const normalized = normalizeMathInput(input);
  const tokenRe = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let lastIndex = 0;
  let html = '';
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      html += renderInlineFormatting(normalized.slice(lastIndex, match.index));
    }
    const isDisplay = match[1] !== undefined;
    const rawTex = (isDisplay ? match[1] : match[2]).trim();
    const tex = sanitizeTexCommand(rawTex);
    try {
      html += katex.renderToString(tex, {
        displayMode: isDisplay,
        throwOnError: false,
        strict: false,
      });
    } catch {
      html += escapeHtml(match[0]);
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < normalized.length) {
    html += renderInlineFormatting(normalized.slice(lastIndex));
  }

  return html;
}

type ColumnAlign = 'left' | 'center' | 'right';

const TABLE_PIPE_RE = /[|│｜¦]/g;
const TABLE_SEPARATOR_RE =
  /^\s*\|?\s*:?[-–—−‐‑‒―─]+:?\s*(?:\|\s*:?[-–—−‐‑‒―─]+:?\s*)+\|?\s*$/;

function normalizeTableLine(line: string): string {
  return line
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
    .replace(TABLE_PIPE_RE, '|');
}

function splitMarkdownTableRow(line: string): string[] {
  let trimmed = normalizeTableLine(line).trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|') && !trimmed.endsWith('\\|')) {
    trimmed = trimmed.slice(0, -1);
  }

  const cells: string[] = [];
  let current = '';
  let inMath = false;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    const prev = i > 0 ? trimmed[i - 1] : '';

    if (ch === '$' && prev !== '\\') {
      inMath = !inMath;
      current += ch;
    } else if (ch === '|' && !inMath && prev !== '\\') {
      cells.push(current.replace(/\\\|/g, '|').trim());
      current = '';
    } else {
      current += ch;
    }
  }

  cells.push(current.replace(/\\\|/g, '|').trim());
  return cells;
}

function parseTableAlignments(separatorLine: string): ColumnAlign[] {
  return splitMarkdownTableRow(separatorLine).map((cell) => {
    const clean = cell.trim();
    const left = clean.startsWith(':');
    const right = clean.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    return 'left';
  });
}

function getAlignmentClasses(align: ColumnAlign): string {
  if (align === 'right') return 'text-right tabular-nums';
  if (align === 'center') return 'text-center';
  return 'text-left';
}

function buildHtmlTable(
  headers: string[],
  alignments: ColumnAlign[],
  rows: string[][]
): string {
  const colCount = Math.max(
    headers.length,
    alignments.length,
    ...rows.map((r) => r.length)
  );

  const theadCells = Array.from({ length: colCount }, (_, colIdx) => {
    const alignClass = getAlignmentClasses(alignments[colIdx] ?? 'left');
    const content = renderWithKatex(headers[colIdx] ?? '');
    return `<th class="border-r border-slate-200/80 px-4 py-2 font-bold last:border-r-0 ${alignClass} print:border-slate-400 print:px-2.5 print:py-1.5">${content}</th>`;
  }).join('');

  const tbodyRows = rows
    .map((row) => {
      const cells = Array.from({ length: colCount }, (_, colIdx) => {
        const alignClass = getAlignmentClasses(alignments[colIdx] ?? 'left');
        const content = renderWithKatex(row[colIdx] ?? '');
        return `<td class="border-r border-slate-200/60 px-4 py-2 last:border-r-0 ${alignClass} print:border-slate-300 print:px-2.5 print:py-1.5">${content}</td>`;
      }).join('');

      return `<tr class="transition-colors odd:bg-white even:bg-slate-50/60 hover:bg-indigo-50/30 print:even:bg-slate-50/70">${cells}</tr>`;
    })
    .join('');

  return (
    `<div class="my-3.5 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs print:my-2.5 print:overflow-visible print:rounded-lg print:border-slate-400 print:shadow-none">` +
    `<table class="w-full border-collapse text-sm text-slate-800 print:text-xs print:text-slate-950">` +
    `<thead class="border-b border-slate-200 bg-slate-50/90 text-xs text-slate-800 print:border-slate-400 print:bg-slate-100 print:text-slate-950"><tr>${theadCells}</tr></thead>` +
    `<tbody class="divide-y divide-slate-200/80 print:divide-slate-300">${tbodyRows}</tbody>` +
    `</table>` +
    `</div>`
  );
}
function renderRichContent(input: string): string {
  const lines = normalizeMathInput(input).replace(/\r\n/g, '\n').split('\n');
  let html = '';
  let textBuffer: string[] = [];
  let afterTable = false;

  const flushText = (trimTrailingBreaks: boolean) => {
    if (textBuffer.length === 0) return;
    let joined = textBuffer.join('\n');
    if (trimTrailingBreaks) {
      joined = joined.replace(/\n+$/, '');
    }
    if (joined) {
      html += renderWithKatex(joined);
    }
    textBuffer = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const currentLine = lines[i];
    const normCurrent = normalizeTableLine(currentLine);
    const normNext =
      i + 1 < lines.length ? normalizeTableLine(lines[i + 1]) : '';

    if (normCurrent.includes('|') && TABLE_SEPARATOR_RE.test(normNext)) {
      flushText(true);

      const headers = splitMarkdownTableRow(normCurrent);
      const alignments = parseTableAlignments(normNext);
      const rows: string[][] = [];

      let j = i + 2;
      while (j < lines.length) {
        const normRow = normalizeTableLine(lines[j]);
        if (normRow.trim() === '' || !normRow.includes('|')) break;
        rows.push(splitMarkdownTableRow(normRow));
        j++;
      }

      html += buildHtmlTable(headers, alignments, rows);
      i = j - 1;
      afterTable = true;
      continue;
    }

    if (afterTable && currentLine.trim() === '') {
      continue;
    }

    afterTable = false;
    textBuffer.push(currentLine);
  }

  flushText(false);
  return html;
}

export default function MathText({ text, block = false, className = '' }: Props) {
  if (!text) return null;
  const html = renderRichContent(text);
  const containsTable = html.includes('<table');
  if (block || containsTable) {
    return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}