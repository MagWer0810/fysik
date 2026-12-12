import { normalizeTask } from '../lib/taskParser';
import type { MathTask } from '../types';

export const CHATGPT_URL = 'https://chatgpt.com/';
export const GEMINI_URL = 'https://gemini.google.com/app';

export const LATEX_SNIPPETS = [
  { label: '$x$', insert: '$x$' },
  { label: 'Tiopotens', insert: '$\\cdot 10^{}$' },
  { label: 'Bråk', insert: '$\\frac{a}{b}$' },
  { label: 'Delta', insert: '$\\Delta$' },
  { label: 'Vektor', insert: '$\\vec{F}$' },
  { label: 'Enhet', insert: '$\\text{m/s}^2$' }, { label: 'Block $$', insert: '\n$$\n\n$$\n' },
] as const;

export const POINT_PRESETS: Array<{ label: string; e: number; c: number; a: number }> = [
  { label: '1 E', e: 1, c: 0, a: 0 },
  { label: '2 E', e: 2, c: 0, a: 0 },
  { label: '1 C', e: 0, c: 1, a: 0 },
  { label: '2 C', e: 0, c: 2, a: 0 },
  { label: '1 E + 1 C', e: 1, c: 1, a: 0 },
  { label: '2 A', e: 0, c: 0, a: 2 },
  { label: '1 E + 1 C + 1 A', e: 1, c: 1, a: 1 },
  { label: '1 C + 2 A', e: 0, c: 1, a: 2 },
];

export function getDefaultMdFilename(courseShortTitle: string): string {
  const slug = courseShortTitle.toLowerCase().replace(/\s+/g, '-');
  const datePart = new Date().toISOString().slice(0, 10);
  return `fysik-uppgifter-${slug}-${datePart}.md`;
}

export function upgradeLegacyFigureBlocks(markdown: string): string {
  return markdown.replace(
    /```figur(?:e)?[ \t]*\r?\n([\s\S]*?)```/gi,
    (fullMatch, jsonBody: string) => {
      try {
        const parsed = JSON.parse(jsonBody.trim()) as Record<string, unknown>;
        if (!parsed || typeof parsed !== 'object') return fullMatch;

        if (parsed.type === 'unit_circle') {
          const upgraded = {
            type: 'unit-circle',
            angleDeg: Number(parsed.angleDeg) || 60,
            angleLabel:
              typeof parsed.angleLabel === 'string'
                ? parsed.angleLabel
                : typeof parsed.label === 'string'
                  ? parsed.label
                  : 'φ',
            pointLabel:
              typeof parsed.pointLabel === 'string' ? parsed.pointLabel : 'P',
          };
          return `\`\`\`figur\n${JSON.stringify(upgraded, null, 2)}\n\`\`\``;
        }

        if (
          parsed.type === 'graph' &&
          !Array.isArray(parsed.functions) &&
          typeof parsed.fn === 'string' &&
          parsed.fn.trim()
        ) {
          const primaryFn = parsed.fn.trim();
          const secondaryFn =
            typeof parsed.fn2 === 'string' ? parsed.fn2.trim() : '';

          const functions: Array<{ fn: string; label?: string }> = [
            {
              fn: primaryFn,
              ...(typeof parsed.label === 'string' && parsed.label.trim()
                ? { label: parsed.label.trim() }
                : {}),
            },
          ];
          if (secondaryFn) {
            functions.push({
              fn: secondaryFn,
              ...(typeof parsed.label2 === 'string' && parsed.label2.trim()
                ? { label: parsed.label2.trim() }
                : {}),
            });
          }

          const upgraded: Record<string, unknown> = {
            type: 'graph',
            xMin: Number(parsed.xMin ?? 0),
            xMax: Number(parsed.xMax ?? 6),
            yMin: Number(parsed.yMin ?? 0),
            yMax: Number(parsed.yMax ?? 20),
            ...(parsed.piTicks ? { piTicks: true } : {}),
            functions,
          };

          if (
            !Array.isArray(parsed.shaded) &&
            parsed.shadeFrom !== undefined &&
            parsed.shadeTo !== undefined &&
            Number.isFinite(Number(parsed.shadeFrom)) &&
            Number.isFinite(Number(parsed.shadeTo))
          ) {
            upgraded.shaded = [
              {
                upper: primaryFn,
                lower: secondaryFn || '0',
                from: Number(parsed.shadeFrom),
                to: Number(parsed.shadeTo),
              },
            ];
          }

          return `\`\`\`figur\n${JSON.stringify(upgraded, null, 2)}\n\`\`\``;
        }

        return fullMatch;
      } catch {
        return fullMatch;
      }
    }
  );
}

export function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackExecCommandCopy(text));
  }
  return Promise.resolve(fallbackExecCommandCopy(text));
}

function fallbackExecCommandCopy(text: string): boolean {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function downloadMarkdownFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function serializeTaskToMarkdown(task: MathTask, index = 1): string {
  const clean = normalizeTask(task);
  const pointParts: string[] = [];
  if (clean.points.e > 0) pointParts.push(`${clean.points.e} E`);
  if (clean.points.c > 0) pointParts.push(`${clean.points.c} C`);
  if (clean.points.a > 0) pointParts.push(`${clean.points.a} A`);
  const pointsLabel =
    pointParts.length > 0 ? pointParts.join(', ') : `1 ${clean.level}`;

  const lines: string[] = [
    `### Uppgift ${index} | ${clean.part} | ${clean.topic} | Nivå ${clean.level} (${pointsLabel})`,
  ];

  if (clean.subtopic) {
    lines.push(`Moment: ${clean.subtopic}`);
  }

  lines.push('', clean.prompt.trim(), '');

  if (clean.shortAnswer) {
    lines.push(`Kortfacit: ${clean.shortAnswer.trim()}`);
  }
  if (clean.hint) {
    lines.push(`Ledtråd: ${clean.hint.trim()}`);
  }
  lines.push(`Lösning: ${clean.solution.trim()}`);
  if (clean.grading) {
    lines.push(`Bedömning: ${clean.grading.trim()}`);
  }

  return lines.join('\n');
}